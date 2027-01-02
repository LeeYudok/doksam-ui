"use client"

import * as React from "react"
import {
  ArrowClockwiseIcon,
  BrowsersIcon,
  CodeIcon,
  CpuIcon,
  DatabaseIcon,
  DesktopIcon,
  DownloadSimpleIcon,
  GitBranchIcon,
  GraphIcon,
  HardDrivesIcon,
  MagnifyingGlassIcon,
  PackageIcon,
  PlusIcon,
  ShieldCheckIcon,
  StarIcon,
  TerminalWindowIcon,
} from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/components/ui/button"
import {
  LedgerHeader,
  LedgerNameCell,
  LedgerStatusBadge,
  LedgerTable,
  LedgerWorkbench,
  type LedgerDomain,
  type LedgerDomainGroup,
  type LedgerSortState,
  type LedgerStatus,
  type LedgerTableColumn,
  type LedgerTableGroup,
} from "@/components/patterns/ledger-workbench/ledger-workbench"

type OsTab = "matrix" | "windows" | "macos" | "linux"
type PresetId = "simple" | "basic" | "full"

interface PackageRow {
  id: string
  name: string
  domain: string
  ecosystem: "node" | "go" | "rust" | "native"
  kind: "cli" | "server" | "db" | "app"
  winVer: string
  macVer: string
  linuxVer: string
  latest: string
  staged: string
  status: LedgerStatus
  purpose: string
  licenseNote?: string
}

const DOMAIN_GROUPS: LedgerDomainGroup[] = [
  { id: "ai", label: "AI · 에이전트", tone: "primary" },
  { id: "dev", label: "개발 · 런타임", tone: "success" },
  { id: "infra", label: "인프라 · 도구", tone: "warning" },
]

const DOMAIN_DEFS: Omit<LedgerDomain, "count">[] = [
  { id: "agent-cli", label: "에이전트 CLI", icon: <TerminalWindowIcon />, pinned: true, groupId: "ai" },
  { id: "llm", label: "LLM 추론", icon: <CpuIcon />, pinned: true, groupId: "ai" },
  { id: "db", label: "DB", icon: <DatabaseIcon />, pinned: true, groupId: "infra" },
  { id: "os", label: "OS", icon: <DesktopIcon />, pinned: true, groupId: "infra" },
  { id: "github-popular", label: "GitHub 인기", icon: <StarIcon />, pinned: true, groupId: "dev" },
  { id: "vector-db", label: "벡터 DB", icon: <GraphIcon />, pinned: false, groupId: "ai" },
  { id: "search", label: "검색 엔진", icon: <MagnifyingGlassIcon />, pinned: false, groupId: "ai" },
  { id: "frontend", label: "프런트엔드", icon: <BrowsersIcon />, pinned: false, groupId: "dev" },
  { id: "backend", label: "백엔드", icon: <CodeIcon />, pinned: false, groupId: "dev" },
  { id: "was", label: "WAS · 웹", icon: <HardDrivesIcon />, pinned: false, groupId: "infra" },
  { id: "vcs", label: "형상관리", icon: <GitBranchIcon />, pinned: false, groupId: "dev" },
  { id: "security", label: "보안 점검", icon: <ShieldCheckIcon />, pinned: false, groupId: "infra" },
]

const KIND_ICON: Record<PackageRow["kind"], React.ReactNode> = {
  cli: <TerminalWindowIcon />,
  server: <HardDrivesIcon />,
  db: <DatabaseIcon />,
  app: <BrowsersIcon />,
}

const PACKAGES: PackageRow[] = [
  { id: "node", name: "Node.js", domain: "backend", ecosystem: "node", kind: "server", winVer: "22.18.0", macVer: "22.18.0", linuxVer: "22.18.0", latest: "22.18.0", staged: "-", status: "latest", purpose: "JavaScript 런타임" },
  { id: "go", name: "Go", domain: "backend", ecosystem: "go", kind: "cli", winVer: "1.24.2", macVer: "1.24.4", linuxVer: "1.24.2", latest: "1.24.4", staged: "1.24.4", status: "update", purpose: "백엔드 컴파일러·도구" },
  { id: "pg", name: "PostgreSQL", domain: "db", ecosystem: "native", kind: "db", winVer: "-", macVer: "17.4", linuxVer: "17.4", latest: "17.4", staged: "-", status: "latest", purpose: "관계형 데이터베이스" },
  { id: "nginx", name: "Nginx", domain: "was", ecosystem: "native", kind: "server", winVer: "-", macVer: "1.26.3", linuxVer: "1.26.3", latest: "1.28.0", staged: "1.28.0", status: "staged", purpose: "리버스 프록시 · 웹서버" },
  { id: "rg", name: "ripgrep", domain: "github-popular", ecosystem: "rust", kind: "cli", winVer: "14.1.1", macVer: "14.1.1", linuxVer: "14.1.1", latest: "14.1.1", staged: "-", status: "latest", purpose: "고속 텍스트 검색 CLI" },
  { id: "ollama", name: "Ollama", domain: "llm", ecosystem: "go", kind: "app", winVer: "0.9.5", macVer: "0.9.6", linuxVer: "0.9.5", latest: "0.9.6", staged: "-", status: "update", purpose: "로컬 LLM 추론 서버" },
  { id: "git", name: "Git", domain: "vcs", ecosystem: "native", kind: "cli", winVer: "2.49.0", macVer: "2.49.0", linuxVer: "2.47.1", latest: "2.49.0", staged: "-", status: "update", purpose: "분산 버전 관리" },
  { id: "qdrant", name: "Qdrant", domain: "vector-db", ecosystem: "rust", kind: "db", winVer: "-", macVer: "1.14.0", linuxVer: "1.14.0", latest: "1.14.0", staged: "-", status: "latest", purpose: "벡터 유사도 검색 DB", licenseNote: "상용 배포 시 라이선스 검토" },
]

const STATUS_LABEL: Record<LedgerStatus, string> = {
  latest: "최신",
  update: "업데이트",
  staged: "반입 준비",
  custom: "커스텀",
}

const KIND_LABEL: Record<PackageRow["kind"], string> = {
  cli: "CLI",
  server: "서버",
  db: "DB",
  app: "앱",
}

export function SoftwareLedgerDemo() {
  const [tab, setTab] = React.useState<OsTab>("matrix")
  const [domain, setDomain] = React.useState("")
  const [query, setQuery] = React.useState("")
  const [ecosystem, setEcosystem] = React.useState("")
  const [kind, setKind] = React.useState("")
  const [status, setStatus] = React.useState<LedgerStatus | "">("")
  const [preset, setPreset] = React.useState<PresetId>("simple")
  const [sort, setSort] = React.useState<LedgerSortState | null>(null)
  const [notice, setNotice] = React.useState("")

  const byTab = React.useMemo(
    () =>
      PACKAGES.filter((row) => {
        if (tab === "windows") return row.winVer !== "-"
        if (tab === "macos") return row.macVer !== "-"
        if (tab === "linux") return row.linuxVer !== "-"
        return true
      }),
    [tab],
  )

  const countsByDomain = React.useMemo(() => {
    const map: Record<string, number> = {}
    for (const row of byTab) {
      map[row.domain] = (map[row.domain] ?? 0) + 1
    }
    return map
  }, [byTab])

  const domains = React.useMemo(
    () => DOMAIN_DEFS.map((d) => ({ ...d, count: countsByDomain[d.id] ?? 0 })),
    [countsByDomain],
  )

  const term = query.trim().toLowerCase()
  const filtered = React.useMemo(() => {
    const list = byTab.filter((row) => {
      if (domain && row.domain !== domain) return false
      if (ecosystem && row.ecosystem !== ecosystem) return false
      if (kind && row.kind !== kind) return false
      if (status && row.status !== status) return false
      if (term && !`${row.name} ${row.purpose} ${row.latest}`.toLowerCase().includes(term)) return false
      return true
    })
    if (!sort) return list
    const dir = sort.dir === "asc" ? 1 : -1
    return [...list].sort((a, b) => {
      const av = String(a[sort.key as keyof PackageRow] ?? "")
      const bv = String(b[sort.key as keyof PackageRow] ?? "")
      return av.localeCompare(bv) * dir
    })
  }, [byTab, domain, ecosystem, kind, status, term, sort])

  const groups: LedgerTableGroup<PackageRow>[] | undefined = React.useMemo(() => {
    if (domain !== "") return undefined
    const out: LedgerTableGroup<PackageRow>[] = []
    for (const def of DOMAIN_DEFS) {
      const gRows = filtered.filter((r) => r.domain === def.id)
      if (gRows.length > 0) {
        out.push({ id: def.id, label: def.label, icon: def.icon, rows: gRows })
      }
    }
    return out
  }, [domain, filtered])

  const columns: LedgerTableColumn<PackageRow>[] = React.useMemo(() => {
    const cols: LedgerTableColumn<PackageRow>[] = [
      {
        key: "name",
        label: "소프트웨어명",
        cell: (row) => (
          <LedgerNameCell
            icon={KIND_ICON[row.kind] ?? <PackageIcon />}
            label={row.name}
            href={`#pkg-${row.id}`}
            tag={KIND_LABEL[row.kind]}
            tagTitle={`pkg:${row.ecosystem}/${row.id}`}
            licenseNote={row.licenseNote}
          />
        ),
      },
      { key: "latest", label: "최신버전", align: "right", mono: true, cell: (row) => row.latest },
    ]
    if (preset === "simple") {
      cols.push({ key: "staged", label: "반입버전", align: "right", mono: true, cell: (row) => row.staged })
    } else {
      cols.push(
        { key: "winVer", label: "Windows", align: "right", mono: true, cell: (row) => row.winVer },
        { key: "macVer", label: "macOS", align: "right", mono: true, cell: (row) => row.macVer },
        { key: "linuxVer", label: "Linux", align: "right", mono: true, cell: (row) => row.linuxVer },
      )
    }
    cols.push({
      key: "status",
      label: "상태",
      cell: (row) => <LedgerStatusBadge status={row.status} text={STATUS_LABEL[row.status]} />,
    })
    if (preset === "full") {
      cols.push({ key: "ecosystem", label: "Stack", mono: true, cell: (row) => row.ecosystem })
    }
    cols.push({ key: "purpose", label: "용도", sortable: false, cell: (row) => <span className="text-xs text-muted-foreground">{row.purpose}</span> })
    return cols
  }, [preset])

  const handleSort = (key: string) =>
    setSort((cur) => (cur?.key === key ? (cur.dir === "asc" ? { key, dir: "desc" } : null) : { key, dir: "asc" }))

  const hasActiveFilter = Boolean(query || ecosystem || kind || status)

  return (
    <div className="flex flex-col gap-3">
      <LedgerHeader
        title="소프트웨어 반입·설치 장부"
        version="2.4"
        actions={
          <>
            <Button type="button" size="sm" onClick={() => setNotice("소프트웨어 추가 클릭")}>
              <PlusIcon className="size-3.5" aria-hidden /> 소프트웨어 추가
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setNotice("설치 기록 추가 클릭")}>
              <PlusIcon className="size-3.5" aria-hidden /> 설치 기록 추가
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setNotice("CSV 내보내기 클릭")}>
              <DownloadSimpleIcon className="size-3.5" aria-hidden /> CSV
            </Button>
            <Button type="button" size="icon-sm" variant="ghost" aria-label="다시 읽기" onClick={() => setNotice("새로고침")}>
              <ArrowClockwiseIcon className="size-3.5" aria-hidden />
            </Button>
          </>
        }
      />

      <LedgerWorkbench
        tabs={[
          { id: "matrix", label: "전체 비교", count: PACKAGES.length },
          { id: "windows", label: "Windows", count: PACKAGES.filter((r) => r.winVer !== "-").length },
          { id: "macos", label: "macOS", count: PACKAGES.filter((r) => r.macVer !== "-").length },
          { id: "linux", label: "Linux", count: PACKAGES.filter((r) => r.linuxVer !== "-").length },
        ]}
        activeTabId={tab}
        onTabChange={(id) => {
          setTab(id as OsTab)
          setSort(null)
        }}
        kpis={[
          {
            id: "latest",
            label: "최신",
            value: byTab.filter((r) => r.status === "latest").length,
            tone: "success",
            pressed: status === "latest",
            onToggle: () => setStatus((cur) => (cur === "latest" ? "" : "latest")),
          },
          {
            id: "update",
            label: "업데이트",
            value: byTab.filter((r) => r.status === "update").length,
            tone: "warning",
            pressed: status === "update",
            onToggle: () => setStatus((cur) => (cur === "update" ? "" : "update")),
          },
          {
            id: "staged",
            label: "반입 준비",
            value: byTab.filter((r) => r.status === "staged").length,
            tone: "chart",
            pressed: status === "staged",
            onToggle: () => setStatus((cur) => (cur === "staged" ? "" : "staged")),
          },
        ]}
        meta={{ label: "확인", value: "09-22", title: "최근 확인일: 2026-09-22" }}
        domains={domains}
        domainGroups={DOMAIN_GROUPS}
        activeDomainId={domain}
        totalDomainCount={byTab.length}
        onDomainChange={setDomain}
        domainSearchPlaceholder="영역 검색 (예: 벡터, db, vcs)..."
        search={{
          value: query,
          onChange: setQuery,
          placeholder: "소프트웨어명, 용도, 버전",
        }}
        facets={[
          {
            id: "ecosystem",
            label: "Stack",
            value: ecosystem,
            options: [
              { value: "node", label: "Node" },
              { value: "go", label: "Go" },
              { value: "rust", label: "Rust" },
              { value: "native", label: "Native" },
            ],
            onChange: setEcosystem,
          },
          {
            id: "kind",
            label: "형태",
            value: kind,
            options: [
              { value: "cli", label: "CLI" },
              { value: "server", label: "서버" },
              { value: "db", label: "DB" },
              { value: "app", label: "앱" },
            ],
            onChange: setKind,
          },
          {
            id: "status",
            label: "상태",
            value: status,
            options: [
              { value: "latest", label: "최신" },
              { value: "update", label: "업데이트" },
              { value: "staged", label: "반입 준비" },
            ],
            onChange: (v) => setStatus(v as LedgerStatus | ""),
          },
        ]}
        hasActiveFilter={hasActiveFilter}
        onReset={() => {
          setQuery("")
          setEcosystem("")
          setKind("")
          setStatus("")
        }}
        shownCount={filtered.length}
        totalCount={byTab.length}
        presets={[
          { id: "simple", label: "간단" },
          { id: "basic", label: "기본" },
          { id: "full", label: "전체" },
        ]}
        activePresetId={preset}
        onPresetChange={(id) => setPreset(id as PresetId)}
      >
        <LedgerTable
          columns={columns}
          rows={filtered}
          groups={groups}
          getRowKey={(row) => row.id}
          sort={sort}
          onSort={handleSort}
          onEdit={(row) => setNotice(`${row.name} 편집 클릭`)}
        />
      </LedgerWorkbench>

      {notice ? <p className="text-xs text-muted-foreground">마지막 동작: {notice}</p> : null}
    </div>
  )
}

export function ToolbarLedgerDemo() {
  const [query, setQuery] = React.useState("")
  const rows = PACKAGES.filter((r) =>
    r.name.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <LedgerWorkbench
      tabs={[{ id: "inventory", label: "설치 목록", count: rows.length }]}
      activeTabId="inventory"
      onTabChange={() => {}}
      kpis={[{ id: "total", label: "표시", value: rows.length, tone: "primary" }]}
      search={{ value: query, onChange: setQuery, placeholder: "이름 검색...", shortcut: false }}
      hasActiveFilter={query.length > 0}
      onReset={() => setQuery("")}
      toolbar={
        <Button type="button" variant="outline" size="sm" onClick={() => setQuery("")}>
          CSV
        </Button>
      }
      shownCount={rows.length}
      totalCount={PACKAGES.length}
    >
      <LedgerTable
        columns={[
          { key: "name", label: "소프트웨어명", cell: (row) => <LedgerNameCell label={row.name} tag={KIND_LABEL[row.kind]} /> },
          { key: "latest", label: "최신버전", align: "right", mono: true, cell: (row) => row.latest },
          { key: "status", label: "상태", cell: (row) => <LedgerStatusBadge status={row.status} text={STATUS_LABEL[row.status]} /> },
        ]}
        rows={rows}
        getRowKey={(row) => row.id}
      />
    </LedgerWorkbench>
  )
}
