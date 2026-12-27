import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RiskGradeBadge } from "@/components/risk-grade-badge"
import type { RiskLevel } from "@/lib/risk-tokens"
import { cn } from "@/lib/utils"

export type AlternativeRank = number | null

export interface RankedAlternative {
  id: string
  rank: AlternativeRank
  tied?: boolean
  label: string
  evidenceSummary: string
  condition: string
  riskLevel?: RiskLevel
  riskLabel?: string
  disabled?: boolean
  disabledReason?: string
}

export interface AdoptionRecord {
  id: string
  alternativeId: string
  alternativeLabel: string
  adoptedAt: string
  note?: string
}

export interface RankedAlternativesLabels {
  noRank: string
  rank: string
  rankTied: string
  adopted: string
  adopt: string
  readopt: string
  historyTitle: string
  historyDescription: string
}

export const RANKED_ALTERNATIVES_DEFAULT_LABELS: RankedAlternativesLabels = {
  noRank: "순위 없음",
  rank: "{rank}순위",
  rankTied: "{rank}순위 · 동점",
  adopted: "채택됨",
  adopt: "채택",
  readopt: "재채택",
  historyTitle: "채택 이력",
  historyDescription: "채택을 새로 해도 이전 기록은 지워지지 않습니다.",
}

export interface RankedAlternativesListProps
  extends Omit<React.ComponentProps<"div">, "children" | "title"> {
  title: React.ReactNode
  description?: React.ReactNode
  alternatives: RankedAlternative[]
  adoptedId?: string
  history?: AdoptionRecord[]
  labels?: Partial<RankedAlternativesLabels>
  onAdopt?: (id: string, alternative: RankedAlternative) => void
}

function rankBadgeLabel(alternative: RankedAlternative, labels: RankedAlternativesLabels): string {
  if (alternative.rank === null) return labels.noRank
  const template = alternative.tied ? labels.rankTied : labels.rank
  return template.replace("{rank}", String(alternative.rank))
}

function RankedAlternativesList({
  title,
  description,
  alternatives,
  adoptedId,
  history,
  labels: labelOverrides,
  onAdopt,
  className,
  ...props
}: Readonly<RankedAlternativesListProps>) {
  const headingId = React.useId()
  const labels = React.useMemo(
    () => ({ ...RANKED_ALTERNATIVES_DEFAULT_LABELS, ...labelOverrides }),
    [labelOverrides],
  )

  return (
    <div data-slot="ranked-alternatives-list" className={cn("flex flex-col gap-4", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle id={headingId}>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeader>
        <CardContent>
          <ol aria-labelledby={headingId} className="flex flex-col gap-3">
            {alternatives.map((alternative) => {
              const isAdopted = adoptedId === alternative.id
              return (
                <li
                  key={alternative.id}
                  className={cn(
                    "rounded-lg border border-border p-3",
                    isAdopted && "border-primary bg-primary/5 ring-1 ring-primary/30",
                    alternative.disabled && "opacity-60",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Badge variant={alternative.rank === null ? "outline" : "secondary"}>
                        {rankBadgeLabel(alternative, labels)}
                      </Badge>
                      <span className="text-sm font-medium">{alternative.label}</span>
                      {alternative.riskLevel && alternative.riskLabel ? (
                        <RiskGradeBadge level={alternative.riskLevel} label={alternative.riskLabel} />
                      ) : null}
                      {isAdopted ? <Badge variant="default">{labels.adopted}</Badge> : null}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={isAdopted ? "secondary" : "outline"}
                      isDisabled={alternative.disabled}
                      onPress={() => onAdopt?.(alternative.id, alternative)}
                    >
                      {isAdopted ? labels.readopt : labels.adopt}
                    </Button>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{alternative.evidenceSummary}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{alternative.condition}</p>
                  {alternative.disabled && alternative.disabledReason ? (
                    <p className="mt-2 text-xs text-destructive">{alternative.disabledReason}</p>
                  ) : null}
                </li>
              )
            })}
          </ol>
        </CardContent>
      </Card>

      {history && history.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{labels.historyTitle}</CardTitle>
            <CardDescription>{labels.historyDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-2">
              {history.map((record) => (
                <li key={record.id} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span className="min-w-0">
                    <span className="font-medium">{record.alternativeLabel}</span>
                    {record.note ? <span className="text-muted-foreground"> — {record.note}</span> : null}
                  </span>
                  <span className="shrink-0 tabular-nums text-xs text-muted-foreground">{record.adoptedAt}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

export { RankedAlternativesList }
