"use client"

import * as React from "react"
import {
  BrowsersIcon,
  CodeIcon,
  CpuIcon,
  DatabaseIcon,
  DesktopIcon,
  GitBranchIcon,
  GraphIcon,
  HardDrivesIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  StarIcon,
  TerminalWindowIcon,
} from "@phosphor-icons/react/dist/ssr"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  LedgerWorkbench,
  type LedgerDomain,
  type LedgerDomainGroup,
} from "@/components/patterns/ledger-workbench/ledger-workbench"

type OsTab = "matrix" | "windows" | "macos" | "linux"
type StatusValue = "latest" | "update" | "staged"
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
  status: StatusValue
  purpose: string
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

const PACKAGES: PackageRow[] = [
  { id: "node", name: "Node.js", domain: "backend", ecosystem: "node", kind: "server", winVer: "22.18.0", macVer: "22.18.0", linuxVer: "22.18.0", latest: "22.18.0", staged: "-", status: "latest", purpose: "JavaScript 런타임" },
  { id: "go", name: "Go", domain: "backend", ecosystem: "go", kind: "cli", winVer: "1.24.2", macVer: "1.24.4", linuxVer: "1.24.2", latest: "1.24.4", staged: "1.24.4", status: "update", purpose: "백엔드 컴파일러·도구" },
  { id: "pg", name: "PostgreSQL", domain: "db", ecosystem: "native", kind: "db", winVer: "-", macVer: "17.4", linuxVer: "17.4", latest: "17.4", staged: "-", status: "latest", purpose: "관계형 데이터베이스" },
  { id: "nginx", name: "Nginx", domain: "was", ecosystem: "native", kind: "server", winVer: "-", macVer: "1.26.3", linuxVer: "1.26.3", latest: "1.28.0", staged: "1.28.0", status: "staged", purpose: "리버스 프록시 · 웹서버" },
  { id: "rg", name: "ripgrep", domain: "github-popular", ecosystem: "rust", kind: "cli", winVer: "14.1.1", macVer: "14.1.1", linuxVer: "14.1.1", latest: "14.1.1", staged: "-", status: "latest", purpose: "고속 텍스트 검색 CLI" },
  { id: "ollama", name: "Ollama", domain: "llm", ecosystem: "go", kind: "app", winVer: "0.9.5", macVer: "0.9.6", linuxVer: "0.9.5", latest: "0.9.6", staged: "-", status: "update", purpose: "로컬 LLM 추론 서버" },
  { id: "git", name: "Git", domain: "vcs", ecosystem: "native", kind: "cli", winVer: "2.49.0", macVer: "2.49.0", linuxVer: "2.47.1", latest: "2.49.0", staged: "-", status: "update", purpose: "분산 버전 관리" },
  { id: "qdrant", name: "Qdrant", domain: "vector-db", ecosystem: "rust", kind: "db", winVer: "-", macVer: "1.14.0", linuxVer: "1.14.0", latest: "1.14.0", staged: "-", status: "latest", purpose: "벡터 유사도 검색 DB" },
]

const STATUS_LABEL: Record<StatusValue, string> = {
  latest: "최신",
  update: "업데이트",
  staged: "반입 준비",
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
  const [status, setStatus] = React.useState<StatusValue | "">("")
  const [preset, setPreset] = React.useState<PresetId>("simple")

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
  const filtered = byTab.filter((row) => {
    if (domain && row.domain !== domain) return false
    if (ecosystem && row.ecosystem !== ecosystem) return false
    if (kind && row.kind !== kind) return false
    if (status && row.status !== status) return false
    if (term && !`${row.name} ${row.purpose} ${row.latest}`.toLowerCase().includes(term)) return false
    return true
  })

  const hasActiveFilter = Boolean(query || ecosystem || kind || status)

  return (
    <LedgerWorkbench
      tabs={[
        { id: "matrix", label: "전체 비교", count: PACKAGES.length },
        { id: "windows", label: "Windows", count: PACKAGES.filter((r) => r.winVer !== "-").length },
        { id: "macos", label: "macOS", count: PACKAGES.filter((r) => r.macVer !== "-").length },
        { id: "linux", label: "Linux", count: PACKAGES.filter((r) => r.linuxVer !== "-").length },
      ]}
      activeTabId={tab}
      onTabChange={(id) => setTab(id as OsTab)}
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12 text-center">No.</TableHead>
            <TableHead>소프트웨어명</TableHead>
            <TableHead className="text-right">최신버전</TableHead>
            {preset !== "simple" ? (
              <>
                <TableHead className="text-right">Windows</TableHead>
                <TableHead className="text-right">macOS</TableHead>
                <TableHead className="text-right">Linux</TableHead>
              </>
            ) : (
              <TableHead className="text-right">반입버전</TableHead>
            )}
            <TableHead>상태</TableHead>
            {preset === "full" ? <TableHead>Stack</TableHead> : null}
            <TableHead>용도</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={preset === "full" ? 9 : 7} className="py-8 text-center text-sm text-muted-foreground">
                조건에 맞는 항목이 없습니다.
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((row, idx) => (
              <TableRow key={row.id}>
                <TableCell className="text-center font-mono text-xs text-muted-foreground tabular-nums">
                  {idx + 1}
                </TableCell>
                <TableCell className="font-medium whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5">
                    <span>{row.name}</span>
                    <Badge variant="secondary" className="text-[11px] font-normal">
                      {KIND_LABEL[row.kind]}
                    </Badge>
                  </span>
                </TableCell>
                <TableCell className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                  {row.latest}
                </TableCell>
                {preset !== "simple" ? (
                  <>
                    <TableCell className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {row.winVer}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {row.macVer}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {row.linuxVer}
                    </TableCell>
                  </>
                ) : (
                  <TableCell className="text-right font-mono text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                    {row.staged}
                  </TableCell>
                )}
                <TableCell className="whitespace-nowrap">
                  <Badge variant={row.status === "latest" ? "secondary" : "outline"}>
                    {STATUS_LABEL[row.status]}
                  </Badge>
                </TableCell>
                {preset === "full" ? (
                  <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                    {row.ecosystem}
                  </TableCell>
                ) : null}
                <TableCell className="text-xs text-muted-foreground">{row.purpose}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </LedgerWorkbench>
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>소프트웨어명</TableHead>
            <TableHead className="text-right">최신버전</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="font-medium">{row.name}</TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums">{row.latest}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </LedgerWorkbench>
  )
}
