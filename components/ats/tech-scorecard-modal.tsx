"use client"

import { useState } from "react"
import { X, Star, Code2, Mail, CheckCircle2, Clock } from "lucide-react"
import {
  candidate,
  techRatingLabels,
  type InterviewHistoryItem,
  type TechScorecard,
  type Recommendation,
} from "@/lib/candidate-data"
import { ToneBadge, recommendationTone } from "./primitives"
import { cn } from "@/lib/utils"

const techDecisions: Recommendation[] = [
  "Strongly Recommended",
  "Recommended",
  "Needs Further Evaluation",
  "Not Recommended",
]

const areaCls =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{children}</h4>
}

function StarPicker({ value, onChange, readOnly }: { value: number; onChange?: (n: number) => void; readOnly?: boolean }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  return (
    <div className="flex items-center gap-2" onMouseLeave={() => setHover(0)}>
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            disabled={readOnly}
            onMouseEnter={() => !readOnly && setHover(n)}
            onClick={() => onChange?.(n)}
            aria-label={`${n} star`}
            className={cn(!readOnly && "cursor-pointer")}
          >
            <Star className={cn("size-4", n <= shown ? "fill-warning text-warning" : "fill-muted text-border")} />
          </button>
        ))}
      </div>
      <span className="w-24 text-xs text-muted-foreground">{techRatingLabels[shown] || "Not rated"}</span>
    </div>
  )
}

function ReadText({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm leading-relaxed text-foreground">
      {children || <span className="text-muted-foreground">-</span>}
    </p>
  )
}

export function TechScorecardModal({
  row,
  data,
  onClose,
  onSubmit,
}: {
  row: InterviewHistoryItem
  data: TechScorecard
  onClose: () => void
  /** given only when the form is still to be filled */
  onSubmit?: (d: TechScorecard) => void
}) {
  const readOnly = !onSubmit
  const [d, setD] = useState<TechScorecard>(data)
  const set = <K extends keyof TechScorecard>(k: K, v: TechScorecard[K]) => setD((x) => ({ ...x, [k]: v }))
  const setSkill = (i: number, patch: Partial<TechScorecard["skills"][number]>) =>
    setD((x) => ({ ...x, skills: x.skills.map((s, j) => (j === i ? { ...s, ...patch } : s)) }))

  const rated = d.skills.filter((s) => s.rating > 0)
  const overall = rated.length ? rated.reduce((a, s) => a + s.rating, 0) / rated.length : 0
  const canSubmit = rated.length === d.skills.length && !!d.recommendation

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col rounded-xl border border-border bg-card shadow-xl">
        {/* header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="flex flex-wrap items-center gap-2 text-base font-semibold text-foreground">
            Technical Interview Scorecard <span className="text-primary">( {candidate.name} )</span>
            <span className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">
              <Code2 className="size-3" />
              {row.round}
            </span>
          </h2>
          <button onClick={onClose} className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* source banner */}
          <div
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-xs",
              readOnly ? "bg-success-muted text-success" : "bg-info-muted text-info",
            )}
          >
            {readOnly ? <CheckCircle2 className="size-4 shrink-0" /> : <Mail className="size-4 shrink-0" />}
            {readOnly ? (
              <span>
                Filled by <b>{row.interviewer}</b> through the form link sent on Outlook · {d.filledOn}
              </span>
            ) : (
              <span>
                Form link sent to <b>{row.interviewer}</b> on Outlook. This is what the interviewer sees and fills.
              </span>
            )}
          </div>

          {/* interview info + overall score */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(4,1fr)_auto]">
            {[
              ["Interviewer", row.interviewer],
              ["Date", row.date],
              ["Mode", row.mode],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{k}</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{v}</p>
              </div>
            ))}
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Duration</p>
              {readOnly ? (
                <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-foreground">
                  <Clock className="size-3.5 text-muted-foreground" />
                  {d.duration || "-"}
                </p>
              ) : (
                <input
                  value={d.duration}
                  onChange={(e) => set("duration", e.target.value)}
                  placeholder="e.g. 45 min"
                  className="mt-0.5 h-8 w-full rounded-lg border border-input bg-background px-2 text-sm focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              )}
            </div>
            <div className="col-span-2 flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-2 sm:col-span-1">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Overall</p>
                <p className="text-2xl font-bold leading-none text-foreground">
                  {overall ? overall.toFixed(1) : "-"}
                  <span className="text-sm font-medium text-muted-foreground"> / 5</span>
                </p>
              </div>
            </div>
          </div>

          {/* topics */}
          <div>
            <SectionTitle>Topics / Questions Covered</SectionTitle>
            {readOnly ? (
              <ReadText>{d.topics}</ReadText>
            ) : (
              <textarea rows={2} value={d.topics} onChange={(e) => set("topics", e.target.value)} placeholder="What did you ask the candidate?" className={areaCls} />
            )}
          </div>

          {/* skills */}
          <div>
            <SectionTitle>Skill Ratings</SectionTitle>
            <div className="overflow-hidden rounded-lg border border-border">
              <div className="hidden grid-cols-[1.3fr_1.2fr_1.8fr] gap-3 border-b border-border bg-muted/40 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground sm:grid">
                <span>Skill</span>
                <span>Rating</span>
                <span>Comment</span>
              </div>
              <ul className="divide-y divide-border">
                {d.skills.map((s, i) => (
                  <li key={s.skill} className="grid grid-cols-1 items-center gap-2 px-3 py-2 sm:grid-cols-[1.3fr_1.2fr_1.8fr] sm:gap-3">
                    <span className="text-sm font-medium text-foreground">{s.skill}</span>
                    <StarPicker value={s.rating} readOnly={readOnly} onChange={(n) => setSkill(i, { rating: n })} />
                    {readOnly ? (
                      <span className="text-sm text-muted-foreground">{s.comment || "-"}</span>
                    ) : (
                      <input
                        value={s.comment}
                        onChange={(e) => setSkill(i, { comment: e.target.value })}
                        placeholder="Add Comment"
                        className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
                      />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* strengths / improve */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <SectionTitle>Strengths</SectionTitle>
              {readOnly ? (
                <ReadText>{d.strengths}</ReadText>
              ) : (
                <textarea rows={2} value={d.strengths} onChange={(e) => set("strengths", e.target.value)} placeholder="What was good?" className={areaCls} />
              )}
            </div>
            <div>
              <SectionTitle>Areas to Improve</SectionTitle>
              {readOnly ? (
                <ReadText>{d.improve}</ReadText>
              ) : (
                <textarea rows={2} value={d.improve} onChange={(e) => set("improve", e.target.value)} placeholder="What was missing?" className={areaCls} />
              )}
            </div>
          </div>

          {/* recommendation */}
          <div>
            <SectionTitle>Recommendation</SectionTitle>
            {readOnly ? (
              d.recommendation ? <ToneBadge tone={recommendationTone(d.recommendation)}>{d.recommendation}</ToneBadge> : <ReadText>{""}</ReadText>
            ) : (
              <div className="flex flex-wrap gap-2">
                {techDecisions.map((r) => {
                  const tone = recommendationTone(r)
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => set("recommendation", r)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                        d.recommendation === r
                          ? tone === "success"
                            ? "border-success bg-success-muted text-success"
                            : tone === "warning"
                              ? "border-warning bg-warning-muted text-warning-foreground"
                              : "border-danger bg-danger-muted text-danger"
                          : "border-border text-muted-foreground hover:bg-muted",
                      )}
                    >
                      {r}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* remarks */}
          <div>
            <SectionTitle>Remarks</SectionTitle>
            {readOnly ? (
              <ReadText>{d.remarks}</ReadText>
            ) : (
              <textarea rows={2} value={d.remarks} onChange={(e) => set("remarks", e.target.value)} placeholder="Add Remark" className={areaCls} />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border px-5 py-4">
          <p className="text-xs text-muted-foreground">
            {readOnly ? "Read only. Filled by the technical interviewer." : "Rate every skill and pick a recommendation to submit."}
          </p>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
              {readOnly ? "Close" : "Cancel"}
            </button>
            {!readOnly && (
              <button
                onClick={() => onSubmit?.(d)}
                disabled={!canSubmit}
                className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Submit
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
