"use client"

import type { ReactNode } from "react"
import Link from "next/link"

import { useI18n } from "@/components/i18n-provider"

import { CodeBlock } from "@/components/showcase/code-block"
import { DoDontList } from "@/components/showcase/do-dont-list"
import { PreviewFrame } from "@/components/showcase/preview-frame"
import { UseBar } from "@/components/showcase/use-bar"
import { useRegistryBase } from "@/components/showcase/use-registry-base"
import { Badge } from "@/components/ui/badge"
import { DEFAULT_REGISTRY_BASE, REGISTRY_BASE_META, isItemSupportedInBase, type RegistryBase } from "@/lib/registry-bases"
import type { ComponentDemoModule, ComponentEntry, DemoExample } from "@/lib/showcase/types"

interface ComponentDetailProps {
  entry: ComponentEntry
  demo: ReactNode
  code: string
  dos: string[]
  donts: string[]
  /** registry.json 편입 여부 — UseBar 설치 버튼 vs 배지 분기. */
  inRegistry: boolean
  /** 있으면 이름 붙은 예제 그리드로 렌더, 없으면 단일 demo 폴백. */
  examples?: DemoExample[]
  /** 이 컴포넌트를 구성 요소로 쓰는 패턴들 — /patterns/<slug> 로 올라가는 역참조 링크. */
  usedByPatterns?: { slug: string; title: string }[]
  /** 베이스별 데모. 없는 베이스는 기본 데모를 같이 쓴다(베이스 프리미티브를 쓰지 않는 컴포넌트). */
  baseDemos?: Partial<Record<RegistryBase, ComponentDemoModule>>
}

/** /components/<slug> 상세 페이지 본문 — 제목·설명 / 가져다쓰기 바 / 데모 / 코드 / do·don't. */
export function ComponentDetail({
  entry,
  inRegistry,
  usedByPatterns = [],
  baseDemos = {},
  ...base
}: Readonly<ComponentDetailProps>) {
  const { t } = useI18n()
  const [storedBase] = useRegistryBase()
  // 레지스트리에 없는 항목은 베이스 탭이 없으니 늘 기본 데모를 보여 준다
  const selectedBase = inRegistry ? storedBase : DEFAULT_REGISTRY_BASE
  const supported = !inRegistry || isItemSupportedInBase(entry.slug, selectedBase)
  const { demo, code, dos, donts, examples } = baseDemos[selectedBase] ?? base
  const baseLabel = REGISTRY_BASE_META[selectedBase].label
  const description = t(`component.${entry.slug}.description`, entry.description)

  const hasExamples = examples !== undefined && examples.length > 0

  const renderDemo = () => {
    if (!supported) {
      return (
        <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
          {t("chrome.detail.baseUnsupported", "{base} 미지원", { base: baseLabel })}
        </p>
      )
    }
    // key 로 다시 그려 앞 베이스의 열림·입력 상태가 남지 않게 한다
    if (!hasExamples) {
      return <PreviewFrame key={selectedBase} code={code}>{demo}</PreviewFrame>
    }
    return (
      <div key={selectedBase} className="flex flex-col gap-6">
        {examples.map((example) => (
          <div key={example.name} className="flex flex-col gap-2">
            <h3 className="text-xs font-medium text-muted-foreground">{example.name}</h3>
            <PreviewFrame code={example.code}>{example.demo}</PreviewFrame>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <section className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{entry.title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </section>

      <UseBar
        slug={entry.slug}
        title={entry.title}
        description={description}
        code={code}
        dos={dos}
        donts={donts}
        inRegistry={inRegistry}
      />

      {usedByPatterns.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">
            {t("chrome.detail.usedByPatterns", "이 컴포넌트를 쓰는 패턴")}
          </span>
          {usedByPatterns.map((pattern) => (
            <Link
              key={pattern.slug}
              href={`/patterns/${pattern.slug}`}
              className="rounded-md border border-border px-2 py-0.5 text-xs text-foreground hover:bg-accent"
            >
              {pattern.title}
            </Link>
          ))}
        </div>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          {t("chrome.detail.demo", "데모")}
          {inRegistry ? <Badge variant="outline">{baseLabel}</Badge> : null}
        </h2>
        {renderDemo()}
      </section>

      {!supported || hasExamples ? null : (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">{t("chrome.detail.code", "코드")}</h2>
          <CodeBlock code={code} />
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">{t("chrome.detail.rules", "사용 규칙")}</h2>
        <DoDontList dos={dos} donts={donts} />
      </section>
    </div>
  )
}
