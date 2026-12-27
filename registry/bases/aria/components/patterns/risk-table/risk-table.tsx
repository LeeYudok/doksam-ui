"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { riskTintBackground, type RiskLevel } from "@/lib/risk-tokens"
import { cn } from "@/lib/utils"

export type RiskTableCellKind = "text" | "wrap" | "money" | "actions"

export interface RiskTableSeverity {
  level: RiskLevel
  label: string
}

export interface RiskTableColumn<Row> {
  key: string
  header: React.ReactNode
  kind?: RiskTableCellKind
  cell: (row: Row) => React.ReactNode
  className?: string
}

export interface RiskTableProps<Row> extends Omit<React.ComponentProps<"table">, "children"> {
  columns: ReadonlyArray<RiskTableColumn<Row>>
  rows: readonly Row[]
  getRowKey: (row: Row) => string
  getRowSeverity?: (row: Row) => RiskTableSeverity | undefined
  caption?: React.ReactNode
  captionHidden?: boolean
  emptyLabel?: React.ReactNode
}

const CELL_KIND_CLASS: Record<RiskTableCellKind, string> = {
  text: "whitespace-nowrap",
  wrap: "whitespace-normal",
  money: "whitespace-nowrap text-right font-mono tabular-nums",
  actions: "whitespace-nowrap text-right",
}

const HEAD_KIND_CLASS: Record<RiskTableCellKind, string> = {
  text: "",
  wrap: "",
  money: "text-right",
  actions: "text-right",
}

function RiskTable<Row>({
  className,
  columns,
  rows,
  getRowKey,
  getRowSeverity,
  caption,
  captionHidden = false,
  emptyLabel,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: Readonly<RiskTableProps<Row>>) {
  const resolvedAriaLabel = ariaLabel ?? (typeof caption === "string" ? caption : "위험도 테이블")

  const tableElement = (
    <Table
      className={cn(className)}
      aria-label={ariaLabelledBy ? undefined : resolvedAriaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      <TableHeader>
        {columns.map((column, index) => {
          const kind = column.kind ?? "text"
          return (
            <TableHead key={column.key} isRowHeader={index === 0} className={cn(HEAD_KIND_CLASS[kind], column.className)}>
              {column.header}
            </TableHead>
          )
        })}
      </TableHeader>
      <TableBody
        renderEmptyState={
          emptyLabel
            ? () => <div className="py-8 text-center text-muted-foreground">{emptyLabel}</div>
            : undefined
        }
      >
        {rows.map((row) => {
          const rowKey = getRowKey(row)
          const severity = getRowSeverity?.(row)
          const tint = severity ? riskTintBackground(severity.level) : null

          return (
            <TableRow
              key={rowKey}
              id={rowKey}
              data-risk-level={severity?.level}
              style={
                tint
                  ? { backgroundImage: `linear-gradient(to right, ${tint}, ${tint})` }
                  : undefined
              }
            >
              {columns.map((column, index) => {
                const kind = column.kind ?? "text"
                return (
                  <TableCell
                    key={column.key}
                    className={cn(CELL_KIND_CLASS[kind], column.className)}
                    style={
                      index === 0 && severity
                        ? { boxShadow: `inset 3px 0 0 0 var(--risk-${severity.level})` }
                        : undefined
                    }
                  >
                    {index === 0 && severity ? (
                      <span className="sr-only">{severity.label}</span>
                    ) : null}
                    {column.cell(row)}
                  </TableCell>
                )
              })}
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

function RiskTableRowAction({
  className,
  ...props
}: Readonly<Omit<React.ComponentProps<typeof Button>, "variant" | "size">>) {
  return <Button type="button" variant="outline" size="sm" className={cn(className)} {...props} />
}

function RiskTableActions({ className, ...props }: Readonly<React.ComponentProps<"div">>) {
  return <div className={cn("flex items-center justify-end gap-1.5", className)} {...props} />
}

export { RiskTable, RiskTableActions, RiskTableRowAction }
