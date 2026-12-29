/* Builds the downloadable reports (CSV opens straight in Excel). */

import { TODAY, employeeById, type Employee } from "./privileges-data"
import {
  HALF_REQUIRED,
  PAID_LEAVES_PER_YEAR,
  SHIFT,
  attendance,
  daysFor,
  fmtDay,
  fmtHrs,
  fmtTime,
  tracked,
  writeSummary,
  monthShort,
  monthly,
  paidUsedTill,
  periodLabel,
  summarize,
  todayMonth,
  type Period,
  type Summary,
} from "./attendance-data"

type Cell = string | number
const hrs = (min: number) => Math.round((min / 60) * 10) / 10
const pct = (n: number) => Math.round(n * 10) / 10

/** one column per number in the report */
export const summaryColumns: [string, (s: Summary) => Cell][] = [
  ["Score (out of 100)", (s) => s.score.total],
  ["Grade", (s) => `${s.score.grade} - ${s.score.label}`],
  ["Punctuality (/30)", (s) => Math.round(s.score.punctuality)],
  ["Work hours (/30)", (s) => Math.round(s.score.hours)],
  ["Attendance (/25)", (s) => Math.round(s.score.attendance)],
  ["Breaks & discipline (/15)", (s) => Math.round(s.score.discipline)],
  ["Working days", (s) => s.workingDays],
  ["Present days (incl. WFH)", (s) => s.present],
  ["Attendance %", (s) => pct(s.attendancePct)],
  ["Planned leaves", (s) => s.planned],
  ["Unplanned leaves", (s) => s.unplanned],
  ["Unpaid leaves", (s) => s.unpaid],
  ["Half days", (s) => s.half],
  ["Unplanned leaves next to Sunday/holiday", (s) => s.nearOff],
  ["Paid leaves used", (s) => s.paidUsed],
  ["On time days", (s) => s.onTime],
  ["Early arrival days", (s) => s.early],
  ["Late days", (s) => s.late],
  ["Late covered by privilege", (s) => s.lateCovered],
  ["Late on Mondays", (s) => s.mondayLate],
  ["Longest late streak (days)", (s) => s.lateStreak],
  ["Average late by (min)", (s) => Math.round(s.avgLateMin)],
  ["Average arrival", (s) => (s.timed ? fmtTime(s.avgIn) : "-")],
  ["Average leaving", (s) => (s.timed ? fmtTime(s.avgOut) : "-")],
  ["Arrival steadiness (+/- min)", (s) => Math.round(s.spread)],
  ["Required hours", (s) => hrs(s.required)],
  ["Worked hours", (s) => hrs(s.worked)],
  ["Short hours", (s) => hrs(s.shortMin)],
  ["Short days", (s) => s.shortDays],
  ["Extra hours", (s) => hrs(s.extraMin)],
  ["Extra days", (s) => s.extraDays],
  ["Average worked per day (hrs)", (s) => hrs(s.avgNet)],
  ["Left early without permission (days)", (s) => s.leftEarly],
  ["Average breaks a day", (s) => Math.round(s.avgBreaks * 10) / 10],
  ["Average break time a day (min)", (s) => Math.round(s.avgBreakMin)],
  ["Longest single break (min)", (s) => s.longestBreak],
  ["Worked through lunch (days, under 40 min break)", (s) => s.lunchSkipped],
  ["Breaks over 60 min (days)", (s) => s.lunchOver],
  ["Missed punches", (s) => s.missed],
  ["Work from home days", (s) => s.wfh],
]

const header = (title: string, p: Period, extra: string[] = []): Cell[][] => [
  ["Total Time Pay - " + title],
  ["Period", periodLabel(p)],
  ...extra.map((e) => e.split("|")),
  ["Rules", `Shift ${fmtTime(SHIFT.start)} - ${fmtTime(SHIFT.end)}, ${SHIFT.grace} min grace, 60 min free lunch/breaks, ${fmtHrs(SHIFT.required)} of work a day (half day ${fmtHrs(HALF_REQUIRED)}), 18 paid leaves a year, Sunday and holidays off`],
  ["Score", "Punctuality 30 + Work hours 30 + Attendance 25 + Breaks & discipline 15. A 85+, B 70+, C 55+, D below 55"],
  ["Note", "Demo report with made-up data"],
  [],
]

export function download(name: string, rows: Cell[][]) {
  const esc = (v: Cell) => {
    const s = String(v ?? "")
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const text = "\ufeff" + rows.map((r) => r.map(esc).join(",")).join("\r\n")
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

const fileTag = (p: Period) => (p.kind === "year" ? "2026" : `${monthShort[p.m]}-2026`)

/** whole team, one row per employee */
export function teamReport(people: Employee[], p: Period, teamName: string) {
  const rows: Cell[][] = header("Attendance Performance Report (All Employees)", p, [`Showing|${teamName}`, `Employees|${people.length}`])
  rows.push(["Rank", "Emp ID", "Name", "Designation", "Department", ...summaryColumns.map((c) => c[0])])
  const list = people.map((e) => ({ e, s: summarize(daysFor(e.id, p)) })).sort((a, b) => b.s.score.total - a.s.score.total)
  list.forEach(({ e, s }, i) => rows.push([i + 1, e.id, e.name, e.designation, e.department, ...summaryColumns.map((c) => c[1](s))]))
  if (p.kind === "year") {
    rows.push([], ["Score by month"], ["Emp ID", "Name", ...monthShort.slice(0, todayMonth + 1), "Year"])
    list.forEach(({ e, s }) => rows.push([e.id, e.name, ...monthly(e.id).map((r) => r.s.score.total), s.score.total]))
  }
  download(`Attendance-Performance-All-Employees-${fileTag(p)}.csv`, rows)
}

/** one employee: summary, what stands out, then day-by-day (month) or month-by-month (year) */
export function employeeReport(id: string, p: Period) {
  const e = employeeById(id)
  const s = summarize(daysFor(id, p))
  const usedYear = paidUsedTill(id, p.kind === "year" ? 11 : p.m)
  const tl = e.reportsTo ? employeeById(e.reportsTo).name : "-"
  const rows: Cell[][] = header("Attendance Performance Report", p, [
    `Employee|${e.name} (${e.id})`,
    `Designation|${e.designation}`,
    `Department|${e.department}`,
    `Team leader|${tl}`,
  ])
  rows.push(["Summary", "Value"])
  summaryColumns.forEach(([h, f]) => rows.push([h, f(s)]))
  rows.push(["Paid leaves used this year so far", `${usedYear} of ${PAID_LEAVES_PER_YEAR}`])
  const ranked = tracked.map((x) => ({ id: x.id, t: summarize(daysFor(x.id, p)).score.total })).sort((a, b) => b.t - a.t)
  const rank = { rank: ranked.findIndex((x) => x.id === id) + 1, of: ranked.length }
  rows.push([], ["Performance summary"])
  writeSummary(id, s, p, rank).forEach((i) => rows.push([i.topic, i.text]))
  rows.push([])

  if (p.kind === "year") {
    rows.push(["Month by month"], ["Month", ...summaryColumns.map((c) => c[0])])
    monthly(id).forEach(({ m, s }) => rows.push([monthShort[m], ...summaryColumns.map((c) => c[1](s))]))
  } else {
    rows.push(["Day by day"])
    rows.push(["Date", "Day", "Status", "In", "Out", "Worked", "Required", "Short / extra", "Breaks", "Break time (min)", "Longest break (min)", "Late by (min)", "Notes"])
    const dn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    for (const d of attendance[id].filter((x) => x.m === p.m && x.date <= TODAY)) {
      const status =
        d.kind === "off" ? "Sunday" : d.kind === "holiday" ? `Holiday: ${d.holiday}` : d.kind === "leave" ? `${d.leave![0].toUpperCase()}${d.leave!.slice(1)} leave` : d.kind === "half" ? "Half day" : d.kind === "wfh" ? "Work from home" : "Present"
      const notes = [
        d.early && "Came early",
        d.lateCovered && "Late covered by privilege",
        d.leftEarlyBy && !d.leftEarlyCovered && `Left ${d.leftEarlyBy} min early`,
        d.missedPunch && "Missed punch, fixed later",
        d.nearOff && "Next to Sunday/holiday",
      ]
        .filter(Boolean)
        .join("; ")
      const diff = d.net !== undefined ? d.net - d.required : 0
      rows.push([
        fmtDay(d.date),
        dn[d.dow],
        status,
        d.in !== undefined ? fmtTime(d.in) : "",
        d.out !== undefined ? fmtTime(d.out) : "",
        d.net !== undefined ? fmtHrs(d.net) : "",
        d.required ? fmtHrs(d.required) : "",
        d.net !== undefined ? `${diff < 0 ? "-" : "+"}${fmtHrs(diff)}` : "",
        d.breaks ?? "",
        d.breakMin ?? "",
        d.longestBreak ?? "",
        d.lateBy ?? "",
        notes,
      ])
    }
  }
  download(`Attendance-Performance-${e.name.replace(/\s+/g, "-")}-${fileTag(p)}.csv`, rows)
}
