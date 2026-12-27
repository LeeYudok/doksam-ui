/**
 * 멀티 베이스 레지스트리 생성기 (base / radix / aria).
 *
 * `registry.json` 을 단일 진실원천(SSOT)으로 삼아, 베이스별 레지스트리 매니페스트
 * `registry.base.json`, `registry.radix.json`, `registry.aria.json` 을 생성한다.
 *
 * - `base`: 루트 `components/ui/` 및 루트 공유 파일을 그대로 쓰며 URL 만 `/r/base/` 로 명시화
 * - `radix` / `aria`: `registry/bases/<base>/<path>` 에 오버라이드가 있으면 교체하고,
 *   없으면 루트 공유 파일을 그대로 쓴다.
 * - 오버라이드가 포함된 항목은 실제 import 를 다시 스캔해 `dependencies` 와
 *   `registryDependencies` 를 정확하게 갱신한다.
 *
 * 실행: node --experimental-strip-types scripts/registry/multi-base.ts
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_REGISTRY_BASE,
  REGISTRY_BASES,
  REGISTRY_BASE_META,
  isItemSupportedInBase,
  registryItemUrl,
  type RegistryBase,
} from "../../lib/registry-bases.ts";
import {
  REPO_ROOT,
  collectSpecifiers,
  packageNameOf,
  packageOfSpecifier,
  readRegistry,
  registryDependencyName,
  resolveSpecifier,
  type Registry,
  type RegistryFile,
  type RegistryItem,
} from "./closure.ts";

const FRAMEWORK_PACKAGES = new Set(["react", "react-dom", "next", "eslint"]);
const ALWAYS_PROVIDED = new Set(["lib/utils.ts"]);

function allVersionRanges(): Record<string, string> {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  return { ...(pkg.devDependencies ?? {}), ...(pkg.dependencies ?? {}) };
}

function fileType(relative: string): string {
  if (relative.startsWith("hooks/")) return "registry:hook";
  if (relative.startsWith("lib/")) return "registry:lib";
  if (relative.startsWith("components/ui/")) return "registry:ui";
  return "registry:component";
}

function titleOf(name: string): string {
  return name
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

/** `registry/bases/<base>/components/foo.tsx` → `components/foo.tsx`. */
export function stripBaseOverridePrefix(filePath: string, base?: RegistryBase): string {
  if (base && base !== DEFAULT_REGISTRY_BASE) {
    const prefix = `${REGISTRY_BASE_META[base].overrideDir}/`;
    if (filePath.startsWith(prefix)) return filePath.slice(prefix.length);
  }
  const m = filePath.match(/^registry\/bases\/[^/]+\/(.+)$/);
  return m ? m[1] : filePath;
}

/** 주어진 canonical 상대 경로에 대해 해당 베이스의 실제 파일 경로를 반환한다. */
export function resolveBaseFilePath(canonicalPath: string, base: RegistryBase): string {
  const overrideDir = REGISTRY_BASE_META[base].overrideDir;
  if (overrideDir) {
    const candidate = path.posix.join(overrideDir, canonicalPath);
    if (fs.existsSync(path.join(REPO_ROOT, candidate))) return candidate;
  }
  return canonicalPath;
}

/**
 * 지정자(`@/...`, `./...`)를 베이스 오버라이드 우선으로 해소한다.
 */
function resolveSpecifierForBase(
  spec: string,
  actualFromFile: string,
  base: RegistryBase,
): { kind: "external" } | { kind: "resolved"; canonical: string; actual: string } | { kind: "missing"; path: string } {
  const overrideDir = REGISTRY_BASE_META[base].overrideDir;
  if (!spec.startsWith("@/") && !spec.startsWith(".")) return { kind: "external" };

  if (spec.startsWith("@/") && overrideDir) {
    const overrideSpec = `@/${overrideDir}/${spec.slice(2)}`;
    const ov = resolveSpecifier(overrideSpec, actualFromFile);
    if (ov.kind === "resolved") {
      return { kind: "resolved", canonical: stripBaseOverridePrefix(ov.path, base), actual: ov.path };
    }
  }

  // 상대 경로는 실제 파일 위치 기준으로 먼저 시도하고, 실패하면 canonical 위치로 폴백한다.
  const direct = resolveSpecifier(spec, actualFromFile);
  if (direct.kind === "resolved") {
    return { kind: "resolved", canonical: stripBaseOverridePrefix(direct.path, base), actual: direct.path };
  }

  const canonicalFrom = stripBaseOverridePrefix(actualFromFile, base);
  if (canonicalFrom !== actualFromFile) {
    const viaCanonical = resolveSpecifier(spec, canonicalFrom);
    if (viaCanonical.kind === "resolved") {
      return {
        kind: "resolved",
        canonical: stripBaseOverridePrefix(viaCanonical.path, base),
        actual: resolveBaseFilePath(viaCanonical.path, base),
      };
    }
  }

  return direct.kind === "missing" ? direct : { kind: "missing", path: spec };
}

function baseUiNames(base: RegistryBase): string[] {
  const uiRel =
    base === DEFAULT_REGISTRY_BASE
      ? "components/ui"
      : `${REGISTRY_BASE_META[base].overrideDir}/components/ui`;
  const abs = path.join(REPO_ROOT, uiRel);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.replace(/\.tsx$/, ""))
    .filter((name) => isItemSupportedInBase(name, base))
    .sort();
}

function buildBaseUiItem(
  name: string,
  base: RegistryBase,
  baseItemMap: Map<string, RegistryItem>,
  ranges: Record<string, string>,
): RegistryItem {
  const canonicalEntry = `components/ui/${name}.tsx`;
  const actualEntry = resolveBaseFilePath(canonicalEntry, base);
  const files = new Set<string>([actualEntry]);
  const packages = new Set<string>();
  const registryDeps = new Set<string>();
  const queue: string[] = [actualEntry];
  const seen = new Set<string>();

  while (queue.length) {
    const current = queue.shift()!;
    if (seen.has(current)) continue;
    seen.add(current);
    const source = fs.readFileSync(path.join(REPO_ROOT, current), "utf8");
    for (const spec of collectSpecifiers(source)) {
      const resolution = resolveSpecifierForBase(spec, current, base);
      if (resolution.kind === "external") {
        if (spec.startsWith("node:")) continue;
        const pkg = packageOfSpecifier(spec);
        if (!FRAMEWORK_PACKAGES.has(pkg)) packages.add(pkg);
        continue;
      }
      if (resolution.kind === "missing") {
        throw new Error(`[${base}] ${current} 의 ${spec} 가 레포 안에서 해소되지 않는다`);
      }
      if (ALWAYS_PROVIDED.has(resolution.canonical)) continue;
      const sibling = resolution.canonical.match(/^components\/ui\/([^/]+)\.tsx?$/);
      if (sibling) {
        if (sibling[1] !== name) {
          registryDeps.add(registryItemUrl(sibling[1], base, { useDefaultAlias: false }));
        }
        continue;
      }
      files.add(resolution.actual);
      queue.push(resolution.actual);
    }
  }

  const baseDesc =
    base === DEFAULT_REGISTRY_BASE
      ? baseItemMap.get(name)?.description
      : `${titleOf(name)} 프리미티브 (${REGISTRY_BASE_META[base].label} / ${REGISTRY_BASE_META[base].style}). 카탈로그가 검증한 동일 파일을 배포한다.`;

  const item: RegistryItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
    title: baseItemMap.get(name)?.title ?? titleOf(name),
    description: baseDesc ?? `${titleOf(name)} 프리미티브.`,
  };

  if (packages.size) {
    item.dependencies = [...packages]
      .sort()
      .map((pkg) => (ranges[pkg] ? `${pkg}@${ranges[pkg]}` : pkg));
  }
  item.files = [...files]
    .sort()
    .map((p) => ({ path: p, type: fileType(stripBaseOverridePrefix(p, base)) }));
  if (registryDeps.size) item.registryDependencies = [...registryDeps].sort();
  return item;
}

function buildBaseNonUiItem(
  item: RegistryItem,
  base: RegistryBase,
  uiNameSet: Set<string>,
  ranges: Record<string, string>,
): RegistryItem {
  const resolvedFiles: RegistryFile[] = (item.files ?? []).map((f) => {
    const canonical = stripBaseOverridePrefix(f.path, base);
    const actual = resolveBaseFilePath(canonical, base);
    const out: RegistryFile = { ...f, path: actual };
    return out;
  });

  const hasOverride = resolvedFiles.some((f, idx) => f.path !== (item.files ?? [])[idx]?.path);
  const depNames = new Set((item.registryDependencies ?? []).map(registryDependencyName));

  // 실제 파일이 오버라이드된 경우, 그 파일들이 실제로 쓰는 npm 패키지와 UI 프리미티브를 다시 계산한다.
  const packages = new Set<string>((item.dependencies ?? []).map((d) => packageNameOf(d)));
  if (hasOverride) {
    const directExternal = new Set<string>();
    const directUiDeps = new Set<string>();
    const canonicalFileSet = new Set(resolvedFiles.map((f) => stripBaseOverridePrefix(f.path, base)));

    for (const f of resolvedFiles) {
      if (!/\.tsx?$/.test(f.path)) continue;
      const abs = path.join(REPO_ROOT, f.path);
      if (!fs.existsSync(abs)) continue;
      const src = fs.readFileSync(abs, "utf8");
      for (const spec of collectSpecifiers(src)) {
        const res = resolveSpecifierForBase(spec, f.path, base);
        if (res.kind === "external") {
          if (spec.startsWith("node:")) continue;
          const pkg = packageOfSpecifier(spec);
          if (!FRAMEWORK_PACKAGES.has(pkg)) directExternal.add(pkg);
          continue;
        }
        if (res.kind === "resolved") {
          const uiMatch = res.canonical.match(/^components\/ui\/([^/]+)\.tsx?$/);
          if (uiMatch && uiNameSet.has(uiMatch[1])) {
            directUiDeps.add(uiMatch[1]);
          } else if (!ALWAYS_PROVIDED.has(res.canonical) && !canonicalFileSet.has(res.canonical)) {
            // 기존 registryDependencies 에 이미 있던 비-UI 의존은 유지된다.
          }
        }
      }
    }

    // 기존 베이스 전용 런타임 패키지(@base-ui/react, radix-ui, vaul, react-aria-components)는
    // 실제로 오버라이드 파일이 import 할 때만 유지한다.
    for (const basePkg of ["@base-ui/react", "radix-ui", "vaul", "react-aria-components", "react-day-picker", "cmdk"]) {
      if (directExternal.has(basePkg)) packages.add(basePkg);
      else packages.delete(basePkg);
    }
    for (const pkg of directExternal) packages.add(pkg);
    for (const uiDep of directUiDeps) depNames.add(uiDep);
  }

  const next: RegistryItem = { ...item };
  if (resolvedFiles.length) next.files = resolvedFiles;

  if (item.dependencies !== undefined || packages.size > 0) {
    const formattedDeps = [...packages]
      .sort()
      .map((pkg) => {
        const existing = (item.dependencies ?? []).find((d) => packageNameOf(d) === pkg);
        if (existing && existing !== pkg) return existing;
        return ranges[pkg] ? `${pkg}@${ranges[pkg]}` : pkg;
      });
    if (formattedDeps.length) next.dependencies = formattedDeps;
    else delete next.dependencies;
  }

  if (depNames.size) {
    next.registryDependencies = [...depNames]
      .sort()
      .map((name) => registryItemUrl(name, base, { useDefaultAlias: false }));
  }

  return next;
}

export function buildBaseRegistry(base: RegistryBase, sourceRegistry: Registry = readRegistry()): Registry & { $schema?: string; name?: string; homepage?: string } {
  const ranges = allVersionRanges();
  const baseItemMap = new Map(sourceRegistry.items.map((i) => [i.name, i]));
  const uiNames = baseUiNames(base);
  const uiNameSet = new Set(uiNames);

  const nonUiItems = sourceRegistry.items
    .filter((i) => i.type !== "registry:ui")
    .filter((i) => isItemSupportedInBase(i.name, base))
    .filter((i) =>
      (i.registryDependencies ?? []).every((dep) => isItemSupportedInBase(registryDependencyName(dep), base)),
    )
    .map((i) => buildBaseNonUiItem(i, base, uiNameSet, ranges));

  const uiItems = uiNames.map((name) => buildBaseUiItem(name, base, baseItemMap, ranges));

  const raw = sourceRegistry as Registry & { $schema?: string; name?: string; homepage?: string };
  return {
    $schema: raw.$schema ?? "https://ui.shadcn.com/schema/registry.json",
    name: raw.name ?? "doksam-ui",
    homepage: raw.homepage ?? "https://ui.doksam.com",
    items: [...nonUiItems, ...uiItems],
  };
}

export function registryManifestPath(base: RegistryBase): string {
  return path.join(REPO_ROOT, `registry.${base}.json`);
}

function main() {
  const source = readRegistry();
  for (const base of REGISTRY_BASES) {
    const out = buildBaseRegistry(base, source);
    const outPath = registryManifestPath(base);
    fs.writeFileSync(outPath, `${JSON.stringify(out, null, 2)}\n`);
    const uiCount = out.items.filter((i) => i.type === "registry:ui").length;
    console.log(`[${base}] ${path.basename(outPath)}: 항목 ${out.items.length}개 (프리미티브 ${uiCount}개)`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
