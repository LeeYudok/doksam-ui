import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { MonthSchedule } from "@/components/patterns/month-schedule/month-schedule"

const CATEGORIES = [
  { id: "release", label: "배포", tone: "primary" as const },
  { id: "meeting", label: "회의", tone: "success" as const },
]

const EVENTS = [
  { id: "1", date: "2026-09-22", time: "09:30", title: "주간 점검", categoryId: "meeting" },
  { id: "2", date: "2026-09-22", time: "14:00", title: "릴리즈 준비", categoryId: "release" },
  { id: "3", date: "2026-09-22", time: "16:00", title: "코드 리뷰", categoryId: "meeting" },
  { id: "4", date: "2026-09-22", time: "17:30", title: "QA 확인", categoryId: "release" },
]

describe("MonthSchedule", () => {
  it("renders month heading, overflow indicator, and selected day events", () => {
    render(
      <MonthSchedule
        year={2026}
        month={9}
        selectedDate="2026-09-22"
        today="2026-09-22"
        events={EVENTS}
        categories={CATEGORIES}
        onSelectDate={() => {}}
      />,
    )

    expect(screen.getByRole("heading", { name: "2026-09" })).toBeInTheDocument()
    expect(screen.getByText("+1")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: /9월 22일/ })).toBeInTheDocument()
    expect(screen.getByText("QA 확인")).toBeInTheDocument()
  })

  it("calls onSelectDate, onMonthChange, and onToday", () => {
    const onSelectDate = vi.fn()
    const onMonthChange = vi.fn()
    const onToday = vi.fn()
    render(
      <MonthSchedule
        year={2026}
        month={9}
        selectedDate="2026-09-22"
        today="2026-09-22"
        events={EVENTS}
        onSelectDate={onSelectDate}
        onMonthChange={onMonthChange}
        onToday={onToday}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /2026-09-25/ }))
    expect(onSelectDate).toHaveBeenCalledWith("2026-09-25")

    fireEvent.click(screen.getByRole("button", { name: "다음 달" }))
    expect(onMonthChange).toHaveBeenCalledWith(2026, 10)

    fireEvent.click(screen.getByRole("button", { name: "이전 달" }))
    expect(onMonthChange).toHaveBeenCalledWith(2026, 8)

    fireEvent.click(screen.getByRole("button", { name: "오늘" }))
    expect(onToday).toHaveBeenCalledTimes(1)
  })

  it("shows emptyLabel when selected day has no events", () => {
    render(
      <MonthSchedule
        year={2026}
        month={9}
        selectedDate="2026-09-10"
        today="2026-09-22"
        events={EVENTS}
        emptyLabel="일정이 비어 있습니다."
        onSelectDate={() => {}}
      />,
    )

    expect(screen.getByText("일정이 비어 있습니다.")).toBeInTheDocument()
  })
})
