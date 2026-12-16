import { resumeRows } from "@/lib/resume-list-data"
import CandidateView from "./candidate-view"

// Static export (GitHub Pages): build one page per sample candidate.
export const dynamicParams = false

export function generateStaticParams() {
  return resumeRows.map((r) => ({ id: r.id }))
}

export default function Page() {
  return <CandidateView />
}
