"use client"

import { useState } from "react"
import { ArrowLeft, ArrowDownRight, ArrowUpRight, CircleAlert, CircleCheck, Info, ChevronDown } from "lucide-react"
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
  insightsOf,
  monthShort,
  monthly,
  paidUsedTill,
  periodLabel,
  summarize,
  trendOf,
  type Period,
  type Summary,
} from "@/lib/attendance-data"
import { Avatar } from "@/components/privileges/ui"
import { BarChart, ChartCard, DotChart, GradeChip, MonthCalendar, MonthCharts, PartBar, ScoreRing, calendarLegend, gradeFill, toneOf } from "./charts"

type Row = [string, React.ReactNode, string?]

function Section({ title, rows, note }: { title: string; rows: Row[]; note?: string }) {
  return (
    <div className="rounded-xl bg-card p-4">
      <p className="text-sm text-foreground">{title}</p>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
      <dl className="mt-2 divide-y divide-border">
        {rows.map(([k, v, tone]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 py-1.5 text-sm">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className={cn("text-right text-foreground", tone)}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const bad = "text-danger"
const good = "text-success"
const of = (n: number, total: number) => (
  <>
    {n} <span className="text-xs text-muted-foreground">of {total} days</span>
  </>
)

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

export function EmployeeReport({ id, period, rank, of: total, onBack }: { id: string; period: Period; rank: number; of: number; onBack: () => void }) {
  const e = employeeById(id)
  const tl = e.reportsTo ? employeeById(e.reportsTo).name : null
  const days = daysFor(id, period)
  const s: Summary = summarize(days)
  const sc = s.score
  const trend = trendOf(id, period)
  const insights = insightsOf(id, s, period)
  const usedYear = paidUsedTill(id, period.kind === "year" ? 11 : period.m)
  const [showLog, setShowLog] = useState(false)
  const months = period.kind === "year" ? monthly(id) : []
  const style =
    s.avgBreaks >= 5.5 ? "Frequent breaks" : s.avgBreaks <= 3.2 && s.avgBreakMin <= 55 ? "Steady, sits and works" : "Normal"

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="no-print flex items-center gap-1.5 text-sm text-primary hover:underline">
        <ArrowLeft className="size-4" /> All employees
      </button>

      {/* header */}
      <div className="flex flex-wrap items-center gap-6 rounded-xl bg-card p-4">
        <div className="flex min-w-[240px] flex-1 items-center gap-3">
          <Avatar name={e.name} className="size-12 text-sm" />
          <div>
            <p className="text-base text-foreground">{e.name}</p>
            <p className="text-xs text-muted-foreground">
              {e.id} · {e.designation} · {e.department}
            </p>
            {tl && <p className="text-xs text-muted-foreground">Team leader: {tl}</p>}
            <p className="mt-1 text-xs text-muted-foreground">{periodLabel(period)}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ScoreRing value={sc.total} grade={sc.grade} />
          <div className="space-y-1">
            <GradeChip grade={sc.grade} label={sc.label} />
            <p className="text-xs text-muted-foreground">
              Rank {rank} of {total}
            </p>
            {trend && <TrendTag diff={trend.diff} vs={trend.vs} />}
          </div>
        </div>
        <div className="p-w-420 grid w-full gap-x-6 gap-y-3 sm:grid-cols-2 lg:w-[420px]">
          <PartBar label="Punctuality" value={sc.punctuality} max={30} />
          <PartBar label="Work hours" value={sc.hours} max={30} />
          <PartBar label="Attendance & leaves" value={sc.attendance} max={25} />
          <PartBar label="Breaks & discipline" value={sc.discipline} max={15} />
        </div>
      </div>

      {/* stands out + calendar */}
      <div className="p-cols-side grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="rounded-xl bg-card p-4">
          <p className="text-sm text-foreground">What stands out</p>
          <ul className="mt-2 space-y-2">
            {insights.map((i) => {
              const Icon = i.tone === "good" ? CircleCheck : i.tone === "bad" ? CircleAlert : Info
              return (
                <li key={i.text} className="flex gap-2 text-sm text-foreground">
                  <Icon className={cn("mt-0.5 size-4 shrink-0", i.tone === "good" ? "text-success" : i.tone === "bad" ? "text-danger" : "text-primary")} />
                  {i.text}
                </li>
              )
            })}
          </ul>
        </div>
        <div className="rounded-xl bg-card p-4">
          <p className="mb-2 text-sm text-foreground">{period.kind === "year" ? "Whole year, day by day" : "Calendar"}</p>
          {period.kind === "month" ? (
            <MonthCalendar m={period.m} days={days} />
          ) : (
            <div className="p-cols-6 grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-4 xl:grid-cols-6">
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
          <p className="mt-1 text-[11px] text-muted-foreground">Point at a day to see punch times and breaks.</p>
        </div>
      </div>

      {/* charts */}
      {period.kind === "month" ? (
        <MonthCharts m={period.m} days={days} />
      ) : (
        <div className="p-cols-2 grid gap-4 lg:grid-cols-2">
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
              min={540}
              max={630}
              step={15}
              yFmt={(v) => fmtTime(v).replace(" AM", "")}
              refs={[{ value: SHIFT.start + SHIFT.grace, label: "" }]}
            />
          </ChartCard>
        </div>
      )}

      {/* numbers */}
      <div className="p-cols-4 grid gap-4 lg:grid-cols-2">
        <Section
          title="Punctuality"
          note={`Shift ${fmtTime(SHIFT.start)} to ${fmtTime(SHIFT.end)} · late after ${SHIFT.grace} min · early = ${SHIFT.early} min or more before`}
          rows={[
            ["On time", of(s.onTime, s.timed)],
            ["Came early", of(s.early, s.timed), s.early ? good : ""],
            ["Late", of(s.late, s.timed), s.late / Math.max(1, s.timed) >= 0.15 ? bad : ""],
            ["Late but covered by privilege", s.lateCovered ? `${s.lateCovered} days (not counted)` : "–"],
            ["Average late by", s.late ? `${Math.round(s.avgLateMin)} min` : "–"],
            ["Late on Mondays", s.mondayLate],
            ["Longest late streak", s.lateStreak ? `${s.lateStreak} days in a row` : "–", s.lateStreak >= 3 ? bad : ""],
            ["Average arrival", s.timed ? fmtTime(s.avgIn) : "–"],
            ["Average leaving", s.timed ? fmtTime(s.avgOut) : "–"],
            ["Arrival steadiness", s.timed ? `±${Math.round(s.spread)} min ${s.spread <= 10 ? "(steady)" : s.spread >= 22 ? "(changes a lot)" : ""}` : "–", s.spread >= 22 ? bad : s.spread <= 10 ? good : ""],
          ]}
        />
        <Section
          title="Work hours"
          note="8 hrs of work needed a day, after taking out all breaks (4 hrs on a half day)"
          rows={[
            ["Hours needed", fmtHrs(s.required)],
            ["Hours worked", fmtHrs(s.worked)],
            ["Short hours", s.shortMin ? <>{fmtHrs(s.shortMin)} <span className="text-xs text-muted-foreground">on {s.shortDays} days</span></> : "–", s.shortDays >= 3 ? bad : ""],
            ["Extra hours", s.extraMin ? <>{fmtHrs(s.extraMin)} <span className="text-xs text-muted-foreground">on {s.extraDays} days</span></> : "–", s.extraMin >= 600 * Math.max(0.5, s.months) ? good : ""],
            ["Average worked a day", s.timed ? fmtHrs(s.avgNet) : "–"],
            ["Left before shift end (no permission)", s.leftEarly ? `${s.leftEarly} days` : "–", s.leftEarly >= 3 ? bad : ""],
            ["Left early with privilege", s.leftEarlyCovered ? `${s.leftEarlyCovered} days` : "–"],
          ]}
        />
        <Section
          title="Breaks and lunch"
          note="60 min a day is free for lunch and breaks"
          rows={[
            ["Working style", style, style === "Frequent breaks" ? bad : style.startsWith("Steady") ? good : ""],
            ["Breaks a day (average)", s.breakDays ? s.avgBreaks.toFixed(1) : "–", s.avgBreaks >= 5.5 ? bad : ""],
            ["Break time a day (average)", s.breakDays ? `${Math.round(s.avgBreakMin)} min` : "–"],
            ["Longest single break", s.longestBreak ? `${s.longestBreak} min (${fmtDay(s.longestBreakOn!)})` : "–"],
            ["Worked through lunch (under 40 min)", s.lunchSkipped ? `${s.lunchSkipped} days` : "–", s.lunchSkipped / Math.max(1, s.breakDays) >= 0.4 ? good : ""],
            ["Stayed within 60 min", s.breakDays - s.lunchSkipped - s.lunchOver > 0 ? `${s.breakDays - s.lunchSkipped - s.lunchOver} days` : "–"],
            ["Went over 60 min", s.lunchOver ? `${s.lunchOver} days` : "–", s.lunchOver / Math.max(1, s.breakDays) >= 0.2 ? bad : ""],
          ]}
        />
        <Section
          title="Attendance and leaves"
          note={`${PAID_LEAVES_PER_YEAR} paid leaves a year · Sunday and holidays off`}
          rows={[
            ["Working days", s.workingDays],
            ["Present (incl. work from home)", `${s.present} days · ${Math.round(s.attendancePct)}%`],
            ["Planned leaves", s.planned || "–"],
            ["Unplanned leaves (same day)", s.unplanned || "–", s.unplanned >= 2 ? bad : ""],
            ["Unpaid leaves", s.unpaid || "–", s.unpaid ? bad : ""],
            ["Half days", s.half || "–"],
            ["Unplanned leave next to Sunday/holiday", s.nearOff || "–", s.nearOff >= 2 ? bad : ""],
            [
              "Paid leaves used",
              period.kind === "year" ? `${s.paidUsed} of ${PAID_LEAVES_PER_YEAR} · ${PAID_LEAVES_PER_YEAR - s.paidUsed} left` : `${s.paidUsed} this month · ${usedYear} of ${PAID_LEAVES_PER_YEAR} this year`,
            ],
            ["Work from home", s.wfh ? `${s.wfh} days` : "–"],
            ["Missed punches", s.missed ? `${s.missed} times` : "–", s.missed >= 3 ? bad : ""],
          ]}
        />
      </div>

      {/* month by month / day by day */}
      {period.kind === "year" ? (
        <div className="p-flow overflow-hidden rounded-xl bg-card">
          <p className="px-4 pt-3 text-sm text-foreground">Month by month</p>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full min-w-[860px]">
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
                    <td className="px-3 py-2">{monthShort[m]}</td>
                    <td className="px-3 py-2">
                      {s.score.total} <GradeChip grade={s.score.grade} className="ml-1" />
                    </td>
                    <td className="px-3 py-2">{s.onTime}</td>
                    <td className="px-3 py-2">{s.early}</td>
                    <td className={cn("px-3 py-2", s.late >= 5 && bad)}>{s.late}</td>
                    <td className="px-3 py-2">{fmtHrs(s.shortMin)}</td>
                    <td className="px-3 py-2">{fmtHrs(s.extraMin)}</td>
                    <td className="px-3 py-2">{s.leaveDays}</td>
                    <td className={cn("px-3 py-2", s.unplanned + s.unpaid >= 2 && bad)}>{s.unplanned + s.unpaid}</td>
                    <td className="px-3 py-2">{s.avgBreaks.toFixed(1)}</td>
                    <td className="px-3 py-2">{s.lunchOver}</td>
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
            <table className="w-full min-w-[860px]">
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
                    const t = toneOf(d)
                    const short = d.net !== undefined && d.net < d.required - 15
                    return (
                      <tr key={d.date} className="border-b border-border text-sm last:border-0">
                        <td className="whitespace-nowrap px-3 py-1.5 text-muted-foreground">
                          {fmtDay(d.date)} <span className="text-xs">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.dow]}</span>
                        </td>
                        <td className="px-3 py-1.5">
                          <span className={cn("rounded px-1.5 py-0.5 text-xs", t.cls)}>{d.kind === "wfh" ? `WFH · ${t.label}` : t.label}</span>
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
