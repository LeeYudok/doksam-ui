"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

export type EvidenceStatus = "verified" | "pending" | "unavailable"

export interface EvidenceItem {
  id: string
  label: string
  source: string
  status: EvidenceStatus
  statusLabel: string
  observedAt?: string
  description?: string
}

export interface DecisionOption {
  id: string
  label: string
  summary: string
  meta?: string
  constraint?: string
  recommended?: boolean
  evidenceIds: string[]
  disabled?: boolean
}

export interface EvidenceDecisionPanelProps
  extends Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  title: string
  description?: string
  evidence: EvidenceItem[]
  decisions: DecisionOption[]
  evidenceTitle: string
  decisionTitle: string
  selectedId?: string
  defaultSelectedId?: string
  onSelectedIdChange?: (id: string, decision: DecisionOption) => void
}

const STATUS_VARIANT: Record<EvidenceStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  verified: "secondary",
  pending: "outline",
  unavailable: "destructive",
}

function initialDecisionId(decisions: DecisionOption[], defaultSelectedId?: string): string | undefined {
  const requested = decisions.find((decision) => decision.id === defaultSelectedId && !decision.disabled)
  if (requested) return requested.id
  const recommended = decisions.find((decision) => decision.recommended && !decision.disabled)
  return recommended?.id ?? decisions.find((decision) => !decision.disabled)?.id
}

function EvidenceDecisionPanel({
  title,
  description,
  evidence,
  decisions,
  evidenceTitle,
  decisionTitle,
  selectedId,
  defaultSelectedId,
  onSelectedIdChange,
  className,
  ...props
}: Readonly<EvidenceDecisionPanelProps>) {
  const [uncontrolledSelectedId, setUncontrolledSelectedId] = React.useState<string | undefined>(() =>
    initialDecisionId(decisions, defaultSelectedId),
  )
  const activeId = selectedId ?? uncontrolledSelectedId
  const evidenceById = React.useMemo(() => new Map(evidence.map((item) => [item.id, item])), [evidence])
  const evidenceHeadingId = React.useId()
  const decisionHeadingId = React.useId()

  function selectDecision(id: string) {
    const decision = decisions.find((candidate) => candidate.id === id)
    if (!decision || decision.disabled) return
    if (selectedId === undefined) setUncontrolledSelectedId(id)
    onSelectedIdChange?.(id, decision)
  }

  return (
    <section
      data-slot="evidence-decision-panel"
      className={cn("grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]", className)}
      {...props}
    >
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeader>
        <CardContent>
          <section aria-labelledby={evidenceHeadingId} className="flex flex-col gap-3">
            <h3 id={evidenceHeadingId} className="text-sm font-medium">
              {evidenceTitle}
            </h3>
            <ol className="flex flex-col gap-2">
              {evidence.map((item) => (
                <li key={item.id} id={`evidence-${item.id}`} className="rounded-lg border border-border p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.source}</p>
                    </div>
                    <Badge variant={STATUS_VARIANT[item.status]}>{item.statusLabel}</Badge>
                  </div>
                  {item.description ? <p className="mt-2 text-sm text-muted-foreground">{item.description}</p> : null}
                  {item.observedAt ? <p className="mt-2 text-xs tabular-nums text-muted-foreground">{item.observedAt}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle id={decisionHeadingId}>{decisionTitle}</CardTitle>
          <CardDescription>선택은 상위 업무 흐름에 전달되며, 이 컴포넌트가 승인·실행하지 않습니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={activeId ?? null}
            onChange={selectDecision}
            aria-labelledby={decisionHeadingId}
            className="gap-3"
          >
            {decisions.map((decision) => {
              const references = decision.evidenceIds
                .map((id) => evidenceById.get(id))
                .filter((item): item is EvidenceItem => item !== undefined)
              return (
                <RadioGroupItem
                  key={decision.id}
                  value={decision.id}
                  isDisabled={decision.disabled}
                  className={cn(
                    "aspect-auto! h-auto! w-full! shrink flex-row items-start gap-3 rounded-lg border border-border p-3 after:hidden transition-[border-color,box-shadow,background-color] duration-200 motion-reduce:transition-none",
                    activeId === decision.id && "border-primary bg-primary/5 ring-1 ring-primary/30",
                    decision.disabled && "cursor-not-allowed opacity-60",
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-1 text-left">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{decision.label}</span>
                      {decision.recommended ? <Badge variant="secondary">권장 검토</Badge> : null}
                    </span>
                    <span className="text-sm text-muted-foreground">{decision.summary}</span>
                    {decision.meta ? <span className="text-xs text-muted-foreground">{decision.meta}</span> : null}
                    {decision.constraint ? <span className="text-xs text-destructive">{decision.constraint}</span> : null}
                    {references.length > 0 ? (
                      <span className="flex flex-wrap gap-x-2 gap-y-1 pt-1 text-xs text-muted-foreground">
                        {references.map((item) => (
                          <a key={item.id} href={`#evidence-${item.id}`} className="underline underline-offset-4 hover:text-foreground">
                            {item.label}
                          </a>
                        ))}
                      </span>
                    ) : null}
                  </span>
                </RadioGroupItem>
              )
            })}
          </RadioGroup>
        </CardContent>
      </Card>
    </section>
  )
}

export { EvidenceDecisionPanel }
