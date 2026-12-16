"use client"

import {
  XCircle,
  Mail,
  CheckCircle2,
  Phone,
  CalendarClock,
  Voicemail,
  Pencil,
  BadgeCheck,
  CornerUpRight,
} from "lucide-react"
import { activities, candidate, type Activity } from "@/lib/candidate-data"
import { cn } from "@/lib/utils"

const iconMap = {
  rejected: { Icon: XCircle, cls: "bg-danger-muted text-danger" },
  shortlisted: { Icon: BadgeCheck, cls: "bg-success-muted text-success" },
  email: { Icon: Mail, cls: "bg-info-muted text-info" },
  conducted: { Icon: CheckCircle2, cls: "bg-success-muted text-success" },
  forwarded: { Icon: CornerUpRight, cls: "bg-violet-50 text-violet-700" },
  call: { Icon: Phone, cls: "bg-info-muted text-info" },
  scheduled: { Icon: CalendarClock, cls: "bg-warning-muted text-warning-foreground" },
} as const

const statusChip = (s: string) =>
  ["Shortlisted", "Submitted", "Acknowledge"].includes(s)
    ? "bg-success-muted text-success"
    : ["Rejected", "Not Interested", "Did Not Join", "Did Not Appear"].includes(s)
      ? "bg-danger-muted text-danger"
      : "bg-warning-muted text-warning-foreground"

function ActivityRow({ item, last }: { item: Activity; last: boolean }) {
  const { Icon, cls } = iconMap[item.type]
  return (
    <li className="relative flex gap-3 pb-5">
      {!last && <span className="absolute left-4 top-9 h-full w-px bg-border" aria-hidden />}
      <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", cls)}>
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm">
            <span className="font-semibold text-foreground">{item.title}</span>{" "}
            <span className="text-muted-foreground">{item.timestamp}</span>
          </p>
          {item.round && (
            <span
              className={cn(
                "shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-medium",
                item.round === "HR Round"
                  ? "border-primary/25 bg-primary/10 text-primary"
                  : "border-violet-200 bg-violet-50 text-violet-700",
              )}
            >
              {item.round}
            </span>
          )}
          {item.type === "scheduled" && (
            <button className="text-muted-foreground hover:text-primary">
              <Pencil className="size-3.5" />
              <span className="sr-only">Edit</span>
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          By <span className="font-medium text-foreground">{item.by}</span>
        </p>
        {item.lines && (
          <div className="mt-1.5 space-y-0.5">
            {item.lines.map((l) => (
              <p key={l.label} className="text-xs text-muted-foreground">
                {l.label} : <span className="font-medium text-foreground">{l.value}</span>
              </p>
            ))}
          </div>
        )}
        {item.remark && (
          <p className="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
            <span>
              Remarks : <span className="text-foreground">{item.remark}</span>
            </span>
            {item.type === "call" && <Voicemail className="mt-0.5 size-3.5 shrink-0 text-info" />}
          </p>
        )}
      </div>
    </li>
  )
}

export function ActivityPanel() {
  return (
    <aside className="flex w-full min-h-0 flex-col rounded-xl border border-border bg-card shadow-sm xl:w-96 xl:shrink-0">
      <div className="flex items-start justify-between border-b border-border p-4">
        <h2 className="text-base font-semibold text-foreground">Activity</h2>
        <div className="flex gap-5 text-right">
          <div>
            <p className="text-[11px] font-medium text-muted-foreground">Interview Status</p>
            <span className="mt-1 inline-flex rounded-md bg-success-muted px-2 py-0.5 text-xs font-semibold text-success">
              {candidate.interviewStatus}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-medium text-muted-foreground">Resume Status</p>
            <span className={cn("mt-1 inline-flex rounded-md px-2 py-0.5 text-xs font-semibold", statusChip(candidate.resumeStatus))}>
              {candidate.resumeStatus}
            </span>
          </div>
        </div>
      </div>
      <ol className="min-h-0 flex-1 overflow-y-auto p-4">
        {activities.map((item, i) => (
          <ActivityRow key={item.id} item={item} last={i === activities.length - 1} />
        ))}
      </ol>
    </aside>
  )
}
