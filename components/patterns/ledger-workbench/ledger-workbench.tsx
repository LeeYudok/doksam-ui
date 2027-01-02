"use client"

import * as React from "react"
import {
  CaretDownIcon,
  CaretRightIcon,
  CaretUpIcon,
  CheckIcon,
  MagnifyingGlassIcon,
  PencilSimpleIcon,
  QuestionIcon,
  ScalesIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react/dist/ssr"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

/** 시맨틱 상태 점 색상 — 하드코딩 hex 없이 테마 토큰만 쓴다. */
export type LedgerTone = "neutral" | "primary" | "success" | "warning" | "destructive" | "chart"

const DOT_TONE_CLASS: Record<LedgerTone, string> = {
  neutral: "bg-muted-foreground",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  chart: "bg-chart-1",
}

export type LedgerStatus = "latest" | "update" | "staged" | "custom"

const STATUS_TONE_CLASS: Record<LedgerStatus, string> = {
  latest: "bg-success/10 text-success",
  update: "bg-warning/15 text-foreground",
  staged: "bg-primary/10 text-primary",
  custom: "bg-secondary text-secondary-foreground",
}

export interface LedgerHeaderProps {
  title: React.ReactNode
  version?: string
  meta?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

/** 한 줄 컴팩트 장부 헤더 — 제목 · 모노 버전 · 우측 액션 버튼 줄. */
export function LedgerHeader({ title, version, meta, actions, className }: Readonly<LedgerHeaderProps>) {
  return (
    <header className={cn("flex flex-wrap items-center justify-between gap-2", className)}>
      <div className="flex flex-wrap items-baseline gap-2">
        <h2 className="text-base font-semibold tracking-tight text-foreground">{title}</h2>
        {version ? (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">v{version}</span>
        ) : null}
        {meta ? <span className="text-xs text-muted-foreground">{meta}</span> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-1.5">{actions}</div> : null}
    </header>
  )
}

export interface LedgerStatusBadgeProps {
  status: LedgerStatus
  text?: string
  title?: string
  className?: string
}

/** 테두리 없는 틴트 상태 배지 — 색만으로 구분하지 않도록 글자를 항상 함께 보인다. */
export function LedgerStatusBadge({ status, text, title, className }: Readonly<LedgerStatusBadgeProps>) {
  return (
    <Badge
      variant="outline"
      title={title}
      className={cn("border-transparent font-mono tabular-nums", STATUS_TONE_CLASS[status], className)}
    >
      {text ?? status}
    </Badge>
  )
}

export interface LedgerNameCellProps {
  icon?: React.ReactNode
  label: string
  href?: string
  tag?: string
  tagTitle?: string
  suffix?: string
  danger?: boolean
  licenseNote?: string
  className?: string
}

/** 소프트웨어명 셀 — 14px 아이콘 · hover 밑줄 링크 · 직각(rounded-none) 태그 배지 · 라이선스 확인 아이콘. */
export function LedgerNameCell({
  icon,
  label,
  href,
  tag,
  tagTitle,
  suffix,
  danger,
  licenseNote,
  className,
}: Readonly<LedgerNameCellProps>) {
  const nameEl = href ? (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="font-medium text-foreground underline-offset-4 hover:underline"
    >
      {label}
    </a>
  ) : (
    <span className="font-medium text-foreground">{label}</span>
  )

  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap", className)}>
      {icon ? (
        <span
          className={cn(
            "inline-flex shrink-0 [&>svg]:size-3.5",
            danger ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {icon}
        </span>
      ) : null}
      {nameEl}
      {tag ? (
        <Badge
          variant="secondary"
          className="rounded-none font-normal text-muted-foreground"
          title={tagTitle}
        >
          {tag}
        </Badge>
      ) : null}
      {suffix ? <span className="text-xs text-muted-foreground">{suffix}</span> : null}
      {licenseNote ? (
        <span
          className="inline-flex items-center gap-0.5 rounded-sm border border-warning/40 bg-warning/10 px-1 py-0.5 text-[11px] font-medium text-warning"
          title={licenseNote}
          aria-label={`라이선스 확인 필요: ${licenseNote}`}
        >
          <ScalesIcon className="size-3 shrink-0" aria-hidden />
          <QuestionIcon weight="bold" className="size-3 shrink-0" aria-hidden />
        </span>
      ) : null}
    </span>
  )
}

export interface LedgerSortState {
  key: string
  dir: "asc" | "desc"
}

export interface LedgerTableColumn<Row> {
  key: string
  label: React.ReactNode
  cell: (row: Row, index: number) => React.ReactNode
  align?: "left" | "right" | "center"
  mono?: boolean
  sortable?: boolean
  className?: string
}

export interface LedgerTableGroup<Row> {
  id: string
  label: React.ReactNode
  icon?: React.ReactNode
  rows: ReadonlyArray<Row>
}

export interface LedgerTableProps<Row> {
  columns: ReadonlyArray<LedgerTableColumn<Row>>
  rows: ReadonlyArray<Row>
  groups?: ReadonlyArray<LedgerTableGroup<Row>>
  getRowKey: (row: Row) => string
  showIndex?: boolean
  sort?: LedgerSortState | null
  onSort?: (key: string) => void
  onEdit?: (row: Row) => void
  renderRowActions?: (row: Row) => React.ReactNode
  emptyTitle?: string
  emptyDescription?: string
}

/**
 * 장부 테이블 — No. 순번 열 · 정렬 화살표 · 접기/펼치기 영역 그룹 행 ·
 * 행 편집 연필 아이콘 버튼 · 빈 상태를 한 덩어리로 제공한다.
 */
export function LedgerTable<Row>({
  columns,
  rows,
  groups,
  getRowKey,
  showIndex = true,
  sort,
  onSort,
  onEdit,
  renderRowActions,
  emptyTitle = "조건에 맞는 항목이 없습니다",
  emptyDescription = "검색어나 필터를 바꾸거나 초기화하세요.",
}: Readonly<LedgerTableProps<Row>>) {
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({})
  const hasActions = Boolean(onEdit || renderRowActions)
  const totalCols = columns.length + (showIndex ? 1 : 0) + (hasActions ? 1 : 0)

  const toggleGroup = (id: string) => setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }))

  const renderDataRow = (row: Row, index: number) => (
    <TableRow key={getRowKey(row)}>
      {showIndex ? (
        <TableCell className="w-12 text-right font-mono text-xs text-muted-foreground tabular-nums">
          {index + 1}
        </TableCell>
      ) : null}
      {columns.map((col) => (
        <TableCell
          key={col.key}
          className={cn(
            col.align === "right" && "text-right",
            col.align === "center" && "text-center",
            col.mono && "font-mono text-xs tabular-nums",
            col.className,
          )}
        >
          {col.cell(row, index)}
        </TableCell>
      ))}
      {hasActions ? (
        <TableCell className="py-1 text-right whitespace-nowrap">
          <div className="inline-flex items-center gap-1">
            {renderRowActions ? renderRowActions(row) : null}
            {onEdit ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="편집"
                onClick={() => onEdit(row)}
              >
                <PencilSimpleIcon className="size-3.5" aria-hidden />
              </Button>
            ) : null}
          </div>
        </TableCell>
      ) : null}
    </TableRow>
  )

  return (
    <Table>
      <TableHeader className="sticky top-0 z-10 bg-muted/60 backdrop-blur">
        <TableRow>
          {showIndex ? <TableHead className="w-12 text-right">No.</TableHead> : null}
          {columns.map((col) => {
            const active = sort?.key === col.key
            const dir = active ? sort.dir : null
            const canSort = Boolean(onSort && col.sortable !== false)
            return (
              <TableHead
                key={col.key}
                aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"}
                className={cn(
                  col.align === "right" && "text-right",
                  col.align === "center" && "text-center",
                )}
              >
                {canSort ? (
                  <button
                    type="button"
                    onClick={() => onSort?.(col.key)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                      col.align === "right" && "ml-auto",
                    )}
                  >
                    <span>{col.label}</span>
                    {dir === "asc" ? (
                      <CaretUpIcon className="size-3" aria-hidden />
                    ) : dir === "desc" ? (
                      <CaretDownIcon className="size-3" aria-hidden />
                    ) : null}
                  </button>
                ) : (
                  col.label
                )}
              </TableHead>
            )
          })}
          {hasActions ? (
            <TableHead className="w-10">
              <span className="sr-only">편집</span>
            </TableHead>
          ) : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={totalCols}>
              <div className="flex flex-col items-center justify-center gap-1.5 py-10 text-center">
                <span className="mb-1 inline-flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
                  <MagnifyingGlassIcon className="size-5" aria-hidden />
                </span>
                <p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
                <p className="text-xs text-muted-foreground">{emptyDescription}</p>
              </div>
            </TableCell>
          </TableRow>
        ) : groups ? (
          groups.map((group) => {
            const isCollapsed = Boolean(collapsed[group.id])
            return (
              <React.Fragment key={group.id}>
                <TableRow className="bg-muted/40 hover:bg-muted/60">
                  <TableCell colSpan={totalCols} className="p-0">
                    <button
                      type="button"
                      aria-expanded={!isCollapsed}
                      onClick={() => toggleGroup(group.id)}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {isCollapsed ? (
                        <CaretRightIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                      ) : (
                        <CaretDownIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                      )}
                      {group.icon ? (
                        <span className="inline-flex shrink-0 text-muted-foreground [&>svg]:size-4">
                          {group.icon}
                        </span>
                      ) : null}
                      <span>{group.label}</span>
                      <span className="font-mono text-xs font-normal text-muted-foreground tabular-nums">
                        {group.rows.length}건
                      </span>
                    </button>
                  </TableCell>
                </TableRow>
                {!isCollapsed && group.rows.map((row, idx) => renderDataRow(row, idx))}
              </React.Fragment>
            )
          })
        ) : (
          rows.map((row, idx) => renderDataRow(row, idx))
        )}
      </TableBody>
    </Table>
  )
}

export interface LedgerTab {
  id: string
  label: React.ReactNode
  /** 탭 옆 모노스페이스 건수. */
  count?: number | string
}

export interface LedgerKpi {
  id: string
  label: React.ReactNode
  value: number | string
  tone?: LedgerTone
  /** 지정하면 클릭 가능한 필터 토글 버튼으로 렌더한다. */
  pressed?: boolean
  onToggle?: () => void
}

export interface LedgerDomainGroup {
  id: string
  label: string
  tone?: LedgerTone
}

export interface LedgerDomain {
  id: string
  label: string
  count?: number
  icon?: React.ReactNode
  /** true 면 영역 바에 상시 고정하고, false/미지정이면 '전체 영역' 팝업에서 고른다. */
  pinned?: boolean
  groupId?: string
}

export interface LedgerFacet {
  id: string
  label: string
  value: string
  options: ReadonlyArray<{ value: string; label: string }>
  onChange: (value: string) => void
}

export interface LedgerPreset {
  id: string
  label: string
}

export interface LedgerSearchConfig {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** true 면 ⌘K(Ctrl+K) 단축키로 검색 입력을 포커스한다(기본 true). */
  shortcut?: boolean
}

export interface LedgerWorkbenchProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** 1단 좌측: 컴팩트 배경 강조 탭 목록. */
  tabs: ReadonlyArray<LedgerTab>
  activeTabId: string
  onTabChange: (tabId: string) => void
  /** 1단 우측: 인라인 상태 요약(클릭 시 필터 토글). */
  kpis?: ReadonlyArray<LedgerKpi>
  /** 1단 최우측: 최근 확인일 등 읽기 전용 메타. */
  meta?: { label: string; value: string; title?: string }

  /** 2단: 영역 스트립(핀 고정 칩 + 2열 계층 검색 팝오버). */
  domains?: ReadonlyArray<LedgerDomain>
  domainGroups?: ReadonlyArray<LedgerDomainGroup>
  activeDomainId?: string
  totalDomainCount?: number
  onDomainChange?: (domainId: string) => void
  allDomainsLabel?: string
  domainSearchPlaceholder?: string

  /** 3단: ⌘K 검색 + 패싯 셀렉트 + 초기화 + 우측 건수·열 프리셋. */
  search?: LedgerSearchConfig
  facets?: ReadonlyArray<LedgerFacet>
  hasActiveFilter?: boolean
  onReset?: () => void
  toolbar?: React.ReactNode
  shownCount?: number
  totalCount?: number
  presets?: ReadonlyArray<LedgerPreset>
  activePresetId?: string
  onPresetChange?: (presetId: string) => void

  /** 4단: 테이블 본문. 가로 스크롤을 안쪽에서만 처리한다. */
  children: React.ReactNode
}

const DOMAIN_CHIP_BASE =
  "inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

/**
 * 장부 워크벤치 패턴 — 단일 보더 패널 안에 3단 헤더를 압축한 소프트웨어·인벤토리 장부 구조다.
 *
 * 1) 컴팩트 배경 강조 탭(bg-accent) + 우측 인라인 상태 KPI & 확인일 메타
 * 2) 연한 틴트 영역 스트립(rounded-sm 아이콘 칩 + 2열 계층 검색 팝오버)
 * 3) ⌘K 검색 + 패싯 셀렉트 + 초기화 + 우측 건수·열 프리셋 토글
 * 4) 내부 가로 스크롤 데이터 테이블(LedgerTable)
 */
export function LedgerWorkbench({
  tabs,
  activeTabId,
  onTabChange,
  kpis,
  meta,
  domains,
  domainGroups,
  activeDomainId = "",
  totalDomainCount,
  onDomainChange,
  allDomainsLabel = "전체 영역",
  domainSearchPlaceholder = "영역 검색...",
  search,
  facets,
  hasActiveFilter = false,
  onReset,
  toolbar,
  shownCount,
  totalCount,
  presets,
  activePresetId,
  onPresetChange,
  children,
  className,
  ...props
}: Readonly<LedgerWorkbenchProps>) {
  const [pickerOpen, setPickerOpen] = React.useState(false)
  const [domainQuery, setDomainQuery] = React.useState("")
  const pickerRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)

  const enableShortcut = Boolean(search) && search?.shortcut !== false
  React.useEffect(() => {
    if (!enableShortcut) return
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [enableShortcut])

  React.useEffect(() => {
    if (!pickerOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPickerOpen(false)
        setDomainQuery("")
      }
    }
    function onPointerDown(e: PointerEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false)
        setDomainQuery("")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("pointerdown", onPointerDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("pointerdown", onPointerDown)
    }
  }, [pickerOpen])

  const hasDomainBar = Boolean(domains && domains.length > 0 && onDomainChange)
  const hasFilterBar = Boolean(
    search ||
      (facets && facets.length > 0) ||
      toolbar ||
      (hasActiveFilter && onReset) ||
      (shownCount !== undefined && totalCount !== undefined) ||
      (presets && presets.length > 0 && onPresetChange),
  )

  const pinnedDomains = React.useMemo(
    () => (domains ?? []).filter((d) => d.pinned !== false),
    [domains],
  )
  const hasExtraPicker = React.useMemo(
    () =>
      Boolean(
        domains &&
          (domains.some((d) => d.pinned === false) || (domainGroups && domainGroups.length > 0)),
      ),
    [domains, domainGroups],
  )
  const activeExtra = React.useMemo(() => {
    if (!activeDomainId) return undefined
    return (domains ?? []).find((d) => d.id === activeDomainId && d.pinned === false)
  }, [domains, activeDomainId])

  const term = domainQuery.trim().toLowerCase()
  const groupedResults = React.useMemo(() => {
    const all = domains ?? []
    const groups = domainGroups && domainGroups.length > 0 ? domainGroups : [{ id: "__all", label: allDomainsLabel }]
    return groups
      .map((g) => {
        const matched = all.filter((d) => {
          const inGroup =
            domainGroups && domainGroups.length > 0 ? d.groupId === g.id || (!d.groupId && g === groups[0]) : true
          if (!inGroup) return false
          return !term || `${d.label} ${d.id} ${g.label}`.toLowerCase().includes(term)
        })
        return { group: g, matched }
      })
      .filter((entry) => entry.matched.length > 0)
  }, [domains, domainGroups, allDomainsLabel, term])

  function selectDomain(id: string) {
    onDomainChange?.(id)
    setPickerOpen(false)
    setDomainQuery("")
  }

  function renderDomainChip(domain: LedgerDomain) {
    const selected = activeDomainId === domain.id
    return (
      <button
        key={domain.id}
        type="button"
        aria-pressed={selected}
        onClick={() => onDomainChange?.(domain.id)}
        className={cn(
          DOMAIN_CHIP_BASE,
          selected
            ? "border-transparent bg-primary text-primary-foreground"
            : "border-border bg-card text-foreground hover:bg-accent",
        )}
      >
        {domain.icon ? <span className="inline-flex shrink-0 [&>svg]:size-3.5">{domain.icon}</span> : null}
        <span>{domain.label}</span>
        {domain.count !== undefined ? (
          <span className="font-mono text-[11px] tabular-nums opacity-75">{domain.count}</span>
        ) : null}
      </button>
    )
  }

  return (
    <section
      className={cn("rounded-lg border border-border bg-card text-card-foreground", className)}
      {...props}
    >
      {/* 1단: 컴팩트 배경 강조 탭 + 우측 인라인 KPI · 메타 */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-lg border-b border-border px-4 py-2">
        <div role="tablist" aria-label="보기 전환" className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const selected = tab.id === activeTabId
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-xs whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  selected
                    ? "bg-accent font-semibold text-foreground"
                    : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined ? (
                  <span className="font-mono text-[11px] tabular-nums opacity-75">{tab.count}</span>
                ) : null}
              </button>
            )
          })}
        </div>

        {(kpis && kpis.length > 0) || meta ? (
          <div className="flex flex-wrap items-center gap-1" aria-label="상태 요약">
            {kpis?.map((kpi) => {
              const inner = (
                <>
                  {kpi.tone ? (
                    <span
                      aria-hidden
                      className={cn("size-1.5 shrink-0 rounded-full", DOT_TONE_CLASS[kpi.tone])}
                    />
                  ) : null}
                  <span>{kpi.label}</span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">{kpi.value}</span>
                </>
              )

              if (kpi.onToggle) {
                return (
                  <button
                    key={kpi.id}
                    type="button"
                    aria-pressed={Boolean(kpi.pressed)}
                    onClick={kpi.onToggle}
                    className={cn(
                      "inline-flex h-7 items-center gap-1.5 rounded-sm border px-2 text-xs whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      kpi.pressed
                        ? "border-border bg-accent font-semibold text-foreground"
                        : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {inner}
                  </button>
                )
              }

              return (
                <span
                  key={kpi.id}
                  className="inline-flex h-7 items-center gap-1.5 rounded-sm px-2 text-xs text-muted-foreground whitespace-nowrap"
                >
                  {inner}
                </span>
              )
            })}
            {meta ? (
              <span
                className="inline-flex h-7 items-center gap-1 px-2 text-xs text-muted-foreground whitespace-nowrap"
                title={meta.title}
              >
                <span>{meta.label}</span>
                <span className="font-mono tabular-nums">{meta.value}</span>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* 2단: 영역 스트립(핀 고정 아이콘 칩 + 2열 계층 검색 팝오버) */}
      {hasDomainBar ? (
        <nav
          className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/30 px-4 py-2"
          aria-label="영역별 보기"
        >
          <button
            type="button"
            aria-pressed={activeDomainId === ""}
            onClick={() => onDomainChange?.("")}
            className={cn(
              DOMAIN_CHIP_BASE,
              activeDomainId === ""
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-accent",
            )}
          >
            <SquaresFourIcon className="size-3.5 shrink-0" aria-hidden />
            <span>전체</span>
            {totalDomainCount !== undefined ? (
              <span className="font-mono text-[11px] tabular-nums opacity-75">{totalDomainCount}</span>
            ) : null}
          </button>

          {pinnedDomains.map(renderDomainChip)}
          {activeExtra ? renderDomainChip(activeExtra) : null}

          {hasExtraPicker ? (
            <>
              <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />
              <div className="relative" ref={pickerRef}>
                <button
                  type="button"
                  aria-expanded={pickerOpen}
                  aria-haspopup="dialog"
                  onClick={() => {
                    setPickerOpen((open) => !open)
                    setDomainQuery("")
                  }}
                  className={cn(
                    DOMAIN_CHIP_BASE,
                    activeExtra
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-card text-foreground hover:bg-accent",
                  )}
                >
                  <SquaresFourIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  <span>{allDomainsLabel}</span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {domains?.length ?? 0}
                  </span>
                  <CaretDownIcon className="size-3 shrink-0 text-muted-foreground" aria-hidden />
                </button>

                {pickerOpen ? (
                  <div
                    role="dialog"
                    aria-label={allDomainsLabel}
                    className="absolute top-full left-0 z-50 mt-1.5 w-[490px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-md"
                  >
                    <div className="flex items-center gap-1.5 border-b border-border p-2">
                      <div className="relative flex-1">
                        <MagnifyingGlassIcon
                          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                          aria-hidden
                        />
                        <Input
                          type="search"
                          value={domainQuery}
                          onChange={(e) => setDomainQuery(e.target.value)}
                          placeholder={domainSearchPlaceholder}
                          aria-label="영역 검색"
                          className="h-7 pl-7 text-xs md:text-xs"
                        />
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant={activeDomainId === "" ? "default" : "outline"}
                        onClick={() => selectDomain("")}
                      >
                        전체{" "}
                        {totalDomainCount !== undefined ? (
                          <span className="font-mono text-[11px] tabular-nums opacity-80">
                            {totalDomainCount}
                          </span>
                        ) : null}
                      </Button>
                    </div>

                    <div className="flex max-h-[360px] flex-col gap-3 overflow-y-auto p-2.5">
                      {groupedResults.length === 0 ? (
                        <p className="py-6 text-center text-xs text-muted-foreground">
                          일치하는 영역이 없습니다.
                        </p>
                      ) : (
                        groupedResults.map(({ group, matched }) => {
                          const groupSum = matched.reduce((sum, d) => sum + (d.count ?? 0), 0)
                          return (
                            <div key={group.id}>
                              <div className="mb-1.5 flex items-center justify-between border-b border-border/60 px-1 pb-1 text-[11px] font-semibold text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                  <span
                                    aria-hidden
                                    className={cn(
                                      "size-1.5 rounded-[2px]",
                                      DOT_TONE_CLASS[group.tone ?? "primary"],
                                    )}
                                  />
                                  {group.label}
                                </span>
                                <span className="font-mono tabular-nums">{groupSum}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                {matched.map((d) => {
                                  const active = activeDomainId === d.id
                                  return (
                                    <button
                                      key={d.id}
                                      type="button"
                                      aria-pressed={active}
                                      onClick={() => selectDomain(d.id)}
                                      className={cn(
                                        "flex items-center gap-2 rounded-sm border px-2 py-1.5 text-left text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                                        active
                                          ? "border-primary/40 bg-primary/10 font-semibold text-foreground"
                                          : "border-transparent text-foreground hover:bg-muted",
                                      )}
                                    >
                                      {d.icon ? (
                                        <span
                                          className={cn(
                                            "inline-flex shrink-0 [&>svg]:size-3.5",
                                            active ? "text-primary" : "text-muted-foreground",
                                          )}
                                        >
                                          {d.icon}
                                        </span>
                                      ) : null}
                                      <span className="truncate">{d.label}</span>
                                      {d.count !== undefined ? (
                                        <span className="ml-auto font-mono text-[11px] text-muted-foreground tabular-nums">
                                          {d.count}
                                        </span>
                                      ) : null}
                                      <span className="inline-flex w-3.5 shrink-0 justify-center text-primary">
                                        {active ? <CheckIcon className="size-3.5" aria-hidden /> : null}
                                      </span>
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-border bg-muted/50 px-3 py-1.5 text-[11px] text-muted-foreground">
                      <span>
                        {domainGroups && domainGroups.length > 0
                          ? `${domainGroups.length}대 계층 · ${domains?.length ?? 0}개 영역`
                          : `${domains?.length ?? 0}개 영역`}
                      </span>
                      <span>ESC 로 닫기</span>
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </nav>
      ) : null}

      {/* 3단: ⌘K 검색 + 패싯 셀렉트 + 초기화 + 우측 건수·열 프리셋 */}
      {hasFilterBar ? (
        <div
          className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2"
          aria-label="필터"
        >
          {search ? (
            <div className="relative w-full sm:w-56">
              <MagnifyingGlassIcon
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                ref={searchRef}
                type="search"
                className="h-7 pr-11 pl-7 text-xs md:text-xs"
                aria-label="검색"
                placeholder={search.placeholder ?? "이름, 용도, 버전"}
                value={search.value}
                onChange={(e) => search.onChange(e.target.value)}
              />
              {enableShortcut ? (
                <kbd
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-sm border border-border bg-muted px-1 font-mono text-[10px] text-muted-foreground"
                >
                  ⌘K
                </kbd>
              ) : null}
            </div>
          ) : null}

          {facets?.map((facet) => (
            <NativeSelect
              key={facet.id}
              size="sm"
              className="[&_select]:text-xs"
              aria-label={facet.label}
              value={facet.value}
              onChange={(e) => facet.onChange(e.target.value)}
            >
              <NativeSelectOption value="">{facet.label} 전체</NativeSelectOption>
              {facet.options.map((opt) => (
                <NativeSelectOption key={opt.value} value={opt.value}>
                  {opt.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          ))}

          {hasActiveFilter && onReset ? (
            <Button type="button" variant="ghost" size="sm" onClick={onReset}>
              초기화
            </Button>
          ) : null}

          {toolbar ? <div className="flex flex-wrap items-center gap-2">{toolbar}</div> : null}

          {(shownCount !== undefined && totalCount !== undefined) ||
          (presets && presets.length > 0 && onPresetChange) ? (
            <div className="ml-auto flex items-center gap-2">
              {shownCount !== undefined && totalCount !== undefined ? (
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {shownCount} / {totalCount}건
                </span>
              ) : null}

              {presets && presets.length > 0 && onPresetChange ? (
                <div
                  role="radiogroup"
                  aria-label="열 프리셋"
                  className="inline-flex h-7 items-center divide-x divide-border overflow-hidden rounded-sm border border-border bg-card"
                >
                  {presets.map((preset) => {
                    const active = preset.id === activePresetId
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onPresetChange(preset.id)}
                        className={cn(
                          "inline-flex h-full items-center px-2.5 text-xs whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                          active
                            ? "bg-accent font-semibold text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        {preset.label}
                      </button>
                    )
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 4단: 본문(테이블 등) */}
      <div className="w-full overflow-x-auto rounded-b-lg">{children}</div>
    </section>
  )
}
