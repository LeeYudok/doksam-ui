import { notFound } from "next/navigation"

import { ComponentDetail } from "@/components/showcase/component-detail"
import { TodoNotice } from "@/components/showcase/todo-notice"
import { BASE_DEMO_LOADERS } from "@/bases-gen/loaders"
import { DEMO_LOADERS } from "@/lib/showcase/demo-loaders"
import { COMPONENT_REGISTRY, getComponentEntry } from "@/lib/showcase/registry"
import { isInRegistry } from "@/lib/showcase/registry-membership"
import { getPatternsUsingComponent } from "@/lib/patterns/registry"

interface ComponentPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return COMPONENT_REGISTRY.map((entry) => ({ slug: entry.slug }))
}

export default async function ComponentPage({ params }: Readonly<ComponentPageProps>) {
  const { slug } = await params
  const entry = getComponentEntry(slug)

  if (!entry) {
    notFound()
  }

  const loadDemo = DEMO_LOADERS[slug]

  if (entry.status !== "done" || !loadDemo) {
    return <TodoNotice title={entry.title} description={entry.description} slug={entry.slug} />
  }

  const { demo, code, dos, donts, examples } = await loadDemo()

  const [radix, aria] = await Promise.all([BASE_DEMO_LOADERS.radix[slug]?.(), BASE_DEMO_LOADERS.aria[slug]?.()])
  // 모듈 객체를 그대로 넘기지 않고 필요한 값만 고른다(클라이언트 경계)
  const pick = (m: typeof radix) =>
    m && { demo: m.demo, code: m.code, dos: m.dos, donts: m.donts, examples: m.examples }

  return (
    <ComponentDetail
      entry={entry}
      demo={demo}
      code={code}
      dos={dos}
      donts={donts}
      examples={examples}
      baseDemos={{ radix: pick(radix), aria: pick(aria) }}
      inRegistry={isInRegistry(slug)}
      usedByPatterns={getPatternsUsingComponent(slug).map((pattern) => ({
        slug: pattern.slug,
        title: pattern.title,
      }))}
    />
  )
}
