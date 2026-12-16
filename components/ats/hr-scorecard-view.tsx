"use client"

import {
  X,
  UserCheck,
  CheckCircle2,
  CalendarDays,
  MessagesSquare,
  ClipboardCheck,
  MessageCircleQuestion,
  Gavel,
  StickyNote,
  Pencil,
} from "lucide-react"
import {
  candidate,
  communicationLabels,
  hrQuestionList,
  negotiableNote,
  type HrScorecardRecord,
  type Tone,
} from "@/lib/candidate-data"
import { ToneBadge, Stars, recommendationTone } from "./primitives"

const fmtDate = (iso: string) =>
  iso
    ? new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "-"

const rankingTone = (r: string): Tone =>
  r === "Excellent" || r === "Good" ? "success" : r === "Average" ? "warning" : r ? "danger" : "neutral"

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  children: React.ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="flex items-center gap-2 bg-muted/50 px-4 py-2.5 text-sm font-medium text-foreground">
        <Icon className="size-4 text-primary" />
        {title}
      </div>
      <div className="border-t border-border p-4">{children}</div>
    </div>
  )
}

function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-normal uppercase tracking-wide text-muted-foreground">{k}</p>
      <div className="mt-0.5 text-sm font-medium text-foreground">{v || "-"}</div>
    </div>
  )
}

function QA({ q, a, wide }: { q: string; a: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <p className="text-xs font-normal text-muted-foreground">{q}</p>
      <div className="mt-0.5 text-sm text-foreground">{a || <span className="text-muted-foreground">-</span>}</div>
    </div>
  )
}

export function HrScorecardView({
  record,
  onClose,
  onEdit,
}: {
  record: HrScorecardRecord
  onClose: () => void
  onEdit: () => void
}) {
  const a = record.answers
  const lpa = (v: string) => (v ? `${v} LPA` : "")
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col rounded-xl border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="flex flex-wrap items-center gap-2 text-base font-medium text-foreground">
            Interview Scorecard <span className="text-primary">( {candidate.name} )</span>
            <span className="inline-flex items-center gap-1 rounded-md border border-transparent bg-primary/10 px-2 py-0.5 text-xs font-normal text-primary">
              <UserCheck className="size-3" />
              HR Round
            </span>
          </h2>
          <button onClick={onClose} className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          <div className="flex items-center gap-2 rounded-lg bg-success-muted px-3 py-2 text-xs text-success">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>
              Filled by <b>{record.conductedBy}</b> (HR) through the Interview Scorecard · {record.filledOn}
            </span>
          </div>

          <Section title="Interview Details" icon={CalendarDays}>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <KV k="Conducted By" v={record.conductedBy} />
              <KV k="Interview Date" v={fmtDate(record.interviewDate)} />
              <KV k="Interview Mode" v={record.interviewMode} />
              <KV k="Referred By" v={record.referredBy} />
              <KV k="Joining Date" v={fmtDate(record.joiningDate)} />
            </div>
          </Section>

          <Section title="HR Questions" icon={MessagesSquare}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <QA q="What is your current designation?" a={a.designation} />
              <QA q="Which company are you working in right now?" a={a.company} />
              <QA q="How much total work experience do you have?" a={a.experience} />
              <QA
                q="What is your notice period?"
                a={a.noticePeriod && negotiableNote(a) ? `${a.noticePeriod} · ${negotiableNote(a)}` : a.noticePeriod}
              />
              <QA q="Where do you live right now?" a={a.currentLocation} />
              <QA q="What is your native place?" a={a.nativePlace} />
              <QA q="Are you willing to relocate to Jodhpur?" a={a.relocate} />
              <QA q="What was your last salary (per month)?" a={a.lastSalary ? `₹ ${Number(a.lastSalary).toLocaleString("en-IN")}` : ""} />
              <QA q="What is your current/last CTC?" a={lpa(a.currentCtc)} />
              <QA q="What is your expected CTC?" a={lpa(a.expectedCtc)} />
              <QA q="How did you hear about this job?" a={a.reference} />
              <QA q="What is your father's occupation?" a={a.fatherOccupation} />
              <QA
                q="HR rating: communication"
                a={
                  a.communication ? (
                    <span className="flex items-center gap-1.5">
                      <Stars score={a.communication} size={13} />
                      <span>{communicationLabels[a.communication]}</span>
                    </span>
                  ) : (
                    ""
                  )
                }
              />
              <QA q="Why do you want to switch your job?" a={a.reasonForSwitch} wide />
            </div>
          </Section>

          <Section title="HR Assessment" icon={ClipboardCheck}>
            {record.assessment.length ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <div className="grid grid-cols-[1.3fr_1fr_1.8fr] gap-3 border-b border-border bg-muted/40 px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  <span>Category</span>
                  <span>Ranking</span>
                  <span>Comment</span>
                </div>
                <ul className="divide-y divide-border">
                  {record.assessment.map((r) => (
                    <li key={r.id} className="grid grid-cols-[1.3fr_1fr_1.8fr] items-center gap-3 px-3 py-2 text-sm">
                      <span className="font-normal text-foreground">{r.category}</span>
                      <span>
                        <ToneBadge tone={rankingTone(r.ranking)}>{r.ranking || "-"}</ToneBadge>
                      </span>
                      <span className="text-muted-foreground">{r.comment || "-"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No assessment added.</p>
            )}
          </Section>

          <Section title="Interview Questions Summary" icon={MessageCircleQuestion}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {hrQuestionList.map((q) => (
                <QA key={q} q={q} a={record.questionAnswers[q]} />
              ))}
            </div>
          </Section>

          <Section title="Hiring Recommendation" icon={Gavel}>
            <ToneBadge tone={recommendationTone(record.decision)}>{record.decision}</ToneBadge>
          </Section>

          <Section title="Final HR Remarks" icon={StickyNote}>
            <p className="text-sm leading-relaxed text-foreground">{record.remarks || "-"}</p>
          </Section>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border px-5 py-4">
          <p className="text-xs text-muted-foreground">Read only. Click Edit to change the HR scorecard.</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm font-normal text-foreground hover:bg-muted">
              Close
            </button>
            <button
              onClick={onEdit}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-normal text-primary-foreground hover:bg-primary/90"
            >
              <Pencil className="size-3.5" /> Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
