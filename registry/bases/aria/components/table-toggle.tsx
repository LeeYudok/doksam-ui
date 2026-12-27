"use client"

import * as React from "react"
import { WarningCircleIcon } from "@phosphor-icons/react/dist/ssr"

import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export interface TableToggleColumn<TData> {
  header: string
  cell: (row: TData) => React.ReactNode
  className?: string
}

interface ToggleOverride {
  enabled: boolean
  pending: boolean
  error: string | null
}

export interface TableToggleProps<TData> {
  data: TData[]
  getRowId: (row: TData) => string
  getEnabled: (row: TData) => boolean
  onToggle: (row: TData, nextEnabled: boolean) => Promise<void>
  columns: TableToggleColumn<TData>[]
  getRowLabel?: (row: TData) => string
  toggleHeader?: string
  className?: string
}

function rowKeyFor(id: string, suffix: string) {
  return `table-toggle-${id}-${suffix}`
}

export function TableToggle<TData>({
  data,
  getRowId,
  getEnabled,
  onToggle,
  columns,
  getRowLabel,
  toggleHeader = "사용",
  className,
}: Readonly<TableToggleProps<TData>>) {
  const [overrides, setOverrides] = React.useState<Record<string, ToggleOverride>>({})

  const [prevData, setPrevData] = React.useState(data)
  if (data !== prevData) {
    setPrevData(data)
    setOverrides((prev) => {
      let changed = false
      const next: Record<string, ToggleOverride> = {}
      for (const [id, state] of Object.entries(prev)) {
        if (state.pending) next[id] = state
        else changed = true
      }
      return changed ? next : prev
    })
  }

  async function handleToggle(row: TData, id: string, currentEnabled: boolean) {
    const nextEnabled = !currentEnabled
    setOverrides((prev) => ({ ...prev, [id]: { enabled: nextEnabled, pending: true, error: null } }))
    try {
      await onToggle(row, nextEnabled)
      setOverrides((prev) => ({ ...prev, [id]: { enabled: nextEnabled, pending: false, error: null } }))
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err)
      setOverrides((prev) => ({
        ...prev,
        [id]: { enabled: currentEnabled, pending: false, error: reason || "요청이 실패했습니다." },
      }))
    }
  }

  return (
    <div className={cn("overflow-auto rounded-md border", className)}>
      <Table aria-label={toggleHeader}>
        <TableHeader>
          {columns.map((column, index) => (
            <TableHead key={column.header} isRowHeader={index === 0} className={column.className}>
              {column.header}
            </TableHead>
          ))}
          <TableHead className="w-24 text-right">{toggleHeader}</TableHead>
        </TableHeader>
        <TableBody
          renderEmptyState={() => (
            <div className="py-8 text-center text-muted-foreground">
              데이터가 없습니다.
            </div>
          )}
        >
          {data.map((row) => {
            const id = getRowId(row)
            const override = overrides[id]
            const enabled = override?.enabled ?? getEnabled(row)
            const pending = override?.pending ?? false
            const error = override?.error ?? null
            const label = getRowLabel?.(row) ?? id
            const errorId = rowKeyFor(id, "error")

            return (
              <TableRow key={id} id={id}>
                {columns.map((column) => (
                  <TableCell key={column.header} className={column.className}>
                    {column.cell(row)}
                  </TableCell>
                ))}
                <TableCell className="text-right">
                  <div className="flex flex-col items-end gap-1">
                    <Switch
                      isSelected={enabled}
                      isDisabled={pending}
                      aria-label={`${label} 사용 여부`}
                      aria-describedby={error ? errorId : undefined}
                      onChange={() => handleToggle(row, id, enabled)}
                    />
                    {error ? (
                      <span
                        id={errorId}
                        className="flex items-center gap-1 text-xs text-destructive"
                        role="alert"
                      >
                        <WarningCircleIcon size={12} weight="fill" />
                        {error}
                      </span>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
