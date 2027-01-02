import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { LedgerWorkbench } from "@/components/patterns/ledger-workbench/ledger-workbench"

describe("LedgerWorkbench", () => {
  it("renders compact pill tabs, marks active tab, and fires onTabChange", () => {
    const onTabChange = vi.fn()
    render(
      <LedgerWorkbench
        tabs={[
          { id: "matrix", label: "전체 비교", count: 8 },
          { id: "windows", label: "Windows", count: 5 },
        ]}
        activeTabId="matrix"
        onTabChange={onTabChange}
      >
        <div>본문 표</div>
      </LedgerWorkbench>,
    )

    const allTab = screen.getByRole("tab", { name: /전체 비교/ })
    const winTab = screen.getByRole("tab", { name: /Windows/ })
    expect(allTab).toHaveAttribute("aria-selected", "true")
    expect(winTab).toHaveAttribute("aria-selected", "false")

    fireEvent.click(winTab)
    expect(onTabChange).toHaveBeenCalledWith("windows")
    expect(screen.getByText("본문 표")).toBeInTheDocument()
  })

  it("renders toggleable inline KPIs and trailing meta", () => {
    const onToggle = vi.fn()
    render(
      <LedgerWorkbench
        tabs={[{ id: "all", label: "전체" }]}
        activeTabId="all"
        onTabChange={() => {}}
        kpis={[
          { id: "ok", label: "최신", value: 3, tone: "success", pressed: true, onToggle },
          { id: "staged", label: "반입 준비", value: 1, tone: "chart" },
        ]}
        meta={{ label: "확인", value: "09-22" }}
      >
        <div />
      </LedgerWorkbench>,
    )

    const btn = screen.getByRole("button", { name: /최신/ })
    expect(btn).toHaveAttribute("aria-pressed", "true")
    fireEvent.click(btn)
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(screen.getByText("반입 준비")).toBeInTheDocument()
    expect(screen.getByText("09-22")).toBeInTheDocument()
  })

  it("opens grouped domain picker popover, filters domains, and selects extra domain", () => {
    const onDomainChange = vi.fn()
    render(
      <LedgerWorkbench
        tabs={[{ id: "all", label: "전체" }]}
        activeTabId="all"
        onTabChange={() => {}}
        domains={[
          { id: "db", label: "DB", count: 2, pinned: true, groupId: "infra" },
          { id: "vector-db", label: "벡터 DB", count: 1, pinned: false, groupId: "ai" },
        ]}
        domainGroups={[
          { id: "ai", label: "AI · 에이전트", tone: "primary" },
          { id: "infra", label: "인프라", tone: "warning" },
        ]}
        activeDomainId=""
        totalDomainCount={3}
        onDomainChange={onDomainChange}
      >
        <div />
      </LedgerWorkbench>,
    )

    fireEvent.click(screen.getByRole("button", { name: /전체 영역/ }))
    const dialog = screen.getByRole("dialog", { name: "전체 영역" })
    expect(dialog).toBeInTheDocument()

    const search = screen.getByRole("searchbox", { name: "영역 검색" })
    fireEvent.change(search, { target: { value: "벡터" } })
    fireEvent.click(screen.getByRole("button", { name: /벡터 DB/ }))
    expect(onDomainChange).toHaveBeenCalledWith("vector-db")
  })

  it("renders filter bar with search, facets, reset, counts, and column presets", () => {
    const onSearch = vi.fn()
    const onReset = vi.fn()
    const onPresetChange = vi.fn()
    render(
      <LedgerWorkbench
        tabs={[{ id: "all", label: "전체" }]}
        activeTabId="all"
        onTabChange={() => {}}
        search={{ value: "go", onChange: onSearch }}
        facets={[
          {
            id: "kind",
            label: "형태",
            value: "",
            options: [{ value: "cli", label: "CLI" }],
            onChange: () => {},
          },
        ]}
        hasActiveFilter
        onReset={onReset}
        shownCount={2}
        totalCount={8}
        presets={[
          { id: "simple", label: "간단" },
          { id: "full", label: "전체" },
        ]}
        activePresetId="simple"
        onPresetChange={onPresetChange}
      >
        <div />
      </LedgerWorkbench>,
    )

    expect(screen.getByText("2 / 8건")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "초기화" }))
    expect(onReset).toHaveBeenCalledTimes(1)

    const fullRadio = screen.getByRole("radio", { name: "전체" })
    expect(fullRadio).toHaveAttribute("aria-checked", "false")
    fireEvent.click(fullRadio)
    expect(onPresetChange).toHaveBeenCalledWith("full")
  })
})
