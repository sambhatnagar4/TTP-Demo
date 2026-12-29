"use client"

import { cn } from "@/lib/utils"
import type { Employee } from "@/lib/privileges-data"
import { SHIFT, fmtHrs, fmtTime, gradeOf, insightsOf, type Grade, type Period, type Summary } from "@/lib/attendance-data"
import { Avatar } from "@/components/privileges/ui"
import { GradeChip } from "./charts"

type R = { e: Employee; s: Summary }

const gradeBg: Record<Grade, string> = { A: "bg-success", B: "bg-primary", C: "bg-warning", D: "bg-danger" }
const dd = (n: number) => `${n} ${n === 1 ? "day" : "days"}`
const grades: Grade[] = ["A", "B", "C", "D"]

function Card({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col rounded-xl bg-card px-4 py-3", className)}>
      <p className="text-xs text-muted-foreground">{title}</p>
      {children}
    </div>
  )
}

/** "Most late: Name · 7 days" line that opens that person's report */
function Most({ label, r, value, onOpen }: { label: string; r?: R; value: string; onOpen: (id: string) => void }) {
  if (!r) return <p className="mt-auto pt-2 text-xs text-muted-foreground">{label}: nobody</p>
  return (
    <button onClick={() => onOpen(r.e.id)} className="mt-auto flex items-center gap-1 pt-2 text-left text-xs text-muted-foreground hover:text-foreground">
      {label}: <span className="text-primary">{r.e.name}</span> · {value}
    </button>
  )
}

/** thin bar split into parts */
function Split({ parts }: { parts: { n: number; cls: string; label: string }[] }) {
  const total = parts.reduce((a, p) => a + p.n, 0) || 1
  return (
    <>
      <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-muted">
        {parts.map((p) => (
          <span key={p.label} className={p.cls} style={{ width: `${(p.n / total) * 100}%` }} />
        ))}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
        {parts.map((p) => (
          <span key={p.label} className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <span className={cn("size-2 rounded-full", p.cls)} />
            {p.label} {p.n}
          </span>
        ))}
      </div>
    </>
  )
}

const top = (rows: R[], f: (s: Summary) => number) => {
  const r = [...rows].sort((a, b) => f(b.s) - f(a.s))[0]
  return r && f(r.s) > 0 ? r : undefined
}

export function SummaryCards({
  rows,
  scope,
  period,
  grade,
  onGrade,
  onOpen,
}: {
  rows: R[]
  /** "Company", "Team" or a department name */
  scope: string
  period: Period
  grade: Grade | "All"
  onGrade: (g: Grade | "All") => void
  onOpen: (id: string) => void
}) {
  const sum = (f: (s: Summary) => number) => rows.reduce((a, r) => a + f(r.s), 0)
  const n = rows.length
  const avg = n ? Math.round(sum((s) => s.score.total) / n) : 0
  const g = gradeOf(avg)
  const byGrade = Object.fromEntries(grades.map((x) => [x, rows.filter((r) => r.s.score.grade === x).length])) as Record<Grade, number>
  const ranked = [...rows].sort((a, b) => b.s.score.total - a.s.score.total)
  const best = ranked.slice(0, 3)
  const worst = ranked.slice(-3).reverse().filter((r) => !best.includes(r))

  const timed = sum((s) => s.timed)
  const covered = sum((s) => s.lateCovered)
  const late = sum((s) => s.late)
  const onTime = sum((s) => s.onTime)
  const work = sum((s) => s.workingDays)
  const attended = sum((s) => s.present + s.half / 2)
  const breakDays = sum((s) => s.breakDays)
  const breakMin = sum((s) => s.avgBreakMin * s.breakDays)
  const breaks = sum((s) => s.avgBreaks * s.breakDays)
  const avgNet = timed ? sum((s) => s.worked) / timed : 0

  return (
    <div className="space-y-3">
      <div className="p-cols-3 grid gap-3 lg:grid-cols-3">
        {/* overall */}
        <Card title={`${scope} score · ${n} employees`}>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-2xl text-foreground">{avg}</span>
            <span className="text-xs text-muted-foreground">/ 100</span>
            <GradeChip grade={g.grade} label={g.label} />
          </div>
          <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-muted">
            {grades.map((x) => (
              <span key={x} className={gradeBg[x]} style={{ width: `${(byGrade[x] / Math.max(1, n)) * 100}%` }} />
            ))}
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {grades.map((x) => (
              <button
                key={x}
                onClick={() => onGrade(grade === x ? "All" : x)}
                className={cn("rounded-lg px-2 py-1 text-left hover:bg-muted/50", grade === x && "bg-primary/10")}
                title={`Show grade ${x} only`}
              >
                <p className="text-base text-foreground">{byGrade[x]}</p>
                <p className="text-[11px] text-muted-foreground">Grade {x}</p>
              </button>
            ))}
          </div>
        </Card>

        {/* best */}
        <Card title="Top performers">
          <ul className="mt-1 space-y-1">
            {best.map((r, i) => (
              <li key={r.e.id}>
                <button onClick={() => onOpen(r.e.id)} className="flex w-full items-center gap-2.5 rounded-lg px-1 py-1 text-left hover:bg-muted/40">
                  <span className="w-3 text-xs text-muted-foreground">{i + 1}</span>
                  <Avatar name={r.e.name} className="size-7 text-[11px]" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-foreground">{r.e.name}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">{r.e.designation}</span>
                  </span>
                  <span className="text-sm text-foreground">{r.s.score.total}</span>
                  <GradeChip grade={r.s.score.grade} />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {/* attention */}
        <Card title="Need attention">
          <ul className="mt-1 space-y-1">
            {worst.map((r) => {
              const why = insightsOf(r.e.id, r.s, period).find((x) => x.tone === "bad")?.text ?? "Lowest scores in this list"
              return (
                <li key={r.e.id}>
                  <button onClick={() => onOpen(r.e.id)} className="flex w-full items-center gap-2.5 rounded-lg px-1 py-1 text-left hover:bg-muted/40">
                    <Avatar name={r.e.name} className="size-7 text-[11px]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-foreground">{r.e.name}</span>
                      <span className="block truncate text-[11px] text-danger">{why}</span>
                    </span>
                    <span className="text-sm text-foreground">{r.s.score.total}</span>
                    <GradeChip grade={r.s.score.grade} />
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>

      <div className="p-cols-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card title="Punctuality">
          <p className="mt-1 text-xl text-foreground">
            {timed ? Math.round((onTime / timed) * 100) : 0}% <span className="text-xs text-muted-foreground">came in by {fmtTime(SHIFT.start)}</span>
          </p>
          <Split
            parts={[
              { n: onTime, cls: "bg-success", label: "On time" },
              { n: covered, cls: "bg-info/60", label: "Late, privilege" },
              { n: late, cls: "bg-warning", label: "Late" },
            ]}
          />
          <Most label="Most late" r={top(rows, (s) => s.late)} value={dd(top(rows, (s) => s.late)?.s.late ?? 0)} onOpen={onOpen} />
        </Card>

        <Card title="Work hours">
          <p className="mt-1 text-xl text-foreground">
            {fmtHrs(avgNet)} <span className="text-xs text-muted-foreground">worked a day · {fmtHrs(SHIFT.required)} needed</span>
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-danger-muted/60 px-2 py-1.5">
              <p className="whitespace-nowrap text-sm text-danger">{fmtHrs(sum((s) => s.shortMin))}</p>
              <p className="text-muted-foreground">short · {sum((s) => s.shortDays)} days</p>
            </div>
            <div className="rounded-lg bg-info-muted px-2 py-1.5">
              <p className="whitespace-nowrap text-sm text-primary">{fmtHrs(sum((s) => s.extraMin))}</p>
              <p className="text-muted-foreground">extra · {sum((s) => s.extraDays)} days</p>
            </div>
          </div>
          <Most label="Most short" r={top(rows, (s) => s.shortMin)} value={fmtHrs(top(rows, (s) => s.shortMin)?.s.shortMin ?? 0)} onOpen={onOpen} />
        </Card>

        <Card title="Attendance and leaves">
          <p className="mt-1 text-xl text-foreground">
            {work ? Math.round((attended / work) * 100) : 0}% <span className="text-xs text-muted-foreground">attendance</span>
          </p>
          <Split
            parts={[
              { n: sum((s) => s.planned), cls: "bg-violet-400", label: "Planned" },
              { n: sum((s) => s.unplanned), cls: "bg-rose-400", label: "Unplanned" },
              { n: sum((s) => s.unpaid), cls: "bg-danger", label: "Unpaid" },
              { n: sum((s) => s.half), cls: "bg-orange-300", label: "Half day" },
            ]}
          />
          <Most
            label="Most unplanned"
            r={top(rows, (s) => s.unplanned + s.unpaid)}
            value={`${(top(rows, (s) => s.unplanned + s.unpaid)?.s.unplanned ?? 0) + (top(rows, (s) => s.unplanned + s.unpaid)?.s.unpaid ?? 0)} leaves`}
            onOpen={onOpen}
          />
        </Card>

        <Card title="Breaks and lunch">
          <p className="mt-1 text-xl text-foreground">
            {breakDays ? Math.round(breakMin / breakDays) : 0} min <span className="text-xs text-muted-foreground">a day · {SHIFT.freeBreak} min free</span>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {breakDays ? (breaks / breakDays).toFixed(1) : 0} breaks a day on average
          </p>
          <Split
            parts={[
              { n: sum((s) => s.lunchSkipped), cls: "bg-success", label: "Under 40 min" },
              { n: sum((s) => s.breakDays - s.lunchSkipped - s.lunchOver), cls: "bg-primary/50", label: "40–60 min" },
              { n: sum((s) => s.lunchOver), cls: "bg-danger", label: "Over 60" },
            ]}
          />
          <Most label="Most over 60 min" r={top(rows, (s) => s.lunchOver)} value={dd(top(rows, (s) => s.lunchOver)?.s.lunchOver ?? 0)} onOpen={onOpen} />
        </Card>
      </div>
    </div>
  )
}
