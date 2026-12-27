/**
 * 베이스별 레지스트리 타입체크 러너.
 *
 * `registry.<base>.json` 에 포함된 모든 `.ts`/`.tsx` 파일(오버라이드 + 공유)을
 * `@/*` → `["./registry/bases/<base>/*", "./*"]` 경로 매핑 및 상대 경로 오버라이드
 * 우선 해소(`resolveModuleNameLiterals`)로 strict 검사한다.
 *
 * 사용:
 *   node --experimental-strip-types scripts/registry/typecheck-base.ts radix
 *   node --experimental-strip-types scripts/registry/typecheck-base.ts aria
 */
import fs from "node:fs";
import path from "node:path";

import ts from "typescript";

import { REGISTRY_BASES, REGISTRY_BASE_META, type RegistryBase } from "../../lib/registry-bases.ts";
import { REPO_ROOT, type Registry } from "./closure.ts";

function parseBase(): RegistryBase {
  const arg = process.argv[2];
  if (!arg || !REGISTRY_BASES.includes(arg as RegistryBase)) {
    console.error(`사용법: typecheck-base.ts <${REGISTRY_BASES.join("|")}>`);
    process.exit(1);
  }
  return arg as RegistryBase;
}

const RESOLVE_EXTS = [".tsx", ".ts", ".json", "/index.tsx", "/index.ts"] as const;

function stripOverridePrefix(relPosix: string, overrideDir: string | null): string {
  if (!overrideDir) return relPosix;
  const prefix = `${overrideDir}/`;
  return relPosix.startsWith(prefix) ? relPosix.slice(prefix.length) : relPosix;
}

function resolveWithBaseOverlay(
  moduleName: string,
  containingFile: string,
  overrideDir: string | null,
): ts.ResolvedModuleFull | null {
  if (!overrideDir) return null;
  if (containingFile.replaceAll("\\", "/").includes("/node_modules/")) return null;

  const tryTarget = (canonicalRel: string): ts.ResolvedModuleFull | null => {
    for (const root of [path.join(REPO_ROOT, overrideDir), REPO_ROOT]) {
      const baseAbs = path.join(root, canonicalRel);
      for (const ext of RESOLVE_EXTS) {
        const candidate = baseAbs + ext;
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          const extension =
            ext.endsWith(".tsx")
              ? ts.Extension.Tsx
              : ext.endsWith(".ts")
                ? ts.Extension.Ts
                : ts.Extension.Json;
          return {
            resolvedFileName: candidate.replaceAll("\\", "/"),
            isExternalLibraryImport: false,
            extension,
          };
        }
      }
      if (fs.existsSync(baseAbs) && fs.statSync(baseAbs).isFile()) {
        const lower = baseAbs.toLowerCase();
        const extension = lower.endsWith(".tsx")
          ? ts.Extension.Tsx
          : lower.endsWith(".json")
            ? ts.Extension.Json
            : ts.Extension.Ts;
        return {
          resolvedFileName: baseAbs.replaceAll("\\", "/"),
          isExternalLibraryImport: false,
          extension,
        };
      }
    }
    return null;
  };

  if (moduleName.startsWith(".")) {
    const containingRel = path.relative(REPO_ROOT, containingFile).replaceAll("\\", "/");
    const canonicalContaining = stripOverridePrefix(containingRel, overrideDir);
    const canonicalTarget = path.posix.join(path.posix.dirname(canonicalContaining), moduleName);
    return tryTarget(canonicalTarget);
  }

  return null;
}

function main() {
  const base = parseBase();
  const meta = REGISTRY_BASE_META[base];
  const manifestPath = path.join(REPO_ROOT, `registry.${base}.json`);
  if (!fs.existsSync(manifestPath)) {
    console.error(`${manifestPath} 이 없다 — 먼저 pnpm registry:sync 를 실행하라.`);
    process.exit(1);
  }

  const registry = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as Registry;
  const rootFiles = new Set<string>();
  for (const item of registry.items) {
    for (const f of item.files ?? []) {
      if (/\.(ts|tsx)$/.test(f.path)) {
        const abs = path.resolve(REPO_ROOT, f.path);
        if (fs.existsSync(abs)) rootFiles.add(abs);
      }
    }
  }

  const pathsMap: Record<string, string[]> = meta.overrideDir
    ? { "@/*": [`./${meta.overrideDir}/*`, "./*"] }
    : { "@/*": ["./*"] };

  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2017,
    lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.esnext.d.ts"],
    allowJs: true,
    skipLibCheck: true,
    strict: true,
    noEmit: true,
    allowImportingTsExtensions: true,
    esModuleInterop: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    resolveJsonModule: true,
    isolatedModules: true,
    jsx: ts.JsxEmit.ReactJSX,
    baseUrl: REPO_ROOT,
    paths: pathsMap,
  };

  const nextEnv = path.join(REPO_ROOT, "next-env.d.ts");
  if (fs.existsSync(nextEnv)) rootFiles.add(nextEnv);

  const host = ts.createCompilerHost(options);
  if (meta.overrideDir) {
    const baseOverrideDir = meta.overrideDir;
    const moduleResolutionCache = ts.createModuleResolutionCache(REPO_ROOT, (f) => f, options);
    host.resolveModuleNameLiterals = (
      moduleLiterals,
      containingFile,
      redirectedReference,
      compilerOptions,
      containingSourceFile,
    ) => {
      return moduleLiterals.map((literal) => {
        const moduleName = literal.text;
        const overlay = resolveWithBaseOverlay(moduleName, containingFile, baseOverrideDir);
        if (overlay) {
          return { resolvedModule: overlay };
        }
        const mode = ts.getModeForUsageLocation(containingSourceFile, literal, compilerOptions);
        return ts.resolveModuleName(
          moduleName,
          containingFile,
          compilerOptions,
          host,
          moduleResolutionCache,
          redirectedReference,
          mode,
        );
      });
    };
  }

  const fileList = [...rootFiles].sort();
  console.log(`[typecheck:${base}] 검사 파일 ${fileList.length}개 …`);

  const program = ts.createProgram(fileList, options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);

  if (diagnostics.length === 0) {
    console.log(`[typecheck:${base}] 통과 (오류 0건)`);
    return;
  }

  const formatHost: ts.FormatDiagnosticsHost = {
    getCurrentDirectory: () => REPO_ROOT,
    getCanonicalFileName: (f) => f,
    getNewLine: () => "\n",
  };

  const byFile = new Map<string, number>();
  for (const d of diagnostics) {
    const file = d.file ? path.relative(REPO_ROOT, d.file.fileName).replaceAll("\\", "/") : "(global)";
    byFile.set(file, (byFile.get(file) ?? 0) + 1);
  }
  console.error(`[typecheck:${base}] 오류 ${diagnostics.length}건 (${byFile.size}개 파일):`);
  for (const [f, count] of [...byFile.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    console.error(`  ${f}: ${count}`);
  }
  console.error("");
  console.error(ts.formatDiagnosticsWithColorAndContext(diagnostics, formatHost));
  process.exit(1);
}

main();
