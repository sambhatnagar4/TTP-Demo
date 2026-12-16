"use client"

import { useState } from "react"
import {
  Plus,
  GitCompare,
  CornerUpRight,
  CalendarPlus,
  CheckCircle2,
  UserCheck,
  Code2,
  User,
  Pin,
  Clock,
  Video,
  Target,
  Eye,
} from "lucide-react"
import {
  notes,
  followUps,
  callbacks,
} from "@/lib/candidate-data"
import { ToneBadge, recommendationTone } from "./primitives"
import { ForwardModal, CallbackModal, type ForwardData, type CallbackData } from "./action-modals"
import type { InterviewHistoryItem, Callback, TechScorecard } from "@/lib/candidate-data"
import { techScorecards, emptyTechScorecard } from "@/lib/candidate-data"
import { TechScorecardModal } from "./tech-scorecard-modal"
import { cn } from "@/lib/utils"

type Tab = "history" | "notes" | "followups" | "callbacks"

const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })

const fmtTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  return `${String(((h + 11) % 12) + 1).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`
}

const actionBtn =
  "flex items-center gap-1.5 rounded-lg bg-primary/10 px-3.5 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/15"

export function DetailTabs({
  onAddScorecard,
  onViewRound,
  hrDecision,
  history,
  setHistory,
  techRow,
  setTechRow,
  className,
}: {
  onAddScorecard: () => void
  onViewRound: (row: InterviewHistoryItem) => void
  hrDecision: string
  history: InterviewHistoryItem[]
  setHistory: React.Dispatch<React.SetStateAction<InterviewHistoryItem[]>>
  techRow: InterviewHistoryItem | null
  setTechRow: (row: InterviewHistoryItem | null) => void
  className?: string
}) {
  const [active, setActive] = useState<Tab>("history")
  const [callbackList, setCallbackList] = useState<Callback[]>(callbacks)
  const [modal, setModal] = useState<"forward" | "callback" | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [techCards, setTechCards] = useState<Record<string, TechScorecard>>(techScorecards)

  const viewRow = onViewRound

  const submitTech = (d: TechScorecard) => {
    if (!techRow) return
    const filled = { ...d, filledOn: new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) }
    setTechCards((c) => ({ ...c, [techRow.id]: filled }))
    setHistory((h) =>
      h.map((r) =>
        r.id === techRow.id && d.recommendation ? { ...r, status: "Conducted", recommendation: d.recommendation } : r,
      ),
    )
    showToast(`${techRow.round} scorecard submitted by ${techRow.interviewer}`)
    setTechRow(null)
  }

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const saveForward = (d: ForwardData) => {
    setHistory((h) => [
      {
        id: String(Date.now()),
        date: fmtDate(d.date),
        interviewer: d.interviewer,
        mode: d.mode,
        recommendation: "Needs Further Evaluation",
        round: `Technical Round ${h.filter((x) => x.round.startsWith("Technical")).length + 1}`,
        status: "Forwarded",
      },
      ...h,
    ])
    setModal(null)
    setActive("history")
    showToast(`Candidate forwarded to ${d.interviewer}`)
  }

  const saveCallback = (d: CallbackData) => {
    setCallbackList((c) => [
      {
        id: String(Date.now()),
        date: fmtDate(d.date),
        time: fmtTime(d.time),
        interviewer: d.interviewer,
        mode: d.mode || "-",
        purpose: d.purpose,
        status: "warning",
        statusLabel: "Pending",
      },
      ...c,
    ])
    setModal(null)
    setActive("callbacks")
    showToast(`Callback scheduled for ${fmtDate(d.date)}, ${fmtTime(d.time)}`)
  }

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "history", label: "Interview Scorecard", count: history.length },
    { id: "notes", label: "Notes", count: notes.length },
    { id: "followups", label: "Follow-ups", count: followUps.length },
    { id: "callbacks", label: "Callbacks", count: callbackList.length },
  ]

  return (
    <section className={cn("relative flex min-h-0 flex-col rounded-xl border border-border bg-card shadow-sm", className)}>
      {/* Action buttons, same three as the live site */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-b border-border px-3 py-2.5">
        <button className="mr-auto flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted">
          <GitCompare className="size-3.5" /> Compare
        </button>
        {/* Kept as it is on the live website: no new design, so inactive in this demo */}
        <button type="button" className={actionBtn}>
          <Plus className="size-4" /> Schedule Callback
        </button>
        <button onClick={() => setModal("forward")} className={actionBtn}>
          <CornerUpRight className="size-4" /> Forward
        </button>
        <button onClick={onAddScorecard} className={actionBtn}>
          <Plus className="size-4" /> Interview Scorecard
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3">
        <div className="flex flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={cn(
                "flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                active === t.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              {t.count !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[10px] font-semibold leading-4",
                    active === t.id ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {active === "history" && (
          <InterviewHistory
            items={history.map((r) =>
              r.round === "HR Round" ? { ...r, recommendation: hrDecision as InterviewHistoryItem["recommendation"] } : r,
            )}
            onView={viewRow}
          />
        )}
        {active === "notes" && <NotesTab />}
        {active === "followups" && <FollowUpsTab />}
        {active === "callbacks" && <CallbacksTab items={callbackList} />}
      </div>

      {toast && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background shadow-lg">
          <CheckCircle2 className="size-4 text-success" />
          {toast}
        </div>
      )}

      {modal === "forward" && <ForwardModal onClose={() => setModal(null)} onSave={saveForward} />}
      {techRow && (
        <TechScorecardModal
          key={techRow.id}
          row={techRow}
          data={techCards[techRow.id] ?? emptyTechScorecard()}
          onClose={() => setTechRow(null)}
          onSubmit={techCards[techRow.id] ? undefined : submitTech}
        />
      )}
    </section>
  )
}

function InterviewHistory({ items, onView }: { items: InterviewHistoryItem[]; onView: (row: InterviewHistoryItem) => void }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      {/* header row */}
      <div className="hidden grid-cols-[1.3fr_1.6fr_1fr_1fr_1.6fr_1.5fr_auto] items-center gap-3 border-b border-border bg-muted/40 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:grid">
        <span>Date</span>
        <span>Interviewer</span>
        <span>Mode</span>
        <span>Status</span>
        <span>Recommendation</span>
        <span>Round</span>
        <span className="text-right">Action</span>
      </div>
      <ul className="divide-y divide-border">
        {items.map((it) => (
          <li
            key={it.id}
            className="grid grid-cols-2 items-center gap-x-3 gap-y-2 px-3 py-2 text-sm hover:bg-muted/30 lg:grid-cols-[1.3fr_1.6fr_1fr_1fr_1.6fr_1.5fr_auto]"
          >
            <span className="font-medium text-foreground">{it.date}</span>
            <span className="flex items-center gap-1.5 text-foreground">
              <User className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{it.interviewer}</span>
            </span>
            <span className="text-muted-foreground">{it.mode}</span>
            <span>
              <ToneBadge
                tone={
                  it.status === "Conducted"
                    ? "success"
                    : it.status === "Scheduled" || it.status === "Forwarded"
                      ? "info"
                      : "danger"
                }
              >
                {it.status}
              </ToneBadge>
            </span>
            <span>
              <ToneBadge tone={recommendationTone(it.recommendation)}>{it.recommendation}</ToneBadge>
            </span>
            <span>
              <RoundBadge round={it.round} />
            </span>
            <span className="col-span-2 flex justify-end lg:col-span-1">
              <button
                onClick={() => onView(it)}
                className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/10"
              >
                <Eye className="size-3.5" /> View
              </button>
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <RoundBadge round="HR Round" /> filled through the Interview Scorecard on this page
        </span>
        <span className="flex items-center gap-1.5">
          <RoundBadge round="Technical Round 1" /> numbered in the order the tech form link was sent on Outlook
        </span>
      </div>
    </div>
  )
}

function RoundBadge({ round }: { round: string }) {
  const isHr = round === "HR Round"
  const Icon = isHr ? UserCheck : Code2
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium",
        isHr ? "border-primary/25 bg-primary/10 text-primary" : "border-violet-200 bg-violet-50 text-violet-700",
      )}
    >
      <Icon className="size-3" />
      {round}
    </span>
  )
}

function NotesTab() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {notes.map((n) => (
        <article
          key={n.id}
          className={cn(
            "relative rounded-lg border p-3 shadow-sm",
            n.pinned ? "border-warning/40 bg-warning-muted/40" : "border-border bg-card",
          )}
        >
          <div className="mb-2 flex items-center justify-between">
            <ToneBadge tone={n.priority}>{n.priorityLabel}</ToneBadge>
            <Pin
              className={cn(
                "size-4",
                n.pinned ? "fill-warning text-warning" : "text-muted-foreground",
              )}
            />
          </div>
          <p className="text-sm leading-relaxed text-foreground">{n.content}</p>
          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{n.author}</span>
            <span>{n.date}</span>
          </div>
        </article>
      ))}
    </div>
  )
}

function FollowUpsTab() {
  return (
    <div className="space-y-2.5">
      {followUps.map((f) => (
        <div key={f.id} className="rounded-lg border border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Clock className="size-4 text-primary" />
              {f.date}
            </span>
            <ToneBadge tone={f.status}>{f.statusLabel}</ToneBadge>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
            <Field label="Mode" value={f.mode} />
            <Field label="Assigned To" value={f.assignedTo} />
            <Field label="Reminder" value={f.reminder} />
            <Field label="Outcome" value={f.outcome} />
          </div>
        </div>
      ))}
    </div>
  )
}

function CallbacksTab({ items }: { items: Callback[] }) {
  return (
    <div className="space-y-2.5">
      {items.map((c) => (
        <div key={c.id} className="rounded-lg border border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <CalendarPlus className="size-4 text-primary" />
              {c.date} · {c.time}
            </span>
            <ToneBadge tone={c.status}>{c.statusLabel}</ToneBadge>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
            <Field label="Interviewer" value={c.interviewer} icon={User} />
            <Field label="Mode" value={c.mode} icon={Video} />
            <Field label="Purpose" value={c.purpose} icon={Target} />
          </div>
        </div>
      ))}
    </div>
  )
}

function Field({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon?: React.ComponentType<{ className?: string }>
}) {
  return (
    <div>
      <p className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
        {Icon && <Icon className="size-3" />}
        {label}
      </p>
      <p className="mt-0.5 text-sm text-foreground">{value}</p>
    </div>
  )
}
