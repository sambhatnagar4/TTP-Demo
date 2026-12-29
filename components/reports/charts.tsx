"use client"

import { cn } from "@/lib/utils"
import { SHIFT, daysInMonth, fmtHrs, fmtTime, monthShort, type Day, type Grade } from "@/lib/attendance-data"

/* ---------- grade chip + score ring ---------- */

export const gradeTone: Record<Grade, string> = {
  A: "bg-success-muted text-success",
  B: "bg-info-muted text-info",
  C: "bg-warning-muted text-warning-foreground",
  D: "bg-danger-muted text-danger",
}
const gradeStroke: Record<Grade, string> = { A: "stroke-success", B: "stroke-primary", C: "stroke-warning", D: "stroke-danger" }
export const gradeFill: Record<Grade, string> = { A: "fill-success", B: "fill-primary", C: "fill-warning", D: "fill-danger" }

export function GradeChip({ grade, label, className }: { grade: Grade; label?: string; className?: string }) {
  return <span className={cn("inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-xs", gradeTone[grade], className)}>{label ? `${grade} · ${label}` : grade}</span>
}

export function ScoreRing({ value, grade, size = 92 }: { value: number; grade: Grade; size?: number }) {
  const r = 40
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="shrink-0">
      <circle cx="50" cy="50" r={r} fill="none" strokeWidth="7" className="stroke-muted" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={`${(c * value) / 100} ${c}`}
        transform="rotate(-90 50 50)"
        className={gradeStroke[grade]}
      />
      <text x="50" y="50" textAnchor="middle" dominantBaseline="central" className="fill-foreground text-[26px]">
        {value}
      </text>
      <text x="50" y="70" textAnchor="middle" className="fill-muted-foreground text-[9px]">
        out of 100
      </text>
    </svg>
  )
}

export function PartBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = (value / max) * 100
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground">
          {Math.round(value)} <span className="text-muted-foreground">/ {max}</span>
        </span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-muted">
        <div
          className={cn("h-1.5 rounded-full", pct >= 85 ? "bg-success" : pct >= 70 ? "bg-primary" : pct >= 55 ? "bg-warning" : "bg-danger")}
          style={{ width: `${Math.max(3, pct)}%` }}
        />
      </div>
    </div>
  )
}

/* ---------- calendar ---------- */

/** 10:30 style, no AM/PM, for chart axes */
export const shortTime = (v: number) => fmtTime(v).replace(/ [AP]M$/, "")

export type DayTone = { cls: string; label: string; mark?: string }

const LEAVE_CLS = "bg-violet-100 text-violet-700"
const OFF_CLS = "border border-border bg-transparent text-muted-foreground/60"

/** only five colours: on time, late, leave, half day, weekend / holiday */
export function toneOf(d: Day): DayTone {
  if (d.kind === "future") return { cls: "bg-transparent text-muted-foreground/30", label: "Not yet" }
  if (d.kind === "off") return { cls: OFF_CLS, label: d.dow === 6 ? "Saturday" : "Sunday" }
  if (d.kind === "holiday") return { cls: OFF_CLS, label: d.holiday ?? "Holiday" }
  if (d.kind === "leave")
    return d.leave === "planned"
      ? { cls: LEAVE_CLS, label: "Informed leave", mark: "I" }
      : d.leave === "unplanned"
        ? { cls: LEAVE_CLS, label: "Uninformed leave", mark: "U" }
        : { cls: LEAVE_CLS, label: "Unpaid leave", mark: "LWP" }
  if (d.kind === "half") return { cls: "bg-sky-100 text-sky-700", label: "Half day", mark: "½" }
  if (d.lateBy && !d.lateCovered) return { cls: "bg-orange-100 text-orange-700", label: `Late by ${d.lateBy} min` }
  const onTime = "bg-success-muted text-success"
  if (d.lateCovered) return { cls: onTime, label: `Late ${d.lateBy} min, allowed by privilege` }
  return { cls: onTime, label: `On time, in at ${fmtTime(d.in!)}` }
}

export const calendarLegend: DayTone[] = [
  { cls: "bg-success-muted", label: "On time" },
  { cls: "bg-orange-100", label: "Late" },
  { cls: "bg-violet-100", label: "Leave (I informed, U uninformed, LWP unpaid)" },
  { cls: "bg-sky-100", label: "Half day" },
  { cls: "border border-border", label: "Weekend / holiday" },
]

const dayTitle = (d: Day) => {
  const t = toneOf(d)
  const parts = [`${d.d} ${monthShort[d.m]}: ${t.label}`]
  if (d.kind === "wfh") parts.push("Work from home")
  if (d.in !== undefined) parts.push(`In ${fmtTime(d.in)} · Out ${fmtTime(d.out!)}`, `Worked ${fmtHrs(d.net!)} · ${d.breaks} breaks (${d.breakMin} min)`)
  if (d.missedPunch) parts.push("Missed punch, fixed later")
  return parts.join("\n")
}

const weekHead = ["M", "T", "W", "T", "F", "S", "S"]

export function MonthCalendar({ m, days, small }: { m: number; days: Day[]; small?: boolean }) {
  const first = days[0]?.dow ?? new Date(Date.UTC(2026, m, 1)).getUTCDay()
  const offset = (first + 6) % 7
  const prevLast = new Date(Date.UTC(2026, m, 0)).getUTCDate()
  const trailing = (7 - ((offset + days.length) % 7)) % 7
  /** faded day of the previous / next month, so the week never looks shifted */
  const outside = (key: string, n: number) => (
    <span key={key} className={cn("flex items-center justify-center", small ? "size-3.5" : "h-8 text-xs text-muted-foreground/30")}>
      {!small && n}
    </span>
  )
  return (
    <div>
      {small && <p className="mb-1 text-xs text-muted-foreground">{monthShort[m]}</p>}
      <div className={cn("grid grid-cols-7", small ? "gap-[3px]" : "gap-1")}>
        {!small && weekHead.map((w, i) => <span key={i} className="pb-1 text-center text-[11px] text-muted-foreground">{w}</span>)}
        {Array.from({ length: offset }, (_, i) => outside("p" + i, prevLast - offset + 1 + i))}
        {days.map((d) => {
          const t = toneOf(d)
          return (
            <span
              key={d.date}
              title={dayTitle(d)}
              className={cn(
                "relative flex flex-col items-center justify-center rounded leading-none",
                small ? "size-3.5" : "h-8 text-xs",
                t.cls,
                small && d.leave === "unpaid" && "bg-violet-400",
              )}
            >
              {!small && d.d}
              {!small && t.mark && <span className="mt-0.5 text-[8px] leading-none">{t.mark}</span>}
              {!small && d.kind === "wfh" && <span className="absolute right-1 top-0.5 text-[8px] text-muted-foreground">WFH</span>}
            </span>
          )
        })}
        {Array.from({ length: trailing }, (_, i) => outside("n" + i, i + 1))}
      </div>
    </div>
  )
}

/* ---------- charts (plain SVG) ---------- */

const W = 640
const H = 170
const PL = 46
const PR = 8
const PT = 8
const PB = 20

type Ref = { value: number; label: string }

function Frame({ yTicks, yFmt, y, refs, labels, x, children }: { yTicks: number[]; yFmt: (v: number) => string; y: (v: number) => number; refs: Ref[]; labels: { text: string; at: number }[]; x: (i: number) => number; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} className="stroke-border" />
          <text x={PL - 6} y={y(t)} textAnchor="end" dominantBaseline="central" className="fill-muted-foreground text-[10px]">
            {yFmt(t)}
          </text>
        </g>
      ))}
      {refs.map((r) => (
        <g key={r.label}>
          <line x1={PL} x2={W - PR} y1={y(r.value)} y2={y(r.value)} strokeDasharray="4 3" className="stroke-foreground/40" />
          <text x={W - PR} y={y(r.value) - 3} textAnchor="end" className="fill-muted-foreground text-[9.5px]">
            {r.label}
          </text>
        </g>
      ))}
      {children}
      {labels.map((l) => (
        <text key={l.at} x={x(l.at)} y={H - 5} textAnchor="middle" className="fill-muted-foreground text-[10px]">
          {l.text}
        </text>
      ))}
    </svg>
  )
}

export type Point = { label: string; value: number | null; fill: string; title: string }

/** dots, e.g. arrival time each day */
export function DotChart({ points, min, max, step, refs, yFmt, every = 1 }: { points: Point[]; min: number; max: number; step: number; refs: Ref[]; yFmt: (v: number) => string; every?: number }) {
  const n = points.length
  const x = (i: number) => PL + ((i + 0.5) * (W - PL - PR)) / n
  const y = (v: number) => PT + ((max - Math.max(min, Math.min(max, v))) * (H - PT - PB)) / (max - min)
  const ticks: number[] = []
  for (let t = min; t <= max; t += step) ticks.push(t)
  return (
    <Frame yTicks={ticks} yFmt={yFmt} y={y} refs={refs} x={x} labels={points.map((p, i) => ({ text: p.label, at: i })).filter((_, i) => i % every === 0)}>
      {points.map((p, i) =>
        p.value === null ? null : (
          <circle key={i} cx={x(i)} cy={y(p.value)} r={4} className={p.fill}>
            <title>{p.title}</title>
          </circle>
        ),
      )}
    </Frame>
  )
}

/** bars, e.g. hours worked each day */
export function BarChart({ points, max, step, refs, yFmt, every = 1 }: { points: Point[]; max: number; step: number; refs: Ref[]; yFmt: (v: number) => string; every?: number }) {
  const n = points.length
  const band = (W - PL - PR) / n
  const x = (i: number) => PL + (i + 0.5) * band
  const y = (v: number) => PT + ((max - Math.max(0, Math.min(max, v))) * (H - PT - PB)) / max
  const ticks: number[] = []
  for (let t = 0; t <= max; t += step) ticks.push(t)
  const bw = Math.min(26, band * 0.62)
  return (
    <Frame yTicks={ticks} yFmt={yFmt} y={y} refs={refs} x={x} labels={points.map((p, i) => ({ text: p.label, at: i })).filter((_, i) => i % every === 0)}>
      {points.map((p, i) =>
        p.value === null ? null : (
          <rect key={i} x={x(i) - bw / 2} y={y(p.value)} width={bw} height={Math.max(1, y(0) - y(p.value))} rx={2} className={p.fill}>
            <title>{p.title}</title>
          </rect>
        ),
      )}
    </Frame>
  )
}

/** one month: arrival time and hours worked per day */
export function MonthCharts({ m, days }: { m: number; days: Day[] }) {
  const n = daysInMonth(m)
  const byDay = new Map(days.map((d) => [d.d, d]))
  const arrival: Point[] = []
  const hours: Point[] = []
  for (let i = 1; i <= n; i++) {
    const d = byDay.get(i)
    const label = String(i)
    if (!d || d.in === undefined) {
      arrival.push({ label, value: null, fill: "", title: "" })
      hours.push({ label, value: null, fill: "", title: "" })
      continue
    }
    arrival.push({
      label,
      value: d.in,
      fill: d.lateBy && !d.lateCovered ? "fill-warning" : d.lateCovered ? "fill-info/60" : "fill-success",
      title: `${i} ${monthShort[m]}: in at ${fmtTime(d.in)}${d.lateBy ? ` (late ${d.lateBy} min${d.lateCovered ? ", privilege" : ""})` : ""}`,
    })
    hours.push({
      label,
      value: d.net! / 60,
      fill: d.net! < d.required - 15 ? "fill-danger/80" : d.net! > d.required + 30 ? "fill-primary/80" : "fill-success/70",
      title: `${i} ${monthShort[m]}: worked ${fmtHrs(d.net!)}${d.kind === "half" ? " (half day)" : ""}, breaks ${d.breakMin} min`,
    })
  }
  return (
    <div className="p-cols-2 grid gap-3 lg:grid-cols-2">
      <ChartCard title="Arrival time each day" note={`Late after ${fmtTime(SHIFT.start)}`} legend={[["fill-success", "On time"], ["fill-warning", "Late"], ["fill-info/60", "Late, privilege"]]}>
        <DotChart points={arrival} min={SHIFT.start - 60} max={SHIFT.start + 130} step={30} yFmt={shortTime} refs={[{ value: SHIFT.start, label: "Shift starts " + fmtTime(SHIFT.start) }]} every={2} />
      </ChartCard>
      <ChartCard title="Hours worked each day" note="After taking out all breaks" legend={[["fill-success/70", "Full"], ["fill-danger/80", "Short"], ["fill-primary/80", "Extra"]]}>
        <BarChart points={hours} max={12} step={2} yFmt={(v) => `${v}h`} refs={[{ value: SHIFT.required / 60, label: `${fmtHrs(SHIFT.required)} needed` }]} every={2} />
      </ChartCard>
    </div>
  )
}

export function ChartCard({ title, note, legend, children }: { title: string; note?: string; legend?: [string, string][]; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-card p-4">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-sm text-foreground">{title}</p>
          {note && <p className="text-xs text-muted-foreground">{note}</p>}
        </div>
        {legend && (
          <div className="flex flex-wrap gap-3">
            {legend.map(([cls, l]) => (
              <span key={l} className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <svg width="8" height="8">
                  <circle cx="4" cy="4" r="4" className={cls} />
                </svg>
                {l}
              </span>
            ))}
          </div>
        )}
      </div>
      {children}
    </div>
  )
}
