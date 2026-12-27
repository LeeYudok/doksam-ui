"use client"

import * as React from "react"
import { MinusIcon, TrendDownIcon, TrendUpIcon } from "@phosphor-icons/react/dist/ssr"

import { useI18n } from "@/components/i18n-provider"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export type MetricBetterWhen = "higher" | "lower"

export interface MetricComparisonRow {
  key: string
  label: React.ReactNode
  subjectA: number
  subjectB: number
  betterWhen: MetricBetterWhen
  unit?: string
  digits?: number
  formatValue?: (value: number) => string
}

export interface MetricComparisonTableProps extends Omit<React.ComponentProps<"table">, "children"> {
  metrics: readonly MetricComparisonRow[]
  subjectALabel: React.ReactNode
  subjectBLabel: React.ReactNode
  caption?: React.ReactNode
  captionHidden?: boolean
  digits?: number
}

function formatMetricValue(value: number, digits: number, unit: string | undefined, formatValue: MetricComparisonRow["formatValue"]) {
  if (formatValue) return formatValue(value)
  return `${value.toFixed(digits)}${unit ?? ""}`
}

function MetricComparisonTable({
  className,
  metrics,
  subjectALabel,
  subjectBLabel,
  caption,
  captionHidden = false,
  digits = 2,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: Readonly<MetricComparisonTableProps>) {
  const { t } = useI18n()

  const improvedLabel = t("chrome.metricComparisonTable.improved", "개선")
  const worsenedLabel = t("chrome.metricComparisonTable.worsened", "악화")
  const unchangedLabel = t("chrome.metricComparisonTable.unchanged", "변동 없음")
  const metricHeader = t("chrome.metricComparisonTable.metricHeader", "지표")
  const deltaHeader = t("chrome.metricComparisonTable.deltaHeader", "델타")
  const resolvedAriaLabel = ariaLabel ?? (typeof caption === "string" ? caption : "지표 비교표")

  const tableElement = (
    <Table
      className={cn(className)}
      aria-label={ariaLabelledBy ? undefined : resolvedAriaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      <TableHeader>
        <TableHead isRowHeader>{metricHeader}</TableHead>
        <TableHead className="text-right">{subjectALabel}</TableHead>
        <TableHead className="text-right">{subjectBLabel}</TableHead>
        <TableHead className="text-right">{deltaHeader}</TableHead>
      </TableHeader>
      <TableBody>
        {metrics.map((metric) => {
          const rowDigits = metric.digits ?? digits
          const delta = metric.subjectB - metric.subjectA
          const isImproved =
            delta !== 0 && ((metric.betterWhen === "higher" && delta > 0) || (metric.betterWhen === "lower" && delta < 0))
          const isWorsened =
            delta !== 0 && ((metric.betterWhen === "higher" && delta < 0) || (metric.betterWhen === "lower" && delta > 0))

          const directionLabel = isImproved ? improvedLabel : isWorsened ? worsenedLabel : unchangedLabel
          const directionTextClass = isImproved ? "text-success" : isWorsened ? "text-destructive" : "text-muted-foreground"
          const DirectionIcon = isImproved ? TrendUpIcon : isWorsened ? TrendDownIcon : MinusIcon
          const sign = delta > 0 ? "+" : ""
          const deltaText = `${sign}${formatMetricValue(delta, rowDigits, metric.unit, metric.formatValue)}`

          return (
            <TableRow
              key={metric.key}
              id={metric.key}
              data-direction={isImproved ? "improved" : isWorsened ? "worsened" : "unchanged"}
            >
              <TableCell>{metric.label}</TableCell>
              <TableCell className="text-right font-mono tabular-nums">
                {formatMetricValue(metric.subjectA, rowDigits, metric.unit, metric.formatValue)}
              </TableCell>
              <TableCell className="text-right font-mono tabular-nums">
                {formatMetricValue(metric.subjectB, rowDigits, metric.unit, metric.formatValue)}
              </TableCell>
              <TableCell className={cn("text-right font-mono tabular-nums", directionTextClass)}>
                <span className="inline-flex items-center justify-end gap-1">
                  <DirectionIcon className="size-3.5 shrink-0" weight="bold" aria-hidden />
                  <span className="sr-only">{directionLabel}</span>
                  {deltaText}
                </span>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )

  if (!caption) return id ? <div id={id}>{tableElement}</div> : tableElement

  return (
    <figure id={id} className="w-full">
      {tableElement}
      <TableCaption className={cn(captionHidden && "sr-only")}>{caption}</TableCaption>
    </figure>
  )
}

export { MetricComparisonTable }
