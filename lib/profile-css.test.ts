import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { buttonVariants } from "@/components/ui/button";
import { generateProfileCode } from "@/lib/profile-css";
import { REGISTRY_BASES, REGISTRY_BASE_META } from "@/lib/registry-bases";
import { BRAND_PROFILES, getBrandProfile } from "@/profiles";

describe("generateProfileCode", () => {
  it("includes the theme CSS variable block, the html tag and a profile comment", () => {
    const profile = getBrandProfile("admin")!;
    const code = generateProfileCode(profile);

    expect(code).toContain(`/* 프로필: ${profile.label}`);
    expect(code).toContain('[data-theme="slate"]');
    expect(code).toContain('[data-theme="slate"].dark');
    expect(code).toContain(
      '<html data-theme="slate" data-font="geist" data-corner="sharp" data-type-contrast="flat" data-density="compact" data-personality="compact" data-personality-surface="border" data-personality-motion="none" style="--radius: 2px">',
    );
  });

  it("marks the <html> tag with class=\"dark\" when the profile defaults to dark mode", () => {
    const profile = getBrandProfile("data")!;
    const code = generateProfileCode(profile);

    expect(code).toContain(
      '<html data-theme="violet" data-font="space-grotesk" data-corner="soft" data-type-contrast="flat" data-density="compact" data-personality="compact" data-personality-surface="border" data-personality-motion="none" style="--radius: 6px" class="dark">',
    );
  });

  it("includes the density token layer so consumers can paste it as-is (#65)", () => {
    const profile = getBrandProfile("service")!;
    const code = generateProfileCode(profile);

    expect(code).toContain("[data-density] {");
    expect(code).toContain('[data-density="compact"] {');
    expect(code).toContain("--control-h");
    expect(code).toContain("--cell-py");
    expect(code).toContain("--stack-gap");
  });

  it("includes the personality token layer so consumers can paste it as-is (#90)", () => {
    const profile = getBrandProfile("service")!;
    const code = generateProfileCode(profile);

    expect(code).toContain("[data-personality] {");
    expect(code).toContain('[data-personality="compact"] {');
    expect(code).toContain('[data-personality-surface="shadow"]');
    expect(code).toContain('[data-personality-motion="none"]');
    expect(code).toContain("--personality-scale");
  });

  it("includes the three-step density layer wired to buttons (#43)", () => {
    const profile = getBrandProfile("service")!;
    const code = generateProfileCode(profile);

    expect(code).toContain('[data-density="compact"] {');
    expect(code).toContain('[data-density="spacious"] {');
    expect(code).toContain('.group\\/button.h-8');
    expect(code).toContain("--control-px");
    expect(code).toContain("--control-fs");
  });

  // 밀도·표면 축은 buttonVariants 의 클래스를 선택자로 쓴다. 상류가 크기 클래스를 바꾸면
  // 축이 소리 없이 꺼지므로 대응을 여기서 잠근다.
  it("button size/variant classes still match the axis selectors", () => {
    const sizes = {
      default: "h-8",
      lg: "h-9",
      sm: "h-7",
      xs: "h-6",
      icon: "size-8",
      "icon-xs": "size-6",
      "icon-sm": "size-7",
      "icon-lg": "size-9",
    } as const;
    for (const [size, cls] of Object.entries(sizes)) {
      const classes = buttonVariants({ size: size as keyof typeof sizes }).split(" ");
      expect(classes).toContain("group/button");
      expect(classes, size).toContain(cls);
    }
    const variants = { default: "bg-primary", secondary: "bg-secondary", destructive: "bg-destructive/10" } as const;
    for (const [variant, cls] of Object.entries(variants)) {
      expect(buttonVariants({ variant: variant as keyof typeof variants }).split(" "), variant).toContain(cls);
    }
  });

  it("includes the corner layer and overrides control radius only when it differs (#43)", () => {
    const pill = generateProfileCode(getBrandProfile("service")!);
    expect(pill).toContain('[data-corner="pill"] {');
    expect(pill).toContain("--radius: 12px;");
    expect(pill).toContain("--radius-control: 9999px;");
    expect(pill).toContain("border-radius: var(--radius-control);");

    // control === surface 인 계열은 --radius 배관만으로 충분하므로 오버라이드하지 않는다.
    const sharp = generateProfileCode(getBrandProfile("admin")!);
    expect(sharp).toContain('[data-corner="sharp"] {');
    expect(sharp).not.toContain("--radius-control");
  });

  it("includes the type contrast layer scoped to headings only (#43)", () => {
    const code = generateProfileCode(getBrandProfile("admin")!);

    expect(code).toContain('[data-type-contrast="flat"] {');
    expect(code).toContain("--heading-scale: 0.85;");
    expect(code).toContain("--heading-weight: 600;");
    expect(code).toContain("[data-type-contrast] :is(h1, h2, h3) {");
    // 본문 배율이 없어야 이 축이 균등 배율과 구분된다.
    expect(code).not.toContain("--body-scale");
  });

  it("produces non-empty output for every registered profile", () => {
    for (const profile of BRAND_PROFILES) {
      expect(generateProfileCode(profile).length).toBeGreaterThan(0);
    }
  });
  // 미러 드리프트 방지(#47 H3) — app/globals.css 의 [data-corner]·[data-density]·
  // [data-type-contrast]·[data-personality-surface] 블록에 있는 선택자/토큰이
  // generateProfileCode 방출 문자열에서도 빠짐없이 나오는지 확인한다. 완벽한
  // CSS 파싱은 하지 않고, "globals.css 에 있는데 방출에 없으면 실패"하는 수준의
  // 얕은 집합 비교다. 두 파일 중 하나만 고치고 다른 쪽을 잊으면 여기서 잡힌다.
  describe("app/globals.css 미러 드리프트 가드", () => {
    const globalsCss = readFileSync(join(process.cwd(), "app/globals.css"), "utf-8");

    // corner.control !== corner.surface(pill)인 프로필을 하나 포함해야
    // --radius-control·select-trigger·toggle 분기까지 커버된다.
    const emitted = BRAND_PROFILES.map((profile) => generateProfileCode(profile)).join("\n");

    it("globals.css 의 data-slot 선택자가 모두 방출 문자열에도 존재한다", () => {
      const slots = [...new Set([...globalsCss.matchAll(/data-slot="([\w-]+)"/g)].map((m) => m[1]))];
      expect(slots.length).toBeGreaterThan(0);
      for (const slot of slots) {
        expect(emitted).toContain(`data-slot="${slot}"`);
      }
    });

    it("globals.css 의 --radius-*/--spacing-stack/--text-xs,sm 변수가 모두 방출 문자열에도 존재한다", () => {
      const vars = [
        "--radius-sm",
        "--radius-md",
        "--radius-lg",
        "--radius-xl",
        "--radius-2xl",
        "--radius-3xl",
        "--radius-4xl",
        "--spacing-stack",
        "--text-xs",
        "--text-sm",
      ];
      for (const name of vars) {
        expect(globalsCss).toContain(`${name}:`);
        expect(emitted).toContain(`${name}:`);
      }
    });

    it("globals.css 의 data-icon/아이콘 버튼 패딩·크기 보정 선택자가 모두 방출 문자열에도 존재한다", () => {
      const tokens = [
        'data-icon="inline-start"',
        'data-icon="inline-end"',
        '.group\\/button.size-6',
      ];
      for (const token of tokens) {
        expect(globalsCss).toContain(token);
        expect(emitted).toContain(token);
      }
    });

    it("3개 베이스(base/radix/aria)의 button.tsx 가 밀도·표면 축 선택자 클래스를 모두 제공한다", () => {
      const requiredClasses = [
        "group/button",
        "h-8",
        "h-9",
        "h-7",
        "h-6",
        "size-8",
        "size-6",
        "size-7",
        "size-9",
        "bg-primary",
        "bg-secondary",
        "bg-destructive/10",
      ];
      for (const base of REGISTRY_BASES) {
        const meta = REGISTRY_BASE_META[base];
        const btnPath =
          base === "base"
            ? join(process.cwd(), "components/ui/button.tsx")
            : join(process.cwd(), meta.overrideDir!, "components/ui/button.tsx");
        const src = readFileSync(btnPath, "utf-8");
        for (const cls of requiredClasses) {
          expect(src, `[${base}] button.tsx 에 ${cls} 클래스가 없다`).toContain(cls);
        }
      }
    });

    it("lib/profile-css.ts 의 pill 캘린더 규칙이 날짜 셀(:not([data-day]))을 제외한다", () => {
      const pill = generateProfileCode(getBrandProfile("service")!);
      expect(pill).toContain(":not([data-day])");
      expect(pill).toContain(":is(.rdp-button_previous, .rdp-button_next)");
      expect(pill).not.toContain('[data-slot="calendar"] button');
    });
  });
});
