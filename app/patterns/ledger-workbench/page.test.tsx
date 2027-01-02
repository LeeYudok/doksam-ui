import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import LedgerWorkbenchPatternsPage from "@/app/patterns/ledger-workbench/page"
import { LEDGER_WORKBENCH_SAMPLES } from "@/components/patterns/ledger-workbench-samples"

describe("LedgerWorkbenchPatternsPage", () => {
  it("renders the page heading from the pattern registry", () => {
    render(<LedgerWorkbenchPatternsPage />)
    expect(screen.getByRole("heading", { level: 1, name: "장부 워크벤치" })).toBeInTheDocument()
  })

  it("renders every sample as a numbered section", () => {
    render(<LedgerWorkbenchPatternsPage />)
    for (const sample of LEDGER_WORKBENCH_SAMPLES) {
      expect(screen.getByRole("heading", { level: 2, name: sample.title })).toBeInTheDocument()
      expect(screen.getByText(`#${sample.num}`)).toBeInTheDocument()
    }
  })

  it("renders 2 samples", () => {
    render(<LedgerWorkbenchPatternsPage />)
    expect(LEDGER_WORKBENCH_SAMPLES.length).toBe(2)
  })
})
