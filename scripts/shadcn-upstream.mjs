/**
 * shadcn 상류 드리프트 점검 (#48 → #62 → 멀티 베이스 확장).
 *
 * ## 무엇과 대조하는가
 *
 * 소비자가 실제로 받는 것은 원문이 아니라 **CLI 가 설치 시점에 치환한 결과**다.
 * 그래서 CLI 규칙을 정규식으로 흉내내지 않고 프로브 프로젝트에 같은 프리셋으로
 * 실제 설치한 뒤 그 결과와 비교한다.
 *
 * ## 멀티 베이스 지원
 *
 *   node scripts/shadcn-upstream.mjs                        # base (기본) 점검
 *   node scripts/shadcn-upstream.mjs --base radix           # radix 점검
 *   node scripts/shadcn-upstream.mjs --base aria            # aria 점검
 *   node scripts/shadcn-upstream.mjs --base all             # 3개 베이스 전부 점검
 *   node scripts/shadcn-upstream.mjs --base radix --sync    # 상류 설치본을 로컬 디렉터리로 복사(cn 별칭 해소 포함)
 *   node scripts/shadcn-upstream.mjs --base radix --update  # 현재 상태를 기준으로 매니페스트 갱신
 *   node scripts/shadcn-upstream.mjs --cached               # 재설치 없이 캐시된 설치본과만 대조 (폐쇄망)
 *   node scripts/shadcn-upstream.mjs --refresh              # 프로브 스캐폴딩을 새로 만든다
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { REGISTRY_BASES, REGISTRY_BASE_META } from "../lib/registry-bases.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const components = JSON.parse(readFileSync(join(ROOT, "components.json"), "utf8"));
const UTILS_ALIAS = components.aliases?.utils ?? "@/lib/utils";

const isUpdate = process.argv.includes("--update");
const isSync = process.argv.includes("--sync");
const isForce = process.argv.includes("--force");
const isCached = process.argv.includes("--cached");
const isRefresh = process.argv.includes("--refresh");

function parseBaseArg() {
  const idx = process.argv.indexOf("--base");
  if (idx === -1) return ["base"];
  const value = process.argv[idx + 1];
  if (!value) {
    console.error("--base 뒤에 base | radix | aria | all 중 하나를 지정하라.");
    process.exit(1);
  }
  if (value === "all") return [...REGISTRY_BASES];
  if (!REGISTRY_BASES.includes(value)) {
    console.error(`알 수 없는 베이스: ${value} (허용: ${REGISTRY_BASES.join(", ")}, all)`);
    process.exit(1);
  }
  return [value];
}

if (isCached && (isUpdate || isSync)) {
  console.error("--cached 와 --update/--sync 는 함께 쓸 수 없다.");
  process.exit(1);
}

const sha = (s) =>
  createHash("sha256")
    .update(typeof s === "string" ? s.replaceAll("\r\n", "\n") : s)
    .digest("hex")
    .slice(0, 16);

function meaning(src) {
  const lines = src.replace(/from ["']cn["']/g, `from "${UTILS_ALIAS}"`).split("\n");
  const imports = lines.filter((l) => /^\s*import\s/.test(l)).sort();
  const rest = lines.filter((l) => !/^\s*import\s/.test(l));
  return [...imports, ...rest].join("\n").replace(/['"`]/g, "").replace(/;/g, "").replace(/\s+/g, " ").trim();
}

const RESIDUAL_KINDS = {
  identical: "바이트까지 동일",
  absent: "상류 설치본에 같은 이름이 없다",
  cnAlias: '설치본의 from "cn" 플레이스홀더만 다름 — 우리 쪽은 실제 별칭으로 해소돼 있다',
  importOrder: 'import 문 순서만 다름(그 밖의 바이트는 동일, from "cn" 해소 포함)',
  importLayout: 'import 문 순서와 빈 줄 배치가 다름(from "cn" 해소 포함)',
  formatting: 'import 순서는 같고 빈 줄·공백 배치만 다름(from "cn" 해소 포함)',
};

function sortImports(src) {
  const lines = src.split("\n");
  const imports = lines.filter((l) => /^\s*import\s/.test(l)).sort();
  const rest = lines.filter((l) => !/^\s*import\s/.test(l));
  return [...imports, ...rest].join("\n");
}

function residualKind(local, installed) {
  if (local === installed) return "identical";
  const resolved = installed.replace(/from ["']cn["']/g, `from "${UTILS_ALIAS}"`);
  if (resolved === local) return "cnAlias";
  if (sortImports(resolved) === sortImports(local)) return "importOrder";
  if (meaning(installed) === meaning(local)) {
    const localImports = local.split("\n").filter((l) => /^\s*import\s/.test(l));
    const installedImports = resolved.split("\n").filter((l) => /^\s*import\s/.test(l));
    return localImports.join("\n") === installedImports.join("\n") ? "formatting" : "importLayout";
  }
  return "differs";
}

function classify(local, installed) {
  const groups = [];
  const sizeRe = /\b(?:h|size)-\d+(?:\.\d+)?\b/g;
  if ((local.match(sizeRe) ?? []).join(",") !== (installed.match(sizeRe) ?? []).join(",")) groups.push("controlScale");
  const roundedRe = /\brounded-(?:\[[^\]]+\]|[a-z0-9]+)/g;
  if ((local.match(roundedRe) ?? []).join(",") !== (installed.match(roundedRe) ?? []).join(","))
    groups.push("radiusTokens");
  const shorthandLocal = /(?:data-(?:horizontal|vertical):|\bin-data-\[)/.test(local);
  const longhandInstalled = /(?:data-\[orientation=|\[\[data-slot=)/.test(installed);
  if (shorthandLocal && longhandInstalled) groups.push("variantShorthand");
  if (local.includes("has-data-[icon=") && !installed.includes("has-data-[icon=")) groups.push("iconSlotConvention");

  const tokenRe = /\b(?:bg|text|border|ring)-(?:accent|muted|border|primary|secondary)\b/g;
  if ((local.match(tokenRe) ?? []).join(",") !== (installed.match(tokenRe) ?? []).join(","))
    groups.push("semanticTokenSwap");

  if (/\n\s+size\??:/.test(local) && !/\n\s+size\??:/.test(installed)) groups.push("addedProps");

  const affordanceRe = /(after:|before:|\*\*:data-\[slot=)/;
  if (affordanceRe.test(local) && !affordanceRe.test(installed)) groups.push("addedAffordance");

  return groups;
}

const SHADCN_BIN = join(ROOT, "node_modules", "shadcn", "dist", "index.js");

function run(cmd, args, cwd) {
  const res = spawnSync(cmd, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (res.error) return { ok: false, output: String(res.error.message) };
  const output = `${res.stdout ?? ""}${res.stderr ?? ""}`;
  return { ok: res.status === 0, output };
}

function diagnose(output) {
  if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|ECONNRESET|network|getaddrinfo|socket hang up/i.test(output))
    return "상류 레지스트리에 닿지 못했다(네트워크·프록시·폐쇄망). 검증하지 못했으므로 통과가 아니다.";
  if (/\b429\b|rate limit/i.test(output)) return "상류가 요청을 제한했다(429). 잠시 뒤 다시 돌려라.";
  return "shadcn CLI 가 실패했다. 아래 출력을 확인하라.";
}

function catalogUiNames() {
  return readdirSync(join(ROOT, "components", "ui"))
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.replace(/\.tsx$/, ""))
    .sort();
}

function checkBase(base) {
  const meta = REGISTRY_BASE_META[base];
  const style = process.env.SHADCN_STYLE && base === "base" ? process.env.SHADCN_STYLE : meta.style;
  const [styleBase, stylePreset] = style.split("-");

  const uiDir = base === "base" ? join(ROOT, "components", "ui") : join(ROOT, meta.overrideDir, "components", "ui");
  const manifestPath =
    base === "base"
      ? join(ROOT, "components", "ui", "upstream.manifest.json")
      : join(ROOT, meta.overrideDir, "upstream.manifest.json");
  const baseProbeRoot = process.env.SHADCN_PROBE_DIR
    ? join(process.env.SHADCN_PROBE_DIR, base)
    : join(ROOT, ".shadcn-probe", base);
  const probeApp = join(baseProbeRoot, "app");
  const probeUi = join(probeApp, "components", "ui");

  const unsupported = new Set(meta.unsupportedItems);
  const names = catalogUiNames().filter((n) => !unsupported.has(n));

  if (isRefresh && existsSync(baseProbeRoot)) rmSync(baseProbeRoot, { recursive: true, force: true });

  if (!existsSync(join(probeApp, "package.json"))) {
    if (isCached) {
      console.error(`프로브 캐시가 없다: ${probeApp}`);
      console.error("--cached 는 이미 만들어 둔 설치본과 대조하는 모드다. 먼저 네트워크에서 한 번 돌려라.");
      return false;
    }
    console.log(`[${base}] 프로브 스캐폴딩 생성 중 (style=${style}) …`);
    mkdirSync(probeApp, { recursive: true });
    writeFileSync(
      join(probeApp, "package.json"),
      `${JSON.stringify({ name: `shadcn-probe-${base}`, private: true, version: "0.0.0" }, null, 2)}\n`,
    );
    writeFileSync(
      join(probeApp, "tsconfig.json"),
      `${JSON.stringify(
        {
          compilerOptions: {
            target: "ES2017",
            lib: ["dom", "dom.iterable", "esnext"],
            strict: true,
            noEmit: true,
            jsx: "react-jsx",
            moduleResolution: "bundler",
            paths: { "@/*": ["./*"] },
          },
          include: ["**/*.ts", "**/*.tsx"],
        },
        null,
        2,
      )}\n`,
    );
    mkdirSync(join(probeApp, "app"), { recursive: true });
    writeFileSync(join(probeApp, "app", "globals.css"), `@import "tailwindcss";\n`);
    mkdirSync(join(probeApp, "lib"), { recursive: true });
    writeFileSync(
      join(probeApp, "lib", "utils.ts"),
      `import { clsx, type ClassValue } from "clsx"\nimport { twMerge } from "tailwind-merge"\nexport function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }\n`,
    );
  }

  const preset = { ...components, style, registries: {} };
  writeFileSync(join(probeApp, "components.json"), `${JSON.stringify(preset, null, 2)}\n`);

  if (!isCached) {
    console.log(`[${base}] 상류 설치 중 (${names.length}종, style=${style}, base=${styleBase}, preset=${stylePreset}) …`);
    if (existsSync(probeUi)) rmSync(probeUi, { recursive: true, force: true });
    const added = run(process.execPath, [SHADCN_BIN, "add", ...names, "-y", "--overwrite", "-c", probeApp], ROOT);
    if (!added.ok) {
      console.error(`[${base}] 상류 설치 실패 — ${diagnose(added.output)}`);
      console.error(added.output.trim().split("\n").slice(-25).join("\n"));
      return false;
    }
  } else {
    console.log(`[${base}] 주의: --cached — 상류를 다시 받지 않고 캐시된 설치본과만 대조한다.`);
  }

  if (isSync) {
    mkdirSync(uiDir, { recursive: true });
    let copied = 0;
    for (const name of names) {
      const file = `${name}.tsx`;
      const probePath = join(probeUi, file);
      if (!existsSync(probePath)) {
        console.warn(`[${base}] 경고: 프로브에 ${file} 없음 — 건너뜀`);
        continue;
      }
      const raw = readFileSync(probePath, "utf8");
      const resolved = raw.replace(/from ["']cn["']/g, `from "${UTILS_ALIAS}"`);
      writeFileSync(join(uiDir, file), resolved);
      copied++;
    }
    console.log(`[${base}] 동기화 완료: ${copied}개 → ${uiDir}`);
  }

  if (!existsSync(uiDir)) {
    console.error(`[${base}] 대상 UI 디렉터리가 없다: ${uiDir} (--sync 로 먼저 동기화하라)`);
    return false;
  }

  const files = readdirSync(uiDir)
    .filter((f) => f.endsWith(".tsx") || f.endsWith(".ts"))
    .sort();

  const manifest = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, "utf8"))
    : {
        style,
        checkedAt: null,
        components: {},
        houseStyle: {},
        installDiff: { files: {} },
      };

  const results = { installChanged: [], localUnrecorded: [], missingInstall: [], clean: [], differs: [] };
  const flips = [];
  const nextComponents = {};

  for (const file of files) {
    const localContent = readFileSync(join(uiDir, file), "utf8");
    const localHash = sha(localContent);
    const entry = manifest.components[file];
    const probePath = join(probeUi, file);

    if (!existsSync(probePath)) {
      results.missingInstall.push(file);
      nextComponents[file] = {
        installed: null,
        localHash,
        customized: entry?.customized ?? false,
        residual: "absent",
        groups: entry?.groups ?? [],
        note: entry?.note ?? "상류 설치본에 같은 이름이 없다 — 자체 컴포넌트인지 확인 필요",
      };
      if (!isUpdate && !isSync && entry && entry.localHash !== localHash) {
        results.localUnrecorded.push(`${file} (기록 없는 로컬 수정)`);
      }
      continue;
    }

    const installedContent = readFileSync(probePath, "utf8");
    const installedMeaning = meaning(installedContent);
    const installedHash = sha(installedMeaning);
    const residual = residualKind(localContent, installedContent);
    const differs = residual === "differs";
    if (differs) results.differs.push(file);

    nextComponents[file] = {
      installed: installedHash,
      localHash,
      customized: differs,
      residual,
      groups: differs ? classify(localContent, installedContent) : [],
      note: differs ? (entry?.note ?? "") : `설치본과 내용 동일 — ${RESIDUAL_KINDS[residual]}.`,
    };

    if (isUpdate || isSync) {
      if (entry?.customized === true && differs === false) flips.push(file);
      continue;
    }

    if (!entry) {
      results.localUnrecorded.push(`${file} (매니페스트에 없음)`);
      continue;
    }
    if (entry.installed !== installedHash) results.installChanged.push(`${file} (상류 설치본 변경)`);
    if (entry.localHash !== localHash) results.localUnrecorded.push(`${file} (기록 없는 로컬 수정)`);
    if (entry.installed === installedHash && entry.localHash === localHash) results.clean.push(file);
  }

  const today = new Date().toISOString().slice(0, 10);

  if (isUpdate || isSync) {
    if (flips.length && !isForce && !isSync) {
      console.error(`[${base}] 설치본과의 차이가 사라진 항목 ${flips.length}건 — 의도한 변경이면 --force 를 붙여라.`);
      for (const file of flips) console.error(`  - ${file}`);
      return false;
    }

    manifest.style = style;
    manifest.checkedAt = today;
    manifest.components = nextComponents;

    if (!manifest.houseStyle || Object.keys(manifest.houseStyle).length === 0) {
      manifest.houseStyle = {
        controlScale: {
          what: "컨트롤 높이·좌우 패딩이 한 단계 작다 (버튼·input default h-8, px-2.5). nova 프리셋 자체의 성격이다.",
          why: "#43 의 밀도(density) 축이 이 값을 기준으로 비례를 계산한다.",
          examples: ["button.tsx", "input.tsx", "tabs.tsx", "toggle.tsx", "select.tsx"].filter((f) => nextComponents[f]),
        },
        radiusTokens: {
          what: "고정 rounded-md 대신 --radius 파생 토큰을 쓴다.",
          why: "#43 의 모서리(corner) 축이 프로필별로 반경을 바꾸려면 토큰을 참조해야 한다.",
          examples: ["button.tsx", "input.tsx", "textarea.tsx", "popover.tsx", "hover-card.tsx"].filter((f) => nextComponents[f]),
        },
      };
    }

    const priorFiles = manifest.installDiff?.files ?? {};
    const diffFiles = {};
    for (const file of results.differs) diffFiles[file] = priorFiles[file] ?? nextComponents[file].note ?? "";
    manifest.installDiff = {
      measuredAt: today,
      how: `.shadcn-probe/${base} 프로브에 style=${style} 프리셋으로 ${names.length}종을 bare 이름으로 설치해 대조 (node scripts/shadcn-upstream.mjs --base ${base} --update).`,
      meaning:
        "CLI 설치본과 실제로 다른 파일. 원문이 아니라 설치 결과와 비교하므로 CLI 치환(IconPlaceholder·cn-* 토큰·메뉴 옵션)은 여기에 섞이지 않는다 (#62).",
      files: diffFiles,
    };

    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(
      `[${base}] 매니페스트 갱신: ${Object.keys(nextComponents).length}개 (설치본과 다름 ${results.differs.length}개, 상류에 없음 ${results.missingInstall.length}개)`,
    );
    for (const file of results.differs) console.log(`  - ${file}`);
    return true;
  }

  const report = (label, list) => {
    if (!list.length) return;
    console.log(`\n[${base}] ${label} (${list.length})`);
    for (const item of list) console.log(`  - ${item}`);
  };
  console.log(`\n[${base}] 기준 스타일: ${style} · 측정일: ${manifest.installDiff?.measuredAt ?? "(없음)"}`);
  console.log(`[${base}] 일치: ${results.clean.length} / 설치본과 다름: ${results.differs.length}`);
  const residualTally = {};
  for (const entry of Object.values(nextComponents)) {
    residualTally[entry.residual] = (residualTally[entry.residual] ?? 0) + 1;
  }
  console.log(
    `[${base}] 남은 차이 내역: ${Object.entries(residualTally)
      .map(([kind, count]) => `${kind} ${count}`)
      .join(" · ")}`,
  );
  report("상류 설치본이 바뀌었다 — 반영 여부 판단 필요", results.installChanged);
  report("기록 없는 로컬 수정 — 매니페스트에 이유를 남겨라", results.localUnrecorded);
  report("상류 설치본에 없는 컴포넌트", results.missingInstall);

  const failed = results.installChanged.length + results.localUnrecorded.length;
  if (failed) {
    console.log(`\n[${base}] 점검 실패: ${failed}건.`);
    return false;
  }
  console.log(`\n[${base}] 점검 통과.`);
  return true;
}

const bases = parseBaseArg();
let allOk = true;
for (const base of bases) {
  if (!checkBase(base)) allOk = false;
}
if (!allOk) process.exitCode = 1;
