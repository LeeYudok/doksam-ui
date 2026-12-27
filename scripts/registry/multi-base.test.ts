import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  DEFAULT_REGISTRY_BASE,
  REGISTRY_BASES,
  REGISTRY_BASE_META,
  isItemSupportedInBase,
} from "@/lib/registry-bases";
import {
  REPO_ROOT,
  collectSpecifiers,
  fileExists,
  packageNameOf,
  packageOfSpecifier,
  providedPackages,
  registryDependencyName,
  resolveSpecifier,
  type Registry,
} from "./closure";
import { buildBaseRegistry, registryManifestPath, stripBaseOverridePrefix } from "./multi-base";

const FRAMEWORK_PACKAGES = new Set(["react", "react-dom", "next", "eslint"]);
const ALWAYS_PROVIDED = new Set(["lib/utils.ts"]);

function providedCanonicalPaths(itemName: string, registry: Registry, base: (typeof REGISTRY_BASES)[number]): Set<string> {
  const out = new Set<string>();
  const seen = new Set<string>();
  const walk = (name: string) => {
    if (seen.has(name)) return;
    seen.add(name);
    const item = registry.items.find((i) => i.name === name);
    if (!item) return;
    for (const f of item.files ?? []) out.add(stripBaseOverridePrefix(f.path, base));
    for (const dep of item.registryDependencies ?? []) walk(registryDependencyName(dep));
  };
  walk(itemName);
  return out;
}

describe("멀티 베이스 레지스트리 (base / radix / aria)", () => {
  for (const base of REGISTRY_BASES) {
    const meta = REGISTRY_BASE_META[base];
    const manifestFile = registryManifestPath(base);

    describe(`[${base}] ${meta.style}`, () => {
      it("registry.<base>.json 이 최신 계산 결과와 일치한다", () => {
        expect(fs.existsSync(manifestFile), `${path.basename(manifestFile)} 이 없다 — pnpm registry:sync 를 돌려라`).toBe(
          true,
        );
        const actual = JSON.parse(fs.readFileSync(manifestFile, "utf8")) as Registry;
        const expected = buildBaseRegistry(base);
        expect(actual).toEqual(expected);
      });

      it("registryDependencies 가 모두 해당 베이스 URL 네임스페이스를 가리킨다", () => {
        if (!fs.existsSync(manifestFile)) return;
        const registry = JSON.parse(fs.readFileSync(manifestFile, "utf8")) as Registry;
        const names = new Set(registry.items.map((i) => i.name));
        const expectedPrefix = `${meta.registryUrlBase}/`;

        for (const item of registry.items) {
          for (const dep of item.registryDependencies ?? []) {
            expect(dep.startsWith(expectedPrefix), `${item.name} → ${dep} 가 ${expectedPrefix} 로 시작하지 않는다`).toBe(
              true,
            );
            const depName = registryDependencyName(dep);
            expect(names.has(depName), `${item.name} 이 없는 항목 ${depName} 를 참조한다`).toBe(true);
            expect(isItemSupportedInBase(depName, base), `${item.name} 이 미지원 항목 ${depName} 를 참조한다`).toBe(true);
          }
        }
      });

      it("모든 항목의 파일이 실재하고 import 와 npm 의존성이 폐포 안에서 해소된다", () => {
        if (!fs.existsSync(manifestFile)) return;
        const registry = JSON.parse(fs.readFileSync(manifestFile, "utf8")) as Registry;
        const brokenImports: string[] = [];
        const brokenPkgs: string[] = [];

        for (const item of registry.items) {
          const closure = providedCanonicalPaths(item.name, registry, base);
          const declared = providedPackages(item.name, registry);

          for (const dep of item.dependencies ?? []) {
            expect(dep, `${item.name} 의 ${dep} 에 버전 범위가 없다`).not.toBe(packageNameOf(dep));
          }

          for (const f of item.files ?? []) {
            expect(fileExists(f.path), `${item.name} 의 ${f.path} 가 없다`).toBe(true);
            if (!/\.tsx?$/.test(f.path)) continue;
            const src = fs.readFileSync(path.join(REPO_ROOT, f.path), "utf8");
            for (const spec of collectSpecifiers(src)) {
              if (spec.startsWith("node:")) continue;
              if (!spec.startsWith("@/") && !spec.startsWith(".")) {
                const pkg = packageOfSpecifier(spec);
                if (!FRAMEWORK_PACKAGES.has(pkg) && !declared.has(pkg)) {
                  brokenPkgs.push(`${item.name}: ${f.path} → ${pkg}`);
                }
                continue;
              }
              let canonical: string;
              if (spec.startsWith("@/")) {
                const direct = resolveSpecifier(spec, f.path);
                if (direct.kind === "external") continue;
                canonical = direct.kind === "resolved"
                  ? stripBaseOverridePrefix(direct.path, base)
                  : direct.path;
                if (meta.overrideDir && !closure.has(canonical)) {
                  const ov = resolveSpecifier(`@/${meta.overrideDir}/${spec.slice(2)}`, f.path);
                  if (ov.kind === "resolved") canonical = stripBaseOverridePrefix(ov.path, base);
                }
              } else {
                const direct = resolveSpecifier(spec, f.path);
                if (direct.kind === "external") continue;
                if (direct.kind === "resolved") {
                  canonical = stripBaseOverridePrefix(direct.path, base);
                } else {
                  const canonicalFrom = stripBaseOverridePrefix(f.path, base);
                  const viaCanonical = resolveSpecifier(spec, canonicalFrom);
                  if (viaCanonical.kind === "external") continue;
                  canonical = viaCanonical.kind === "resolved"
                    ? stripBaseOverridePrefix(viaCanonical.path, base)
                    : viaCanonical.path;
                }
              }
              if (ALWAYS_PROVIDED.has(canonical)) continue;
              if (!closure.has(canonical)) {
                brokenImports.push(`${item.name}: ${f.path} → ${spec} (resolved: ${canonical})`);
              }
            }
          }
        }

        expect(brokenImports, `끊어진 import:\n${brokenImports.join("\n")}`).toEqual([]);
        expect(brokenPkgs, `누락된 npm 패키지:\n${brokenPkgs.join("\n")}`).toEqual([]);
      });

      if (base !== DEFAULT_REGISTRY_BASE) {
        it("빌드 산출물 public/r/<base>/*.json 에 override 접두사가 남아 있지 않다", () => {
          const outDir = path.join(REPO_ROOT, "public", "r", base);
          if (!fs.existsSync(outDir)) return;
          const prefix = `${meta.overrideDir}/`;
          const leaked: string[] = [];
          for (const entry of fs.readdirSync(outDir)) {
            if (!entry.endsWith(".json")) continue;
            const json = JSON.parse(fs.readFileSync(path.join(outDir, entry), "utf8")) as {
              files?: { path: string }[];
              items?: { files?: { path: string }[] }[];
            };
            for (const f of json.files ?? []) {
              if (f.path.startsWith(prefix)) leaked.push(`${entry}: ${f.path}`);
            }
            for (const item of json.items ?? []) {
              for (const f of item.files ?? []) {
                if (f.path.startsWith(prefix)) leaked.push(`${entry}(${item}): ${f.path}`);
              }
            }
          }
          expect(leaked, `override 접두사가 누출됐다:\n${leaked.join("\n")}`).toEqual([]);
        });
      }
    });
  }
});
