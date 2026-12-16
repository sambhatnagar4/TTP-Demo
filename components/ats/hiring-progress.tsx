"use client"

import { Check, X, Route } from "lucide-react"
import { candidate, type InterviewHistoryItem } from "@/lib/candidate-data"
import { recommendationTone } from "./primitives"
import { cn } from "@/lib/utils"

type StepState = "done" | "current" | "failed" | "upcoming"

type Step = {
  key: string
  label: string
  date?: string
  state: StepState
  detail?: string
  kind: "fixed" | "hr" | "tech" | "final"
  row?: InterviewHistoryItem
}

// Demo dates for the steps before the interviews
const APPLIED_ON = "19 Jul 2026"
const FORM_ON = "19 Jul 2026"
const FINAL_ON = "26 Jul 2026"

const shortRound = (r: string) => (r.startsWith("Technical Round") ? r.replace("Technical Round", "Tech") : r)
const time = (d: string) => new Date(d).getTime() || 0

const rejectStatuses = ["Rejected", "Not Interested", "Did Not Join", "Did Not Appear", "No Openings"]

/** Builds the steps from the real rounds: any number of HR and tech rounds, in date order. */
function buildSteps(rounds: InterviewHistoryItem[]): Step[] {
  const steps: Step[] = [
    { key: "applied", label: "Applied", date: APPLIED_ON, state: "done", detail: `Applied through ${candidate.basics.mode}`, kind: "fixed" },
    { key: "form", label: "Employment Form", date: FORM_ON, state: "done", detail: "Employment form submitted by candidate", kind: "fixed" },
  ]

  const sorted = [...rounds].sort((a, b) => time(a.date) - time(b.date))
  let stopped = false
  for (const r of sorted) {
    const failed = r.status === "Conducted" && recommendationTone(r.recommendation) === "danger"
    const state: StepState = stopped
      ? "upcoming"
      : r.status === "Conducted"
        ? failed
          ? "failed"
          : "done"
        : "current"
    if (failed) stopped = true
    steps.push({
      key: r.id,
      label: shortRound(r.round),
      date: r.date,
      state,
      detail:
        r.status === "Conducted"
          ? `${r.interviewer} · ${r.mode} · ${r.recommendation}`
          : `${r.status}: waiting for ${r.interviewer} to fill the form`,
      kind: r.round === "HR Round" ? "hr" : "tech",
      row: r,
    })
  }

  const pending = sorted.some((r) => r.status !== "Conducted")
  const status = candidate.resumeStatus
  const rejected = stopped || rejectStatuses.includes(status)

  if (rejected) {
    if (!stopped) steps.push({ key: "final", label: status, date: FINAL_ON, state: "failed", kind: "final" })
    return steps
  }

  const shortlisted = !pending && ["Shortlisted", "Offer", "Joined"].includes(status)
  steps.push({
    key: "shortlisted",
    label: "Shortlisted",
    date: shortlisted ? FINAL_ON : undefined,
    state: shortlisted ? "done" : "upcoming",
    kind: "final",
  })
  steps.push({ key: "offer", label: "Offer", state: "upcoming", kind: "final" })
  steps.push({ key: "joined", label: "Joined", state: "upcoming", kind: "final" })

  // the first step that is not done becomes "current"
  if (!steps.some((s) => s.state === "current")) {
    const next = steps.find((s) => s.state === "upcoming")
    if (next) next.state = "current"
  }
  return steps
}

const dotCls: Record<StepState, string> = {
  done: "border-success bg-success text-white",
  current: "border-primary bg-primary/10 text-primary ring-4 ring-primary/15",
  failed: "border-danger bg-danger text-white",
  upcoming: "border-border bg-card text-muted-foreground",
}

export function HiringProgress({
  rounds,
  onOpenRound,
}: {
  rounds: InterviewHistoryItem[]
  onOpenRound: (row: InterviewHistoryItem) => void
}) {
  const steps = buildSteps(rounds)
  const current = steps.find((s) => s.state === "current" || s.state === "failed")

  return (
    <section className="shrink-0 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Route className="size-4 text-primary" />
          Hiring Progress
          <span className="text-[11px] font-normal text-muted-foreground">· built from the rounds below, any number of HR / tech rounds</span>
        </h3>
        {current && (
          <span
            className={cn(
              "rounded-md px-2 py-0.5 text-xs font-semibold",
              current.state === "failed" ? "bg-danger-muted text-danger" : "bg-primary/10 text-primary",
            )}
          >
            {current.state === "failed" ? `Stopped at: ${current.label}` : `Now: ${current.label}`}
          </span>
        )}
      </div>

      <ol className="flex items-start pb-1">
        {steps.map((s, i) => {
          const clickable = !!s.row
          const nextDone = i < steps.length - 1 && steps[i + 1].state !== "upcoming"
          return (
            <li key={s.key} className="group relative flex min-w-0 flex-1 flex-col items-center">
              {/* connector line to the next step */}
              {i < steps.length - 1 && (
                <span
                  className={cn(
                    "absolute left-1/2 top-3.5 h-0.5 w-full",
                    s.state === "done" && nextDone ? "bg-success" : "bg-border",
                  )}
                  aria-hidden
                />
              )}
              <button
                type="button"
                disabled={!clickable}
                onClick={() => s.row && onOpenRound(s.row)}
                className={cn(
                  "relative z-10 flex size-7 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-transform",
                  dotCls[s.state],
                  clickable && "cursor-pointer hover:scale-110",
                )}
                aria-label={s.label}
              >
                {s.state === "done" ? (
                  <Check className="size-3.5" strokeWidth={3} />
                ) : s.state === "failed" ? (
                  <X className="size-3.5" strokeWidth={3} />
                ) : s.state === "current" ? (
                  <span className="size-2 rounded-full bg-primary" />
                ) : null}
              </button>
              <span
                className={cn(
                  "mt-1.5 text-center text-xs font-medium leading-tight",
                  s.state === "upcoming" ? "text-muted-foreground" : "text-foreground",
                  s.kind === "hr" && s.state !== "upcoming" && "text-primary",
                  s.kind === "tech" && s.state !== "upcoming" && "text-violet-700",
                )}
              >
                {s.label}
              </span>
              <span className="text-[10px] text-muted-foreground">{s.date ?? " "}</span>

              {/* hover card */}
              {s.detail && (
                <span className="pointer-events-none absolute top-full z-30 mt-1 hidden w-52 rounded-lg border border-border bg-popover p-2 text-center text-[11px] leading-snug text-popover-foreground shadow-lg group-hover:block">
                  {s.detail}
                  {clickable && <span className="mt-1 block font-medium text-primary">Click to open scorecard</span>}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
