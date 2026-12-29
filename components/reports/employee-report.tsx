"use client"

import { useState } from "react"
import { ArrowLeft, ArrowDownRight, ArrowUpRight, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { TODAY, employeeById } from "@/lib/privileges-data"
import {
  PAID_LEAVES_PER_YEAR,
  SHIFT,
  attendance,
  daysFor,
  fmtDay,
  fmtHrs,
  fmtTime,
  gradeOf,
  monthShort,
  monthly,
  paidUsedTill,
  periodLabel,
  summarize,
  trendOf,
  writeSummary,
  type Period,
  type Summary,
} from "@/lib/attendance-data"
import { Avatar } from "@/components/privileges/ui"
import { BarChart, ChartCard, DotChart, GradeChip, MonthCalendar, MonthCharts, PartBar, ScoreRing, calendarLegend, gradeFill, shortTime, toneOf } from "./charts"

/** label, value, colour */
type Tile = [string, React.ReactNode, string?]

function TileGroup({ title, note, tiles }: { title: string; note?: string; tiles: Tile[] }) {
  return (
    <div className="rounded-xl bg-card p-3.5">
      <p className="text-sm text-foreground">{title}</p>
      {note && <p className="text-[11px] leading-snug text-muted-foreground">{note}</p>}
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {tiles.map(([k, v, tone]) => (
          <div key={k} className="rounded-lg bg-muted/45 px-2.5 py-1.5">
            <p className={cn("text-sm leading-tight text-foreground", tone)}>{v}</p>
            <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{k}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

const bad = "text-danger"
const good = "text-success"
const dash = "–"

export function TrendTag({ diff, vs }: { diff: number; vs?: string }) {
  if (diff === 0) return <span className="text-xs text-muted-foreground">No change{vs ? ` ${vs}` : ""}</span>
  const up = diff > 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-xs", up ? "text-success" : "text-danger")}>
      <Icon className="size-3.5" />
      {Math.abs(diff)} {vs && <span className="text-muted-foreground">{vs}</span>}
    </span>
  )
}

const dot = { good: "bg-success", bad: "bg-danger", info: "bg-primary" }

export function EmployeeReport({ id, period, rank, of: total, onBack }: { id: string; period: Period; rank: number; of: number; onBack: () => void }) {
  const e = employeeById(id)
  const tl = e.reportsTo ? employeeById(e.reportsTo).name : null
  const days = daysFor(id, period)
  const s: Summary = summarize(days)
  const sc = s.score
  const trend = trendOf(id, period)
  const summary = writeSummary(id, s, period, { rank, of: total })
  const usedYear = paidUsedTill(id, period.kind === "year" ? 11 : period.m)
  const [showLog, setShowLog] = useState(false)
  const months = period.kind === "year" ? monthly(id) : []
  const t = Math.max(1, s.timed)
  const bd = Math.max(1, s.breakDays)
  const style = s.avgBreaks >= 5.5 ? "Frequent breaks" : s.avgBreaks <= 3.2 && s.avgBreakMin <= 55 ? "Steady sitter" : "Normal"

  return (
    <div className="space-y-3">
      <button onClick={onBack} className="no-print flex items-center gap-1.5 text-sm text-primary hover:underline">
        <ArrowLeft className="size-4" /> All employees
      </button>

      {/* header */}
      <div className="grid items-center gap-4 rounded-xl bg-card p-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] p-cols-hdr">
        <div className="flex items-center gap-3">
          <Avatar name={e.name} className="size-11 text-sm" />
          <div className="min-w-0">
            <p className="text-base text-foreground">{e.name}</p>
            <p className="text-xs text-muted-foreground">
              {e.id} · {e.designation} · {e.department}
            </p>
            <p className="text-xs text-muted-foreground">
              {tl ? `Team leader: ${tl} · ` : ""}
              {periodLabel(period)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ScoreRing value={sc.total} grade={sc.grade} size={84} />
          <div className="space-y-1">
            <GradeChip grade={sc.grade} label={sc.label} />
            <p className="text-xs text-muted-foreground">
              Rank {rank} of {total}
            </p>
            {trend && <TrendTag diff={trend.diff} vs={trend.vs} />}
          </div>
        </div>
        <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
          <PartBar label="Punctuality" value={sc.punctuality} max={30} />
          <PartBar label="Work hours" value={sc.hours} max={30} />
          <PartBar label="Attendance & leaves" value={sc.attendance} max={25} />
          <PartBar label="Breaks & discipline" value={sc.discipline} max={15} />
        </div>
      </div>

      {/* summary + calendar */}
      <div className="p-cols-side grid gap-3 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="rounded-xl bg-card p-4">
          <p className="text-sm text-foreground">Performance summary</p>
          <p className="text-[11px] text-muted-foreground">Everything the score is based on, in plain words</p>
          <ul className="mt-2.5 divide-y divide-border">
            {summary.map((pt) => (
              <li key={pt.topic} className="grid grid-cols-[132px_minmax(0,1fr)] gap-3 py-2 text-sm">
                <span className="flex items-start gap-2 text-foreground">
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", dot[pt.tone])} />
                  {pt.topic}
                </span>
                <span className={cn("leading-snug", pt.topic === "In short" ? "text-foreground" : "text-foreground/80")}>{pt.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-card p-4">
          <p className="mb-2 text-sm text-foreground">{period.kind === "year" ? "Whole year, day by day" : "Calendar"}</p>
          {period.kind === "month" ? (
            <MonthCalendar m={period.m} days={days} />
          ) : (
            <div className="grid grid-cols-4 gap-x-3 gap-y-2.5">
              {Array.from({ length: 12 }, (_, m) => (
                <MonthCalendar key={m} m={m} small days={attendance[id].filter((d) => d.m === m)} />
              ))}
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
            {calendarLegend.map((l) => (
              <span key={l.label} className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <span className={cn("size-2.5 rounded-sm", l.cls)} />
                {l.label}
              </span>
            ))}
            {period.kind === "month" && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-danger" /> Short hours
              </span>
            )}
          </div>
          <p className="no-print mt-1 text-[11px] text-muted-foreground">Point at a day to see punch times and breaks.</p>
        </div>
      </div>

      {/* numbers */}
      <div className="p-cols-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <TileGroup
          title="Punctuality"
          note={`Shift ${fmtTime(SHIFT.start)}–${fmtTime(SHIFT.end)} · late after ${SHIFT.grace} min`}
          tiles={[
            ["On time", `${s.onTime} of ${s.timed}`],
            ["Came early", s.early, s.early ? good : ""],
            ["Late", s.late, s.late / t >= 0.15 ? bad : ""],
            ["Average late by", s.late ? `${Math.round(s.avgLateMin)} min` : dash],
            ["Average in", fmtTime(s.avgIn)],
            ["Average out", fmtTime(s.avgOut)],
            ["Arrival steadiness", `±${Math.round(s.spread)} min`, s.spread >= 22 ? bad : s.spread <= 10 ? good : ""],
            ["Longest late streak", s.lateStreak ? `${s.lateStreak} days` : dash, s.lateStreak >= 3 ? bad : ""],
            ["Late on Mondays", s.mondayLate || dash],
            ["Late, privilege", s.lateCovered || dash],
          ]}
        />
        <TileGroup
          title="Work hours"
          note={`${fmtHrs(SHIFT.required)} of work a day after all breaks`}
          tiles={[
            ["Hours needed", fmtHrs(s.required)],
            ["Hours worked", fmtHrs(s.worked)],
            ["Short hours", s.shortMin ? fmtHrs(s.shortMin) : dash, s.shortDays >= 3 ? bad : ""],
            ["Short days", s.shortDays || dash, s.shortDays >= 3 ? bad : ""],
            ["Extra hours", s.extraMin ? fmtHrs(s.extraMin) : dash, s.extraMin >= 600 * Math.max(0.5, s.months) ? good : ""],
            ["Extra days", s.extraDays || dash],
            ["Average a day", fmtHrs(s.avgNet)],
            ["Left early, no permission", s.leftEarly ? `${s.leftEarly} days` : dash, s.leftEarly >= 3 ? bad : ""],
          ]}
        />
        <TileGroup
          title="Breaks and lunch"
          note="60 min a day free for lunch and breaks"
          tiles={[
            ["Working style", style, style === "Frequent breaks" ? bad : style === "Steady sitter" ? good : ""],
            ["Breaks a day", s.avgBreaks.toFixed(1), s.avgBreaks >= 5.5 ? bad : ""],
            ["Break time a day", `${Math.round(s.avgBreakMin)} min`],
            ["Longest break", `${s.longestBreak} min`],
            ["Under 40 min (worked in lunch)", s.lunchSkipped ? `${s.lunchSkipped} days` : dash, s.lunchSkipped / bd >= 0.4 ? good : ""],
            ["Within 60 min", `${s.breakDays - s.lunchSkipped - s.lunchOver} days`],
            ["Over 60 min", s.lunchOver ? `${s.lunchOver} days` : dash, s.lunchOver / bd >= 0.2 ? bad : ""],
            ["Missed punches", s.missed || dash, s.missed >= 3 ? bad : ""],
          ]}
        />
        <TileGroup
          title="Attendance and leaves"
          note={`${PAID_LEAVES_PER_YEAR} paid leaves a year · Sunday, holidays off`}
          tiles={[
            ["Present", `${s.present} of ${s.workingDays}`],
            ["Attendance", `${Math.round(s.attendancePct)}%`, s.attendancePct >= 95 ? good : s.attendancePct < 85 ? bad : ""],
            ["Planned leaves", s.planned || dash],
            ["Unplanned leaves", s.unplanned || dash, s.unplanned >= 2 ? bad : ""],
            ["Unpaid leaves", s.unpaid || dash, s.unpaid ? bad : ""],
            ["Half days", s.half || dash],
            ["Next to Sunday/holiday", s.nearOff || dash, s.nearOff >= 2 ? bad : ""],
            ["Paid leaves used", period.kind === "year" ? `${s.paidUsed} of ${PAID_LEAVES_PER_YEAR}` : `${usedYear} of ${PAID_LEAVES_PER_YEAR}`],
            ["Work from home", s.wfh ? `${s.wfh} days` : dash],
          ]}
        />
      </div>

      {/* charts */}
      {period.kind === "month" ? (
        <MonthCharts m={period.m} days={days} />
      ) : (
        <div className="p-cols-2 grid gap-3 lg:grid-cols-2">
          <ChartCard title="Score by month" legend={[["fill-success", "A"], ["fill-primary", "B"], ["fill-warning", "C"], ["fill-danger", "D"]]}>
            <BarChart
              points={months.map(({ m, s }) => ({ label: monthShort[m], value: s.score.total, fill: gradeFill[gradeOf(s.score.total).grade], title: `${monthShort[m]}: ${s.score.total} (${s.score.grade})` }))}
              max={100}
              step={20}
              yFmt={(v) => String(v)}
              refs={[{ value: 85, label: "A from 85" }]}
            />
          </ChartCard>
          <ChartCard title="Average arrival time by month" note={`Late after ${fmtTime(SHIFT.start + SHIFT.grace)}`}>
            <DotChart
              points={months.map(({ m, s }) => ({
                label: monthShort[m],
                value: s.timed ? s.avgIn : null,
                fill: s.avgIn > SHIFT.start + SHIFT.grace ? "fill-warning" : "fill-success",
                title: `${monthShort[m]}: average in ${fmtTime(s.avgIn)}, late ${s.late} days`,
              }))}
              min={SHIFT.start - 30}
              max={SHIFT.start + 60}
              step={15}
              yFmt={shortTime}
              refs={[{ value: SHIFT.start + SHIFT.grace, label: "" }]}
            />
          </ChartCard>
        </div>
      )}

      {/* month by month / day by day */}
      {period.kind === "year" ? (
        <div className="p-flow overflow-hidden rounded-xl bg-card">
          <p className="px-4 pt-3 text-sm text-foreground">Month by month</p>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full">
              <thead className="bg-[#f0f3f8]">
                <tr>
                  {["Month", "Score", "On time", "Early", "Late", "Short hrs", "Extra hrs", "Leaves", "Unplanned", "Breaks/day", "Over 60 min"].map((h) => (
                    <th key={h} className="whitespace-nowrap px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {months.map(({ m, s }) => (
                  <tr key={m} className="border-b border-border text-sm last:border-0">
                    <td className="px-3 py-1.5">{monthShort[m]}</td>
                    <td className="px-3 py-1.5">
                      {s.score.total} <GradeChip grade={s.score.grade} className="ml-1" />
                    </td>
                    <td className="px-3 py-1.5">{s.onTime}</td>
                    <td className="px-3 py-1.5">{s.early}</td>
                    <td className={cn("px-3 py-1.5", s.late >= 5 && bad)}>{s.late}</td>
                    <td className="px-3 py-1.5">{fmtHrs(s.shortMin)}</td>
                    <td className="px-3 py-1.5">{fmtHrs(s.extraMin)}</td>
                    <td className="px-3 py-1.5">{s.leaveDays}</td>
                    <td className={cn("px-3 py-1.5", s.unplanned + s.unpaid >= 2 && bad)}>{s.unplanned + s.unpaid}</td>
                    <td className="px-3 py-1.5">{s.avgBreaks.toFixed(1)}</td>
                    <td className="px-3 py-1.5">{s.lunchOver}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-flow overflow-hidden rounded-xl bg-card">
          <p className="print-only px-4 pt-3 text-sm text-foreground">Day-by-day punch log</p>
          <button onClick={() => setShowLog((v) => !v)} className="no-print flex w-full items-center justify-between px-4 py-3 text-sm text-foreground hover:bg-muted/30">
            Day-by-day punch log
            <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", showLog && "rotate-180")} />
          </button>
          <div className={cn("overflow-x-auto", !showLog && "hidden print:block")}>
            <table className="w-full">
              <thead className="bg-[#f0f3f8]">
                <tr>
                  {["Date", "Status", "In", "Out", "Worked", "Breaks", "Break time", "Notes"].map((h) => (
                    <th key={h} className="whitespace-nowrap px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days
                  .filter((d) => d.date <= TODAY)
                  .map((d) => {
                    const tn = toneOf(d)
                    const short = d.net !== undefined && d.net < d.required - 15
                    return (
                      <tr key={d.date} className="border-b border-border text-sm last:border-0">
                        <td className="whitespace-nowrap px-3 py-1.5 text-muted-foreground">
                          {fmtDay(d.date)} <span className="text-xs">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.dow]}</span>
                        </td>
                        <td className="px-3 py-1.5">
                          <span className={cn("rounded px-1.5 py-0.5 text-xs", tn.cls)}>{d.kind === "wfh" ? `WFH · ${tn.label}` : tn.label}</span>
                        </td>
                        <td className="px-3 py-1.5">{d.in !== undefined ? fmtTime(d.in) : ""}</td>
                        <td className="px-3 py-1.5">{d.out !== undefined ? fmtTime(d.out) : ""}</td>
                        <td className={cn("px-3 py-1.5", short && bad)}>{d.net !== undefined ? fmtHrs(d.net) : ""}</td>
                        <td className="px-3 py-1.5">{d.breaks ?? ""}</td>
                        <td className={cn("px-3 py-1.5", (d.breakMin ?? 0) > SHIFT.freeBreak + 10 && bad)}>{d.breakMin !== undefined ? `${d.breakMin} min` : ""}</td>
                        <td className="px-3 py-1.5 text-xs text-muted-foreground">
                          {[d.missedPunch && "Missed punch", d.leftEarlyBy && !d.leftEarlyCovered && `Left ${d.leftEarlyBy} min early`, d.nearOff && "Next to Sunday/holiday"].filter(Boolean).join(" · ")}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
