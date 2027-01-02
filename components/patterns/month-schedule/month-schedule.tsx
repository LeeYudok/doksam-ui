"use client"

import * as React from "react"
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** 시맨틱 일정 색상 톤 — 하드코딩 hex 없이 테마 토큰만 쓴다. */
export type ScheduleTone = "primary" | "success" | "warning" | "destructive" | "neutral"

const SWATCH_CLASS: Record<ScheduleTone, string> = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  neutral: "bg-muted-foreground",
}

const CHIP_CLASS: Record<ScheduleTone, string> = {
  primary: "border-l-primary bg-primary/10 text-foreground",
  success: "border-l-success bg-success/10 text-foreground",
  warning: "border-l-warning bg-warning/15 text-foreground",
  destructive: "border-l-destructive bg-destructive/10 text-foreground",
  neutral: "border-l-muted-foreground bg-muted/60 text-foreground",
}

const CHIP_EMPHASIS_CLASS: Record<ScheduleTone, string> = {
  primary: "border-l-primary bg-primary text-primary-foreground font-semibold",
  success: "border-l-success bg-success text-primary-foreground font-semibold",
  warning: "border-l-warning bg-warning text-foreground font-semibold",
  destructive: "border-l-destructive bg-destructive text-primary-foreground font-semibold",
  neutral: "border-l-foreground bg-foreground text-background font-semibold",
}

const BADGE_CLASS: Record<ScheduleTone, string> = {
  primary: "border-primary text-primary",
  success: "border-success text-success",
  warning: "border-warning text-foreground",
  destructive: "border-destructive text-destructive",
  neutral: "border-border text-muted-foreground",
}

const DOW_LABELS = ["일", "월", "화", "수", "목", "금", "토"] as const

export interface ScheduleCategory {
  id: string
  label: string
  tone: ScheduleTone
}

export interface ScheduleEvent {
  id: string
  /** YYYY-MM-DD */
  date: string
  /** 예: "09:30" (생략 시 종일) */
  time?: string
  title: string
  description?: string
  categoryId?: string
  tone?: ScheduleTone
  /** true 면 칩을 솔리드 색으로 강조한다. */
  emphasis?: boolean
  meta?: string
}

export interface MonthScheduleProps {
  year: number
  /** 1..12 */
  month: number
  /** 선택된 날짜 (YYYY-MM-DD) */
  selectedDate: string
  /** 오늘 날짜 (YYYY-MM-DD) — SSR/CSR 일치를 위해 외부에서 주입한다. */
  today: string
  events: ReadonlyArray<ScheduleEvent>
  categories?: ReadonlyArray<ScheduleCategory>
  /** 한 칸에 기본으로 보여줄 최대 일정 칩 수 (기본 3). */
  maxVisiblePerCell?: number
  onSelectDate: (date: string) => void
  onMonthChange?: (year: number, month: number) => void
  onToday?: () => void
  renderEventAction?: (event: ScheduleEvent) => React.ReactNode
  emptyLabel?: string
  className?: string
}

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

function toIso(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`
}

interface CalendarCell {
  iso: string
  day: number
  dow: number
  inMonth: boolean
}

function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const startDow = first.getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const totalCells = Math.ceil((startDow + daysInMonth) / 7) * 7

  const cells: CalendarCell[] = []
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(Date.UTC(year, month - 1, 1 - startDow + i))
    const cy = d.getUTCFullYear()
    const cm = d.getUTCMonth() + 1
    const cd = d.getUTCDate()
    cells.push({
      iso: toIso(cy, cm, cd),
      day: cd,
      dow: d.getUTCDay(),
      inMonth: cy === year && cm === month,
    })
  }
  return cells
}

function parseIsoHeading(iso: string): { label: string; dow: number } {
  const [y, m, d] = iso.split("-").map(Number)
  if (!y || !m || !d) return { label: iso, dow: 1 }
  const dt = new Date(Date.UTC(y, m - 1, d))
  return { label: `${m}월 ${d}일`, dow: dt.getUTCDay() }
}

function stepMonth(year: number, month: number, delta: number): [number, number] {
  const dt = new Date(Date.UTC(year, month - 1 + delta, 1))
  return [dt.getUTCFullYear(), dt.getUTCMonth() + 1]
}

/**
 * 월간 일정 · 우측 상세 패턴 — 상단 강선(border-t-foreground)과 내부 약선(border-border)으로
 * 구성한 7열 월간 격자, 좌측 2px 컬러바 일정 칩, 오늘 날짜 반전 원형 배지,
 * 우측 320px sticky 일간 리스트(모노 시각 열)를 조합한 에디토리얼 캘린더다.
 */
export function MonthSchedule({
  year,
  month,
  selectedDate,
  today,
  events,
  categories,
  maxVisiblePerCell = 3,
  onSelectDate,
  onMonthChange,
  onToday,
  renderEventAction,
  emptyLabel = "등록된 일정이 없습니다.",
  className,
}: Readonly<MonthScheduleProps>) {
  const catMap = React.useMemo(
    () => new Map((categories ?? []).map((c) => [c.id, c])),
    [categories],
  )

  const byDate = React.useMemo(() => {
    const map = new Map<string, ScheduleEvent[]>()
    for (const ev of events) {
      const list = map.get(ev.date)
      if (list) list.push(ev)
      else map.set(ev.date, [ev])
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))
    }
    return map
  }, [events])

  const cells = React.useMemo(() => buildMonthGrid(year, month), [year, month])
  const selectedEvents = byDate.get(selectedDate) ?? []
  const heading = parseIsoHeading(selectedDate)

  const resolveTone = (ev: ScheduleEvent): ScheduleTone => {
    if (ev.tone) return ev.tone
    if (ev.categoryId) return catMap.get(ev.categoryId)?.tone ?? "neutral"
    return "primary"
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]",
        className,
      )}
    >
      {/* 좌측: 월간 7열 격자 */}
      <div className="min-w-0">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          {onMonthChange ? (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="이전 달"
              onClick={() => {
                const [ny, nm] = stepMonth(year, month, -1)
                onMonthChange(ny, nm)
              }}
            >
              <CaretLeftIcon size={14} />
            </Button>
          ) : null}
          <h3 className="mx-1 font-mono text-lg font-bold tracking-tight text-foreground tabular-nums">
            {year}-{pad2(month)}
          </h3>
          {onMonthChange ? (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="다음 달"
              onClick={() => {
                const [ny, nm] = stepMonth(year, month, 1)
                onMonthChange(ny, nm)
              }}
            >
              <CaretRightIcon size={14} />
            </Button>
          ) : null}
          {onToday ? (
            <Button type="button" variant="outline" size="sm" onClick={onToday}>
              오늘
            </Button>
          ) : null}

          {categories && categories.length > 0 ? (
            <ul className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {categories.map((cat) => (
                <li key={cat.id} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className={cn("inline-block size-2.5 rounded-[2px]", SWATCH_CLASS[cat.tone])}
                  />
                  <span>{cat.label}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="overflow-x-auto">
          <div className="grid min-w-[540px] grid-cols-7 border-t border-l border-border border-t-foreground bg-card">
            {DOW_LABELS.map((label, dow) => (
              <div
                key={label}
                className={cn(
                  "border-r border-b border-border px-2 py-2 text-xs font-bold",
                  dow === 0
                    ? "text-destructive"
                    : dow === 6
                      ? "text-primary"
                      : "text-muted-foreground",
                )}
              >
                {label}
              </div>
            ))}

            {cells.map((cell) => {
              const list = byDate.get(cell.iso) ?? []
              const visible = list.slice(0, maxVisiblePerCell)
              const overflow = list.length - visible.length
              const isSelected = cell.iso === selectedDate
              const isToday = cell.iso === today

              return (
                <button
                  key={cell.iso}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${cell.iso} (${list.length}건)`}
                  onClick={() => onSelectDate(cell.iso)}
                  className={cn(
                    "group flex h-[104px] flex-col items-stretch gap-1 overflow-hidden border-r border-b border-border p-1.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    !cell.inMonth && "bg-muted/30",
                    isSelected && "ring-2 ring-inset ring-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-6 min-w-6 items-center justify-center self-start rounded-full px-1 font-mono text-xs font-semibold tabular-nums",
                      !cell.inMonth && "opacity-45",
                      isToday
                        ? "bg-foreground text-background"
                        : cell.dow === 0
                          ? "text-destructive"
                          : cell.dow === 6
                            ? "text-primary"
                            : "text-foreground",
                    )}
                  >
                    {cell.day}
                  </span>

                  {visible.map((ev) => {
                    const tone = resolveTone(ev)
                    return (
                      <span
                        key={ev.id}
                        className={cn(
                          "block truncate border-l-2 px-1.5 py-0.5 text-xs leading-tight",
                          ev.emphasis ? CHIP_EMPHASIS_CLASS[tone] : CHIP_CLASS[tone],
                        )}
                      >
                        {ev.time ? (
                          <b className="mr-1 font-mono text-[11px] font-bold tabular-nums opacity-75">
                            {ev.time}
                          </b>
                        ) : null}
                        {ev.title}
                      </span>
                    )
                  })}

                  {overflow > 0 ? (
                    <span className="inline-flex h-[18px] items-center self-start rounded-full bg-muted px-2 font-mono text-[11px] font-medium text-muted-foreground tabular-nums transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      +{overflow}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 우측: sticky 일간 상세 패널 */}
      <aside className="lg:sticky lg:top-4">
        <h3 className="mt-1 mb-3 border-b border-b-foreground pb-2.5 text-lg font-bold text-foreground">
          {heading.label}{" "}
          <span
            className={cn(
              "text-base font-semibold",
              heading.dow === 0
                ? "text-destructive"
                : heading.dow === 6
                  ? "text-primary"
                  : "text-muted-foreground",
            )}
          >
            ({DOW_LABELS[heading.dow]})
          </span>
        </h3>

        {selectedEvents.length === 0 ? (
          <p className="py-3 text-sm text-muted-foreground">{emptyLabel}</p>
        ) : (
          <ul className="divide-y divide-border">
            {selectedEvents.map((ev) => {
              const cat = ev.categoryId ? catMap.get(ev.categoryId) : undefined
              const tone = resolveTone(ev)
              return (
                <li
                  key={ev.id}
                  className="grid grid-cols-[68px_minmax(0,1fr)_auto] items-start gap-2 py-2.5"
                >
                  <span className="pt-0.5 font-mono text-xs font-bold text-muted-foreground tabular-nums">
                    {ev.time ?? "종일"}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {cat ? (
                        <span
                          className={cn(
                            "inline-block rounded-sm border px-1.5 text-[11px] font-medium",
                            ev.emphasis ? CHIP_EMPHASIS_CLASS[tone] : BADGE_CLASS[tone],
                          )}
                        >
                          {cat.label}
                        </span>
                      ) : null}
                      <strong className="text-sm font-semibold text-foreground">{ev.title}</strong>
                    </div>
                    {ev.description ? (
                      <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                        {ev.description}
                      </p>
                    ) : null}
                    {ev.meta ? (
                      <small className="mt-1 block text-[11px] text-muted-foreground">{ev.meta}</small>
                    ) : null}
                  </div>
                  {renderEventAction ? <div className="shrink-0">{renderEventAction(ev)}</div> : null}
                </li>
              )
            })}
          </ul>
        )}
      </aside>
    </div>
  )
}
