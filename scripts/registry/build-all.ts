/**
 * 멀티 베이스 레지스트리 전체 빌드 스크립트.
 *
 * 1) `registry.json`       → `public/r`       (기본 base 별칭, 하위호환)
 * 2) `registry.base.json`  → `public/r/base`
 * 3) `registry.radix.json` → `public/r/radix`
 * 4) `registry.aria.json`  → `public/r/aria`
 *
 * 빌드 후 4개 출력 디렉터리 모두에서:
 * - `files[*].content` 의 CRLF 를 LF 로 정규화(Windows/Linux 바이트 동일)
 * - `radix`/`aria` 의 `files[*].path` 에서 `registry/bases/<base>/` 접두사 제거
 * - `i18n-provider.json` 축약
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { REGISTRY_BASES, REGISTRY_BASE_META, type RegistryBase } from "../../lib/registry-bases.ts";
import { REPO_ROOT } from "./closure.ts";
import { trimProviderInDir } from "./i18n-trim.ts";

const SHADCN_BIN = path.join(REPO_ROOT, "node_modules", "shadcn", "dist", "index.js");

function runShadcnBuild(manifestFile: string, outputDir: string) {
  const res = spawnSync(process.execPath, [SHADCN_BIN, "build", manifestFile, "-o", outputDir], {
    cwd: REPO_ROOT,
    stdio: "inherit",
  });
  if (res.status !== 0) {
    throw new Error(`shadcn build 실패: ${manifestFile} → ${outputDir} (exit ${res.status ?? "unknown"})`);
  }
}

function normalizeOutputDir(outputDir: string, base?: RegistryBase) {
  const overrideDir = base ? REGISTRY_BASE_META[base].overrideDir : undefined;
  const prefix = overrideDir ? `${overrideDir}/` : undefined;
  const absDir = path.join(REPO_ROOT, outputDir);
  let strippedFiles = 0;
  let normalizedCrFiles = 0;

  for (const entry of fs.readdirSync(absDir)) {
    if (!entry.endsWith(".json")) continue;
    const full = path.join(absDir, entry);
    const json = JSON.parse(fs.readFileSync(full, "utf8")) as {
      files?: { path: string; content?: string }[];
      items?: { files?: { path: string; content?: string }[] }[];
    };
    let changed = false;
    let strippedHere = false;
    let normalizedHere = false;

    const normalizeList = (list?: { path: string; content?: string }[]) => {
      if (!list) return;
      for (const f of list) {
        if (prefix && f.path.startsWith(prefix)) {
          f.path = f.path.slice(prefix.length);
          changed = true;
          strippedHere = true;
        }
        if (typeof f.content === "string" && f.content.includes("\r\n")) {
          f.content = f.content.replaceAll("\r\n", "\n");
          changed = true;
          normalizedHere = true;
        }
      }
    };

    normalizeList(json.files);
    if (json.items) {
      for (const item of json.items) normalizeList(item.files);
    }

    if (changed) {
      fs.writeFileSync(full, JSON.stringify(json, null, 2));
      if (strippedHere) strippedFiles++;
      if (normalizedHere) normalizedCrFiles++;
    }
  }
  const tag = base ?? "default";
  if (strippedFiles > 0 || normalizedCrFiles > 0) {
    console.log(
      `[${tag}] ${outputDir}: override 접두사 제거 ${strippedFiles}개, CRLF→LF 정규화 ${normalizedCrFiles}개 JSON`,
    );
  }
}

function main() {
  // 1. 기본 alias (base-nova)
  console.log("[default] registry.json → public/r");
  runShadcnBuild("registry.json", "public/r");
  normalizeOutputDir("public/r");
  trimProviderInDir(path.join(REPO_ROOT, "public/r"));

  // 2. 베이스별 명시 네임스페이스
  for (const base of REGISTRY_BASES) {
    const manifest = `registry.${base}.json`;
    const outDir = `public/r/${base}`;
    if (!fs.existsSync(path.join(REPO_ROOT, manifest))) {
      throw new Error(`${manifest} 이 없다 — 먼저 pnpm registry:sync 를 실행하라.`);
    }
    console.log(`[${base}] ${manifest} → ${outDir}`);
    runShadcnBuild(manifest, outDir);
    normalizeOutputDir(outDir, base);
    trimProviderInDir(path.join(REPO_ROOT, outDir));
  }
}

main();
