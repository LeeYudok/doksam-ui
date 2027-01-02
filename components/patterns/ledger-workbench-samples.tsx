import {
  SoftwareLedgerDemo,
  ToolbarLedgerDemo,
} from "@/components/patterns/ledger-workbench/ledger-workbench-demo"
import type { PatternSampleData } from "@/components/showcase/pattern-sample"

export const LEDGER_WORKBENCH_SAMPLES: PatternSampleData[] = [
  {
    num: 1,
    title: "3단 통합 소프트웨어 장부 (원본 1:1)",
    description:
      "한 줄 컴팩트 헤더(LedgerHeader), 3단 통합 워크벤치(LedgerWorkbench), 접기/펼치기 영역 그룹 표(LedgerTable · No. 열 · 정렬 · 편집 버튼 · 빈 상태), 이름 셀(LedgerNameCell), 테두리 없는 틴트 상태 배지(LedgerStatusBadge)를 시맨틱 토큰만으로 조립합니다.",
    demo: <SoftwareLedgerDemo />,
    code: `<div className="flex flex-col gap-3">
  <LedgerHeader
    title="소프트웨어 반입·설치 장부"
    version="2.4"
    actions={
      <>
        <Button size="sm"><PlusIcon className="size-3.5" /> 소프트웨어 추가</Button>
        <Button size="sm" variant="outline"><PlusIcon className="size-3.5" /> 설치 기록 추가</Button>
        <Button size="sm" variant="ghost"><DownloadSimpleIcon className="size-3.5" /> CSV</Button>
        <Button size="icon-sm" variant="ghost" aria-label="다시 읽기"><ArrowClockwiseIcon className="size-3.5" /></Button>
      </>
    }
  />
  <LedgerWorkbench
    tabs={tabs}
    activeTabId={tab}
    onTabChange={setTab}
    kpis={kpis}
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
    presets={presets}
    activePresetId={preset}
    onPresetChange={setPreset}
  >
    <LedgerTable
      columns={columns}
      rows={filtered}
      groups={groups}
      getRowKey={(row) => row.id}
      sort={sort}
      onSort={handleSort}
      onEdit={handleEdit}
    />
  </LedgerWorkbench>
</div>`,
    notes: [
      "LedgerTable 은 기본으로 No. 순번 열과 접기/펼치기 영역 그룹 행, 정렬 화살표, 편집 연필 아이콘 버튼을 제공합니다.",
      "LedgerNameCell 은 14px 아이콘, hover 밑줄 링크, 직각(rounded-none) 태그 배지, 라이선스 확인 주의 아이콘을 한 줄로 정렬합니다.",
      "LedgerStatusBadge 는 테두리 없는 틴트 배지(bg-success/10, bg-warning/15, bg-primary/10, bg-secondary)를 써서 어떤 테마에서도 대비를 유지합니다.",
      "모든 요소가 시맨틱 토큰만 사용하므로 라이트/다크 모드 및 다른 브랜드 프로필에서도 그대로 동작합니다.",
    ],
  },
  {
    num: 2,
    title: "2단 경량형 (영역 바 생략 + 툴바 슬롯)",
    description: "domains 와 groups 를 생략하면 2단 영역 스트립 없이 탭·요약 + 검색·toolbar 슬롯 + 단순 표로 가볍게 조합됩니다.",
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
  <LedgerTable columns={columns} rows={rows} getRowKey={(row) => row.id} />
</LedgerWorkbench>`,
    notes: [
      "단축키가 여러 인스턴스에서 충돌하지 않도록 보조 인스턴스는 shortcut: false 로 둡니다.",
      "테이블의 가로 스크롤은 LedgerWorkbench 내부 래퍼(overflow-x-auto) 안에서만 처리합니다.",
    ],
  },
]
