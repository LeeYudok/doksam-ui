import { createHash, type BinaryLike } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { REGISTRY_BASES, REGISTRY_BASE_META } from "@/lib/registry-bases";

/**
 * shadcn 상류 차이 매니페스트 검증 (#48, 대조 방식 정정 #62, 멀티 베이스 확장).
 *
 * 3개 베이스(base / radix / aria)의 각 upstream.manifest.json 이 실제 파일 상태를
 * 반영하는지 검증한다. 상류와의 실제 대조는 `pnpm check:shadcn` 수동 게이트가 맡는다.
 */
const REPO_ROOT = path.resolve(__dirname, "..");

const sha = (s: BinaryLike) =>
  createHash("sha256")
    .update(typeof s === "string" ? s.replaceAll("\r\n", "\n") : s)
    .digest("hex")
    .slice(0, 16);
const RESIDUAL_KINDS = ["identical", "absent", "cnAlias", "importOrder", "importLayout", "formatting", "differs"];

interface Manifest {
  style: string;
  checkedAt: string | null;
  components: Record<
    string,
    {
      installed: string | null;
      localHash: string;
      customized?: boolean;
      residual?: string;
      groups?: string[];
      note: string;
    }
  >;
  houseStyle: Record<string, { what: string; why: string; examples: string[] }>;
  installDiff?: { measuredAt: string; how: string; meaning?: string; files: Record<string, string> };
}

for (const base of REGISTRY_BASES) {
  const meta = REGISTRY_BASE_META[base];
  const uiDir =
    base === "base"
      ? path.join(REPO_ROOT, "components", "ui")
      : path.join(REPO_ROOT, meta.overrideDir!, "components", "ui");
  const manifestPath =
    base === "base"
      ? path.join(uiDir, "upstream.manifest.json")
      : path.join(REPO_ROOT, meta.overrideDir!, "upstream.manifest.json");

  describe(`shadcn 상류 매니페스트 [${base} / ${meta.style}]`, () => {
    it("매니페스트 파일과 UI 디렉터리가 존재한다", () => {
      expect(existsSync(uiDir), `${uiDir} 없음`).toBe(true);
      expect(existsSync(manifestPath), `${manifestPath} 없음`).toBe(true);
    });

    if (!existsSync(uiDir) || !existsSync(manifestPath)) return;

    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as Manifest;
    const componentFiles = readdirSync(uiDir)
      .filter((f) => f.endsWith(".tsx") || f.endsWith(".ts"))
      .sort();

    it("UI 디렉터리의 모든 파일이 기록돼 있다", () => {
      for (const file of componentFiles) {
        expect(
          manifest.components[file],
          `${file} 이 매니페스트에 없다 — node scripts/shadcn-upstream.mjs --base ${base} --update 를 돌려라`,
        ).toBeDefined();
      }
    });

    it("매니페스트에 실재하지 않는 파일이 남아 있지 않다", () => {
      const present = new Set(componentFiles);
      for (const file of Object.keys(manifest.components)) {
        expect(present.has(file), `${file} 은 삭제됐는데 매니페스트에 남아 있다`).toBe(true);
      }
    });

    it("기준 스타일이 레지스트리 베이스 메타데이터와 일치한다", () => {
      expect(manifest.style).toBe(meta.style);
      if (base === "base") {
        const components = JSON.parse(readFileSync(path.join(REPO_ROOT, "components.json"), "utf8")) as {
          style: string;
        };
        expect(manifest.style).toBe(components.style);
      }
    });

    it("실제 설치본과의 차이가 측정돼 기록돼 있다", () => {
      expect(manifest.installDiff?.measuredAt, "installDiff.measuredAt 이 없다").toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(manifest.installDiff?.how?.length ?? 0).toBeGreaterThan(0);
      expect(manifest.installDiff?.files, "installDiff.files 가 없다").toBeDefined();
      for (const [file, why] of Object.entries(manifest.installDiff?.files ?? {})) {
        expect(manifest.components[file], `installDiff 의 ${file} 이 실재하지 않는다`).toBeDefined();
        expect(why.length, `${file} 의 사유가 비었다`).toBeGreaterThan(0);
      }
    });

    it("installDiff.files 의 집합이 customized 집합과 같다", () => {
      const customized = Object.entries(manifest.components)
        .filter(([, entry]) => entry.customized)
        .map(([file]) => file)
        .sort();
      expect(Object.keys(manifest.installDiff?.files ?? {}).sort()).toEqual(customized);
    });

    it("측정이 현재 파일 상태를 반영한다 (localHash 일치)", () => {
      for (const file of componentFiles) {
        const entry = manifest.components[file];
        if (!entry) continue;
        expect(
          sha(readFileSync(path.join(uiDir, file), "utf8")),
          `${file} 이 기록된 localHash 와 다르다 — node scripts/shadcn-upstream.mjs --base ${base} --update 를 돌려라`,
        ).toBe(entry.localHash);
      }
    });

    it("측정일과 점검일이 같은 실행에서 나왔다", () => {
      expect(manifest.installDiff?.measuredAt).toBe(manifest.checkedAt);
    });

    it("residual 이 알려진 분류값이다", () => {
      for (const [file, entry] of Object.entries(manifest.components)) {
        expect(RESIDUAL_KINDS, `${file} 의 residual "${entry.residual}" 이 알려진 분류가 아니다`).toContain(
          entry.residual,
        );
        expect(entry.residual === "differs", `${file} 의 residual 과 customized 가 어긋난다`).toBe(
          Boolean(entry.customized),
        );
      }
    });

    it("점검일이 기록돼 있다", () => {
      expect(manifest.style.length).toBeGreaterThan(0);
      expect(manifest.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("체계적 차이마다 무엇을·왜 가 적혀 있다", () => {
      const groups = Object.entries(manifest.houseStyle);
      expect(groups.length).toBeGreaterThan(0);
      for (const [name, group] of groups) {
        expect(group.what?.length, `${name}.what 이 비었다`).toBeGreaterThan(0);
        expect(group.why?.length, `${name}.why 가 비었다`).toBeGreaterThan(0);
        expect(group.examples?.length, `${name}.examples 가 비었다`).toBeGreaterThan(0);
        for (const example of group.examples) {
          expect(manifest.components[example], `${name}.examples 의 ${example} 이 실재하지 않는다`).toBeDefined();
        }
      }
    });

    it("커스터마이즈된 파일마다 분류 또는 사유가 있다", () => {
      for (const [file, entry] of Object.entries(manifest.components)) {
        if (!entry.customized) continue;
        const hasGroups = (entry.groups ?? []).length > 0;
        const hasNote = entry.note.trim().length > 0;
        expect(hasGroups || hasNote, `${file} 에 groups 도 note 도 없다`).toBe(true);
      }
    });

    it("축이 의존하는 성격은 examples 파일에서 실제로 확인된다", () => {
      const read = (file: string) => readFileSync(path.join(uiDir, file), "utf8");
      for (const file of manifest.houseStyle.controlScale.examples) {
        expect(read(file), `${file} 에 축소된 컨트롤 높이(h-8/h-7)가 없다`).toMatch(/\bh-(?:7|8)\b/);
      }
      for (const file of manifest.houseStyle.radiusTokens.examples) {
        expect(read(file), `${file} 이 --radius 파생 토큰을 쓰지 않는다`).toMatch(/rounded-(?:lg|\[min\(var\(--radius)/);
      }
    });

    it("분류에 쓰인 그룹 이름이 houseStyle 에 정의돼 있다", () => {
      const defined = new Set(Object.keys(manifest.houseStyle));
      for (const [file, entry] of Object.entries(manifest.components)) {
        for (const group of entry.groups ?? []) {
          expect(defined.has(group), `${file} 의 그룹 "${group}" 이 houseStyle 에 없다`).toBe(true);
        }
      }
    });
  });
}
