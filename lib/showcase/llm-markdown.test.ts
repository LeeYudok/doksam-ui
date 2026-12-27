import { describe, expect, it } from "vitest"

import { buildLlmMarkdown, shadcnAddCommand } from "@/lib/showcase/llm-markdown"

const base = {
  title: "Button",
  slug: "button",
  description: "클릭 가능한 기본 액션 트리거.",
  code: "<Button>저장</Button>",
  dos: ["주요 액션 하나만 default"],
  donts: ["default 여러 개 나열 금지"],
}

describe("shadcnAddCommand", () => {
  it("slug로 기본(base) 설치 커맨드를 만든다", () => {
    expect(shadcnAddCommand("badge-extended")).toBe(
      "npx shadcn@latest add https://ui.doksam.com/r/badge-extended.json",
    )
  })

  it("radix 와 aria 베이스별 설치 커맨드를 만든다", () => {
    expect(shadcnAddCommand("kebab-menu", "radix")).toBe(
      "npx shadcn@latest add https://ui.doksam.com/r/radix/kebab-menu.json",
    )
    expect(shadcnAddCommand("kebab-menu", "aria")).toBe(
      "npx shadcn@latest add https://ui.doksam.com/r/aria/kebab-menu.json",
    )
  })
})

describe("buildLlmMarkdown", () => {
  it("레지스트리에 있으면 설치 커맨드 줄을 포함한다", () => {
    const md = buildLlmMarkdown({ ...base, inRegistry: true })
    expect(md).toContain("# Button (button)")
    expect(md).toContain("클릭 가능한 기본 액션 트리거.")
    expect(md).toContain("npx shadcn@latest add https://ui.doksam.com/r/button.json")
    expect(md).toContain("<Button>저장</Button>")
    expect(md).toContain("Do: 주요 액션 하나만 default")
    expect(md).toContain("Don't: default 여러 개 나열 금지")
  })

  it("radix 베이스 마크다운은 radix init 과 radix URL 을 포함한다", () => {
    const md = buildLlmMarkdown({ ...base, inRegistry: true, base: "radix" })
    expect(md).toContain("npx shadcn@latest init -b radix -p nova")
    expect(md).toContain("npx shadcn@latest add https://ui.doksam.com/r/radix/button.json")
  })

  it("aria 에서 미지원인 항목은 설치 커맨드 대신 미지원 안내를 낸다", () => {
    const md = buildLlmMarkdown({ ...base, slug: "menubar", title: "Menubar", inRegistry: true, base: "aria" })
    expect(md).not.toContain("npx shadcn@latest add")
    expect(md).toContain("React Aria(aria-nova) 미지원 항목: menubar")
  })

  it("레지스트리에 없으면 수동 복사 안내로 대체한다", () => {
    const md = buildLlmMarkdown({ ...base, inRegistry: false })
    expect(md).not.toContain("npx shadcn")
    expect(md).toContain("components/button.tsx 를 수동 복사")
  })
})
