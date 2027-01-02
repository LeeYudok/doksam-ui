import { PatternDetail } from "@/components/showcase/pattern-detail"
import { LEDGER_WORKBENCH_SAMPLES } from "@/components/patterns/ledger-workbench-samples"

export default function LedgerWorkbenchPatternsPage() {
  return <PatternDetail slug="ledger-workbench" samples={LEDGER_WORKBENCH_SAMPLES} />
}
