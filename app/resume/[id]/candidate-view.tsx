"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Search, Mail, ChevronRight, ArrowLeft, Info } from "lucide-react"
import { resumeRows } from "@/lib/resume-list-data"
import { Sidebar } from "@/components/ats/sidebar"
import { TopBar } from "@/components/ats/top-bar"
import { CandidateHeader } from "@/components/ats/candidate-header"
import { ActivityPanel } from "@/components/ats/activity-panel"
import { HrQuickSummary } from "@/components/ats/hr-cards"
import { DetailTabs } from "@/components/ats/detail-tabs"
import { ScorecardModal } from "@/components/ats/scorecard-modal"
import { HrScorecardView } from "@/components/ats/hr-scorecard-view"
import { HiringProgress } from "@/components/ats/hiring-progress"
import {
  initialHrScorecard,
  buildQuickSummary,
  interviewHistory,
  type HrScorecardRecord,
  type InterviewHistoryItem,
} from "@/lib/candidate-data"

export default function CandidateView() {
  const { id } = useParams<{ id: string }>()
  const listRow = resumeRows.find((r) => r.id === id)
  const isSample = id !== "anekant"
  const [modalOpen, setModalOpen] = useState(false)
  const [hrViewOpen, setHrViewOpen] = useState(false)
  const [hrRecord, setHrRecord] = useState<HrScorecardRecord>(initialHrScorecard)
  const [justUpdated, setJustUpdated] = useState(false)
  const [history, setHistory] = useState<InterviewHistoryItem[]>(interviewHistory)
  const [techRow, setTechRow] = useState<InterviewHistoryItem | null>(null)
  const hrAnswers = hrRecord.answers
  const recommendation = hrRecord.decision

  // HR round recommendation always follows the saved HR scorecard
  const rounds = history.map((r) =>
    r.round === "HR Round" ? { ...r, recommendation: recommendation as InterviewHistoryItem["recommendation"] } : r,
  )

  const openRound = (row: InterviewHistoryItem) => {
    if (row.round === "HR Round") setHrViewOpen(true)
    else setTechRow(row)
  }

  const saveScorecard = (record: HrScorecardRecord) => {
    setHrRecord(record)
    setModalOpen(false)
    setJustUpdated(true)
    setTimeout(() => setJustUpdated(false), 2000)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />

        {/* Sub-header: title + breadcrumb + search + email */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-2.5">
          <div className="flex items-center gap-3">
            <Link
              href="/resume"
              aria-label="Back to Resume list"
              className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-primary"
            >
              <ArrowLeft className="size-4" />
            </Link>
          <div>
            <h1 className="text-base font-medium text-foreground">Candidate Details</h1>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Home</span>
              <ChevronRight className="size-3" />
              <Link href="/resume" className="hover:text-primary">Resume</Link>
              <ChevronRight className="size-3" />
              <span className="text-foreground">Candidate Details</span>
            </div>
          </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="Search Candidate..."
                className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>
            <button className="flex items-center gap-1.5 rounded-lg border border-transparent bg-primary/5 px-3 py-2 text-sm font-normal text-primary hover:bg-primary/10">
              <Mail className="size-4" />
              Email
            </button>
          </div>
        </div>

        <main className="flex min-h-0 flex-1 gap-4 overflow-hidden p-4">
          {/* Left / main column */}
          <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
            {isSample && (
              <div className="flex shrink-0 items-center gap-2 rounded-lg border border-transparent bg-info-muted px-3 py-2 text-xs text-info">
                <Info className="size-4 shrink-0" />
                <span>
                  Demo: only one full profile is built, so <b>{listRow?.name ?? "this candidate"}</b> opens the sample
                  profile of Anekant Jain. In the real app every candidate opens their own data.
                </span>
              </div>
            )}
            <CandidateHeader />
            <HiringProgress rounds={rounds} onOpenRound={openRound} />
            <HrQuickSummary
              items={buildQuickSummary(hrAnswers)}
              recommendation={recommendation}
              justUpdated={justUpdated}
            />
            <DetailTabs
              className="min-h-[340px] shrink-0"
              onAddScorecard={() => setModalOpen(true)}
              onViewRound={openRound}
              hrDecision={recommendation}
              history={history}
              setHistory={setHistory}
              techRow={techRow}
              setTechRow={setTechRow}
            />
          </div>

          {/* Right activity column */}
          <ActivityPanel />
        </main>
      </div>

      <ScorecardModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        record={hrRecord}
        onSave={saveScorecard}
      />
      {hrViewOpen && (
        <HrScorecardView
          record={hrRecord}
          onClose={() => setHrViewOpen(false)}
          onEdit={() => {
            setHrViewOpen(false)
            setModalOpen(true)
          }}
        />
      )}
    </div>
  )
}
