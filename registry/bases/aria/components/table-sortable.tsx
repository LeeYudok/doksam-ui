"use client"

import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ColumnsIcon,
  DotsSixVerticalIcon,
  SortAscendingIcon,
  SortDescendingIcon,
} from "@phosphor-icons/react/dist/ssr"
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table"
import type { Selection } from "react-aria-components"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface TableSortableProps<TData> {
  data: TData[]
  columns: ColumnDef<TData, unknown>[]
  getRowId: (row: TData) => string
  onReorder?: (next: TData[]) => void
  maxBodyHeight?: string
  className?: string
}

interface DragHandleCellProps {
  rowId: string
  disabled: boolean
}

function DragHandleCell({ rowId, disabled }: Readonly<DragHandleCellProps>) {
  const { attributes, listeners } = useSortable({ id: rowId })
  return (
    <button
      type="button"
      className={cn(
        "flex h-6 w-6 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing",
        "disabled:cursor-not-allowed disabled:opacity-40",
      )}
      disabled={disabled}
      aria-label="행 순서 변경 핸들"
      title={disabled ? "정렬 해제 후 드래그할 수 있습니다" : "드래그해서 순서 변경"}
      {...(disabled ? {} : attributes)}
      {...(disabled ? {} : listeners)}
    >
      <DotsSixVerticalIcon size={14} weight="bold" />
    </button>
  )
}

interface SortableRowProps {
  rowId: string
  disabled: boolean
  cells: React.ReactNode
}

function SortableRow({ rowId, disabled, cells }: Readonly<SortableRowProps>) {
  const { setNodeRef, transform, transition, isDragging } = useSortable({ id: rowId })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }
  return (
    <tr
      ref={setNodeRef}
      data-slot="table-row"
      style={style}
      data-dragging={isDragging || undefined}
      className="border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted data-[dragging]:relative data-[dragging]:z-10 data-[dragging]:bg-muted data-[dragging]:shadow-sm"
    >
      <td
        data-slot="table-cell"
        className="w-8 p-1 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0"
      >
        <DragHandleCell rowId={rowId} disabled={disabled} />
      </td>
      {cells}
    </tr>
  )
}

export function TableSortable<TData>({
  data,
  columns,
  getRowId,
  onReorder,
  maxBodyHeight = "24rem",
  className,
}: Readonly<TableSortableProps<TData>>) {
  const [rows, setRows] = React.useState<TData[]>(data)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})

  React.useEffect(() => {
    setRows(data)
  }, [data])

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, columnVisibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId,
  })

  const isSorted = sorting.length > 0
  const rowIds = React.useMemo(() => rows.map((row) => getRowId(row)), [rows, getRowId])
  const hideableColumns = table.getAllColumns().filter((column) => column.getCanHide())
  const visibleKeys = new Set(hideableColumns.filter((c) => c.getIsVisible()).map((c) => c.id))

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setRows((current) => {
      const oldIndex = current.findIndex((row) => getRowId(row) === active.id)
      const newIndex = current.findIndex((row) => getRowId(row) === over.id)
      if (oldIndex === -1 || newIndex === -1) return current
      const next = arrayMove(current, oldIndex, newIndex)
      onReorder?.(next)
      return next
    })
  }

  function handleSelectionChange(keys: Selection) {
    if (keys === "all") {
      for (const column of hideableColumns) column.toggleVisibility(true)
      return
    }
    for (const column of hideableColumns) column.toggleVisibility(keys.has(column.id))
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-end">
        <DropdownMenuTrigger>
          <Button type="button" variant="outline" size="sm" className="px-2 text-xs">
            <ColumnsIcon size={14} />
            컬럼
          </Button>
          <DropdownMenu
            placement="bottom end"
            selectionMode="multiple"
            selectedKeys={visibleKeys}
            onSelectionChange={handleSelectionChange}
          >
            {hideableColumns.map((column) => {
              const label = typeof column.columnDef.header === "string" ? column.columnDef.header : column.id
              return (
                <DropdownMenuItem key={column.id} id={column.id} textValue={label}>
                  {label}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenu>
        </DropdownMenuTrigger>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={rowIds} strategy={verticalListSortingStrategy}>
          <div className="overflow-auto rounded-md border" style={{ maxHeight: maxBodyHeight }}>
            <div data-slot="table-container" className="relative w-full overflow-x-auto">
              <table
                data-slot="table"
                className="w-full border-separate border-spacing-0 caption-bottom text-sm"
              >
                <thead data-slot="table-header" className="sticky top-0 z-20 bg-background [&_tr]:border-b">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr
                      key={headerGroup.id}
                      data-slot="table-row"
                      className="border-b transition-colors hover:bg-transparent has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted"
                    >
                      <th
                        data-slot="table-head"
                        className="sticky top-0 h-10 w-8 border-b bg-background p-1 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0"
                      />
                      {headerGroup.headers.map((header) => {
                        const canSort = header.column.getCanSort()
                        const sortDir = header.column.getIsSorted()
                        return (
                          <th
                            key={header.id}
                            data-slot="table-head"
                            className="sticky top-0 h-10 border-b bg-background px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0"
                          >
                            {canSort ? (
                              <button
                                type="button"
                                className="flex items-center gap-1 hover:text-foreground"
                                onClick={header.column.getToggleSortingHandler()}
                              >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                {sortDir === "asc" && <SortAscendingIcon size={12} />}
                                {sortDir === "desc" && <SortDescendingIcon size={12} />}
                              </button>
                            ) : (
                              flexRender(header.column.columnDef.header, header.getContext())
                            )}
                          </th>
                        )
                      })}
                    </tr>
                  ))}
                </thead>
                <tbody data-slot="table-body" className="[&_tr:last-child]:border-0">
                  {table.getRowModel().rows.length === 0 ? (
                    <tr
                      data-slot="table-row"
                      className="border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted"
                    >
                      <td
                        data-slot="table-cell"
                        colSpan={columns.length + 1}
                        className="h-24 p-2 text-center align-middle whitespace-nowrap text-muted-foreground [&:has([role=checkbox])]:pr-0"
                      >
                        데이터가 없습니다.
                      </td>
                    </tr>
                  ) : (
                    table.getRowModel().rows.map((row) => (
                      <SortableRow
                        key={row.id}
                        rowId={row.id}
                        disabled={isSorted}
                        cells={row.getVisibleCells().map((cell) => (
                          <td
                            key={cell.id}
                            data-slot="table-cell"
                            className="p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0"
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
