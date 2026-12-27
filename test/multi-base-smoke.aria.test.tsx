import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { CoachMarkTour, type CoachMarkStep } from "@/components/coach-mark-tour";
import { DatePicker } from "@/components/date-picker";
import { DateRangePicker } from "@/components/date-range-picker";
import { KebabMenu } from "@/components/kebab-menu";
import { MetricComparisonTable } from "@/components/metric-comparison-table";
import { RiskTable } from "@/components/patterns/risk-table/risk-table";
import { RequestInspector } from "@/components/request-inspector";
import { ScreenHelpDialog } from "@/components/screen-help-dialog";
import { TableToggle } from "@/components/table-toggle";
import { TooltipIconButton } from "@/components/tooltip-icon-button";

beforeAll(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.setPointerCapture ??= () => {};
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe("React Aria (aria-nova) 멀티 베이스 스모크 테스트", () => {
  it("KebabMenu 트리거가 React Aria Menu 로 열리고 항목이 실행된다", async () => {
    const onEdit = vi.fn();
    render(<KebabMenu label="행 메뉴" items={[{ label: "편집", onSelect: onEdit }]} />);
    const trigger = screen.getByRole("button", { name: "행 메뉴" });
    expect(trigger.id).not.toMatch(/^base-ui-/);
    expect(trigger.id).not.toMatch(/^radix-/);
    fireEvent.click(trigger);
    const item = await screen.findByRole("menuitem", { name: "편집" });
    fireEvent.click(item);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("TooltipIconButton 이 React Aria TooltipTrigger 로 렌더된다", () => {
    render(<TooltipIconButton tip="새로고침" icon={<span>R</span>} />);
    expect(screen.getByRole("button", { name: "새로고침" })).toBeInTheDocument();
  });

  it("ScreenHelpDialog 가 React Aria Dialog 로 열리고 내용을 표시한다", async () => {
    render(
      <ScreenHelpDialog
        title="도움말"
        description="설명"
        items={[{ title: "항목", body: "본문" }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "화면 매뉴얼" }));
    expect(await screen.findByText("도움말")).toBeInTheDocument();
    expect(screen.getByText("본문")).toBeInTheDocument();
  });

  it("RequestInspector 가 React Aria DisclosureGroup 을 렌더한다", () => {
    render(
      <RequestInspector
        requests={[
          {
            id: "1",
            method: "GET",
            path: "/api/test",
            status: 200,
            durationMs: 12,
            headers: { accept: "application/json" },
            query: {},
            payload: null,
            response: { ok: true },
          },
        ]}
      />,
    );
    expect(screen.getByText("Headers")).toBeInTheDocument();
  });

  it("TableToggle 이 React Aria Switch 를 렌더한다", () => {
    render(
      <TableToggle
        data={[{ id: "a", name: "RSS", enabled: true }]}
        columns={[{ header: "이름", cell: (r) => r.name }]}
        getRowId={(r) => r.id}
        getEnabled={(r) => r.enabled}
        getRowLabel={(r) => r.name}
        onToggle={async () => {}}
      />,
    );
    expect(screen.getByRole("switch", { name: "RSS 사용 여부" })).toBeChecked();
  });

  it("DatePicker 와 CoachMarkTour 가 React Aria Popover 기반으로 마운트된다", () => {
    function Demo() {
      const ref = React.useRef<HTMLButtonElement | null>(null);
      const steps: CoachMarkStep[] = [{ key: "s1", targetRef: ref, title: "단계 1", description: "설명" }];
      return (
        <>
          <button ref={ref} type="button">대상</button>
          <DatePicker />
          <CoachMarkTour steps={steps} open={false} onOpenChange={() => {}} />
        </>
      );
    }
    render(<Demo />);
    expect(screen.getByRole("button", { name: "대상" })).toBeInTheDocument();
  });

  it("DateRangePicker 가 React Aria RangeCalendar 기반으로 마운트되고 열린다", async () => {
    render(<DateRangePicker placeholder="기간 선택" />);
    fireEvent.click(screen.getByRole("button", { name: "기간 선택" }));
    const grids = await screen.findAllByRole("grid");
    expect(grids).toHaveLength(2);
  });

  it("MetricComparisonTable 이 React Aria Table 로 행과 캡션을 렌더한다", () => {
    render(
      <MetricComparisonTable
        caption="성능 비교"
        subjectALabel="챔피언"
        subjectBLabel="챌린저"
        metrics={[
          { key: "ar", label: "AR", subjectA: 0.5, subjectB: 0.6, betterWhen: "higher" },
        ]}
      />,
    );
    expect(screen.getByText("성능 비교")).toBeInTheDocument();
    expect(screen.getByText("AR")).toBeInTheDocument();
    expect(screen.getByText("+0.10")).toBeInTheDocument();
  });

  it("RiskTable 이 React Aria Table 로 행과 빈 상태를 렌더한다", () => {
    type RiskRow = { id: string; name: string; score: number };
    const columns = [
      { key: "name", header: "업체명", cell: (r: RiskRow) => r.name },
      { key: "score", header: "점수", kind: "money" as const, cell: (r: RiskRow) => r.score },
    ];
    const { rerender } = render(
      <RiskTable<RiskRow>
        caption="위험 업체"
        columns={columns}
        rows={[{ id: "r1", name: "테스트", score: 85 }]}
        getRowKey={(r) => r.id}
        getRowSeverity={() => ({ level: "severe", label: "심각" })}
        emptyLabel="데이터 없음"
      />,
    );
    expect(screen.getByText("위험 업체")).toBeInTheDocument();
    expect(screen.getByText("테스트")).toBeInTheDocument();

    rerender(
      <RiskTable<RiskRow>
        caption="위험 업체"
        columns={columns}
        rows={[]}
        getRowKey={(r) => r.id}
        emptyLabel="데이터 없음"
      />,
    );
    expect(screen.getByText("데이터 없음")).toBeInTheDocument();
  });
});
