/**
 * 상세 화면의 데모를 베이스별로 만든다 — 탭(Base UI · Radix UI · React Aria)을 누르면 그 베이스로 그린 데모가 나온다.
 *
 * components/demos 에서 시작해 `@/components`·`@/hooks`·`@/lib` 를 따라가며 registry/bases/<base> 의 오버라이드를
 * 우선해 bases-gen/<base>/ 로 복사하고, 오버라이드에 닿는 파일의 import 만 그쪽으로 돌린다. 나머지는 원본을 같이 쓴다.
 * 산출물은 커밋하지 않는다(.gitignore). `pnpm dev`·`build`·`test`·`typecheck` 앞에서 돈다.
 */
import fs from "node:fs";
import path from "node:path";

import { UNSUPPORTED_ITEMS_BY_BASE, type RegistryBase } from "../../lib/registry-bases.ts";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "bases-gen");
const EXTS = ["", ".tsx", ".ts", "/index.tsx", "/index.ts"];
const IMPORT = /(\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)(["'])(@\/|\.\.?\/)([^"']+)\2/g;

/** 탭은 레지스트리에 있는 항목에만 나온다 */
const IN_REGISTRY = new Set(
  (JSON.parse(fs.readFileSync(path.join(ROOT, "registry.json"), "utf8")) as { items: { name: string }[] }).items.map((i) => i.name),
);

const isFile = (p: string) => fs.existsSync(p) && fs.statSync(p).isFile();

function build(base: RegistryBase) {
  // showcase-bases: 베이스마다 문법이 달라 손으로 쓴 데모. registry/bases: 배포하는 오버라이드
  const overs = ["showcase-bases", "registry/bases"].map((dir) => path.join(ROOT, dir, base));
  /** 정규 경로(components/ui/button.tsx) → 실제 파일. 오버라이드가 있으면 그쪽이다. */
  const locate = (rel: string): { rel: string; file: string; own: boolean } | null => {
    for (const ext of EXTS) {
      for (const over of overs) {
        if (isFile(path.join(over, rel + ext))) return { rel: rel + ext, file: path.join(over, rel + ext), own: true };
      }
      if (isFile(path.join(ROOT, rel + ext))) return { rel: rel + ext, file: path.join(ROOT, rel + ext), own: false };
    }
    return null;
  };
  const target = (from: string, prefix: string, rest: string) =>
    prefix === "@/" ? rest : path.posix.join(path.posix.dirname(from), prefix + rest);

  const seen = new Map<string, { file: string; own: boolean; deps: string[]; src: string }>();
  const visit = (rel: string) => {
    const hit = locate(rel);
    if (!hit || !/\.tsx?$/.test(hit.rel) || seen.has(hit.rel)) return hit?.rel;
    const src = fs.readFileSync(hit.file, "utf8");
    const node = { file: hit.file, own: hit.own, deps: [] as string[], src };
    seen.set(hit.rel, node);
    for (const m of src.matchAll(IMPORT)) {
      const dep = visit(target(hit.rel, m[3], m[4]));
      if (dep) node.deps.push(dep);
    }
    return hit.rel;
  };
  const demos = fs.readdirSync(path.join(ROOT, "components/demos")).filter((f) => {
    const slug = f.replace(/\.demo\.tsx$/, "");
    return f.endsWith(".demo.tsx") && IN_REGISTRY.has(slug) && !UNSUPPORTED_ITEMS_BY_BASE[base].includes(slug);
  });
  for (const f of demos) visit(`components/demos/${f}`);

  // 오버라이드에 닿는 파일만 복사한다
  const copy = new Set([...seen].filter(([, n]) => n.own).map(([rel]) => rel));
  for (let grew = true; grew; ) {
    grew = false;
    for (const [rel, n] of seen) {
      if (!copy.has(rel) && n.deps.some((d) => copy.has(d))) {
        copy.add(rel);
        grew = true;
      }
    }
  }
  for (const rel of copy) {
    const n = seen.get(rel)!;
    const src = n.src.replace(IMPORT, (_, kw, q, prefix, rest) => {
      const t = target(rel, prefix, rest);
      const hit = locate(t);
      return `${kw}${q}${hit && copy.has(hit.rel) ? `@/bases-gen/${base}/` : "@/"}${t}${q}`;
    });
    const dest = path.join(OUT, base, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, src);
  }
  return demos.map((f) => f.replace(/\.demo\.tsx$/, "")).filter((slug) => copy.has(`components/demos/${slug}.demo.tsx`));
}

fs.rmSync(OUT, { recursive: true, force: true });
const loaders = (["radix", "aria"] as const).map((base) => {
  const slugs = build(base);
  console.log(`[bases-gen] ${base}: 데모 ${slugs.length}개`);
  return `  ${base}: {\n${slugs.map((s) => `    "${s}": () => import("@/bases-gen/${base}/components/demos/${s}.demo"),`).join("\n")}\n  },`;
});
fs.writeFileSync(
  path.join(OUT, "loaders.ts"),
  `// scripts/registry/gen-base-demos.ts 가 만든다. 고치지 않는다.\nimport type { ComponentDemoModule } from "@/lib/showcase/types"\n\nexport const BASE_DEMO_LOADERS: Record<"radix" | "aria", Record<string, () => Promise<ComponentDemoModule>>> = {\n${loaders.join("\n")}\n}\n`,
);
