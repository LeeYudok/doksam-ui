import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { CoachMarkTour, type CoachMarkStep } from "@/components/coach-mark-tour";
import { DatePicker } from "@/components/date-picker";
import { KebabMenu } from "@/components/kebab-menu";
import { RequestInspector } from "@/components/request-inspector";
import { ScreenHelpDialog } from "@/components/screen-help-dialog";
import { TableToggle } from "@/components/table-toggle";
import { TooltipIconButton } from "@/components/tooltip-icon-button";
import { TooltipProvider } from "@/components/ui/tooltip";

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

describe("Radix UI (radix-nova) 멀티 베이스 스모크 테스트", () => {
  it("KebabMenu 트리거가 Radix DropdownMenu 로 열리고 항목이 실행된다", async () => {
    const onEdit = vi.fn();
    render(<KebabMenu label="행 메뉴" items={[{ label: "편집", onSelect: onEdit }]} />);
    const trigger = screen.getByRole("button", { name: "행 메뉴" });
    expect(trigger.id).not.toMatch(/^base-ui-/);
    fireEvent.pointerDown(trigger, { pointerType: "mouse", button: 0 });
    fireEvent.click(trigger);
    const item = await screen.findByRole("menuitem", { name: "편집" });
    fireEvent.click(item);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("TooltipIconButton 이 Radix TooltipProvider 안에서 렌더된다", () => {
    render(
      <TooltipProvider>
        <TooltipIconButton tip="새로고침" icon={<span>R</span>} />
      </TooltipProvider>,
    );
    expect(screen.getByRole("button", { name: "새로고침" })).toBeInTheDocument();
  });

  it("ScreenHelpDialog 가 Radix Dialog 로 열리고 내용을 표시한다", async () => {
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

  it("RequestInspector 가 Radix Accordion multiple 을 렌더한다", () => {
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

  it("TableToggle 이 Radix Switch 를 렌더한다", () => {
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

  it("DatePicker 와 CoachMarkTour 가 Radix Popover 기반 으로 마운트된다", () => {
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
});
