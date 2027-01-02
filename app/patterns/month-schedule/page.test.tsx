import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import MonthSchedulePatternsPage from "@/app/patterns/month-schedule/page"
import { MONTH_SCHEDULE_SAMPLES } from "@/components/patterns/month-schedule-samples"

describe("MonthSchedulePatternsPage", () => {
  it("renders the page heading from the pattern registry", () => {
    render(<MonthSchedulePatternsPage />)
    expect(screen.getByRole("heading", { level: 1, name: "월간 일정 · 우측 상세" })).toBeInTheDocument()
  })

  it("renders every sample as a numbered section", () => {
    render(<MonthSchedulePatternsPage />)
    for (const sample of MONTH_SCHEDULE_SAMPLES) {
      expect(screen.getByRole("heading", { level: 2, name: sample.title })).toBeInTheDocument()
      expect(screen.getByText(`#${sample.num}`)).toBeInTheDocument()
    }
  })

  it("renders 2 samples", () => {
    render(<MonthSchedulePatternsPage />)
    expect(MONTH_SCHEDULE_SAMPLES.length).toBe(2)
  })
})
