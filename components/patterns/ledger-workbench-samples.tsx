import {
  SoftwareLedgerDemo,
  ToolbarLedgerDemo,
} from "@/components/patterns/ledger-workbench/ledger-workbench-demo"
import type { PatternSampleData } from "@/components/showcase/pattern-sample"

export const LEDGER_WORKBENCH_SAMPLES: PatternSampleData[] = [
  {
    num: 1,
    title: "3단 통합 소프트웨어 장부 (인터랙티브)",
    description:
      "단일 보더 패널 안에 ① 컴팩트 배경 강조 탭(bg-accent) + 인라인 KPI · 확인일 메타, ② 핀 고정 아이콘 칩 + 2열 계층 검색 팝오버, ③ ⌘K 검색 · 패싯 셀렉트 · 건수 · 열 프리셋을 압축하고 고밀도 표로 잇습니다.",
    demo: <SoftwareLedgerDemo />,
    code: `<LedgerWorkbench
  tabs={[
    { id: "matrix", label: "전체 비교", count: rows.length },
    { id: "windows", label: "Windows", count: winCount },
    { id: "macos", label: "macOS", count: macCount },
    { id: "linux", label: "Linux", count: linuxCount },
  ]}
  activeTabId={tab}
  onTabChange={setTab}
  kpis={[
    { id: "latest", label: "최신", value: latestCount, tone: "success", pressed: status === "latest", onToggle: toggleLatest },
    { id: "update", label: "업데이트", value: updateCount, tone: "warning", pressed: status === "update", onToggle: toggleUpdate },
    { id: "staged", label: "반입 준비", value: stagedCount, tone: "chart", pressed: status === "staged", onToggle: toggleStaged },
  ]}
  meta={{ label: "확인", value: "09-22" }}
  domains={domains}
  domainGroups={domainGroups}
  activeDomainId={domain}
  totalDomainCount={byTab.length}
  onDomainChange={setDomain}
  search={{ value: query, onChange: setQuery }}
  facets={facets}
  hasActiveFilter={hasActiveFilter}
  onReset={resetFilters}
  shownCount={filtered.length}
  totalCount={byTab.length}
  presets={[
    { id: "simple", label: "간단" },
    { id: "basic", label: "기본" },
    { id: "full", label: "전체" },
  ]}
  activePresetId={preset}
  onPresetChange={setPreset}
>
  <Table>...</Table>
</LedgerWorkbench>`,
    notes: [
      "1단 탭은 언더라인 대신 h-7 rounded-sm 배경 강조(bg-accent)로 세로 높이를 줄여 표 위 여백을 압축합니다.",
      "영역이 많아져도 핀 고정 칩만 가로로 노출하고, 나머지는 '전체 영역' 2열 계층 검색 팝오버(ESC·바깥 클릭 닫기)에서 고릅니다.",
      "⌘K(Ctrl+K) 단축키로 검색 입력에 바로 이동하며, 열 프리셋(간단/기본/전체)으로 OS별 열 밀도를 전환합니다.",
      "모든 상태 점·배경·테두리는 시맨틱 토큰(bg-success, bg-warning, bg-chart-1, bg-muted/30, border-border)만 사용합니다.",
    ],
  },
  {
    num: 2,
    title: "2단 경량형 (영역 바 생략 + 툴바 슬롯)",
    description: "domains 를 생략하면 2단 영역 스트립 없이 탭·요약 + 검색·toolbar 슬롯으로 가볍게 조합됩니다.",
    demo: <ToolbarLedgerDemo />,
    code: `<LedgerWorkbench
  tabs={[{ id: "inventory", label: "설치 목록", count: rows.length }]}
  activeTabId="inventory"
  onTabChange={() => {}}
  kpis={[{ id: "total", label: "표시", value: rows.length, tone: "primary" }]}
  search={{ value: query, onChange: setQuery, placeholder: "이름 검색...", shortcut: false }}
  toolbar={<Button variant="outline" size="sm">CSV</Button>}
  shownCount={rows.length}
  totalCount={allRows.length}
>
  <Table>...</Table>
</LedgerWorkbench>`,
    notes: [
      "단축키가 여러 인스턴스에서 충돌하지 않도록 보조 인스턴스는 shortcut: false 로 둡니다.",
      "테이블의 가로 스크롤은 LedgerWorkbench 내부 래퍼(overflow-x-auto) 안에서만 처리합니다.",
    ],
  },
]
