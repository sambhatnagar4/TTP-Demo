"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronRight, ChevronsUpDown, ChevronUp, ChevronDown, Download, FileSpreadsheet, FileText, Search } from "lucide-react"
import { Sidebar } from "@/components/ats/sidebar"
import { TopBar } from "@/components/ats/top-bar"
import { cn } from "@/lib/utils"
import { employeeById, roles, type Role } from "@/lib/privileges-data"
import {
  PAID_LEAVES_PER_YEAR,
  SHIFT,
  YEAR,
  daysFor,
  fmtHrs,
  fmtTime,
  gradeOf,
  monthNames,
  periodLabel,
  summarize,
  todayMonth,
  tracked,
  trendOf,
  type Grade,
  type Period,
} from "@/lib/attendance-data"
import { employeeReport, teamReport } from "@/lib/report-export"
import { Avatar, btn, fieldCls } from "@/components/privileges/ui"
import { GradeChip } from "@/components/reports/charts"
import { EmployeeReport, TrendTag } from "@/components/reports/employee-report"

const th = "px-3 py-2.5 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground whitespace-nowrap"
const td = "px-3 py-2.5 text-sm whitespace-nowrap"
const departments = ["All", ...Array.from(new Set(tracked.map((e) => e.department)))]

type SortKey = "rank" | "name" | "score" | "att" | "leaves" | "late" | "early" | "onTime" | "short" | "extra" | "breaks" | "over" | "trend"

export default function ReportsPage() {
  const [role, setRole] = useState<Role>("hrAdmin")
  const meId = roles.find((r) => r.id === role)!.person
  const [kind, setKind] = useState<"month" | "year">("month")
  const [month, setMonth] = useState(todayMonth)
  const period: Period = kind === "year" ? { kind: "year" } : { kind: "month", m: month }

  const [dept, setDept] = useState("All")
  const [grade, setGrade] = useState<Grade | "All">("All")
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "rank", dir: 1 })
  const [selected, setSelected] = useState<string | null>(null)
  const [menu, setMenu] = useState(false)
  const [printing, setPrinting] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  /** team leader sees his own team, HR Admin and Management see everyone */
  const people = useMemo(() => (role === "teamLeader" ? tracked.filter((e) => e.reportsTo === meId) : tracked), [role, meId])
  const teamName = role === "teamLeader" ? `${employeeById(meId).name}'s team` : dept === "All" ? "All employees" : dept

  const all = useMemo(
    () =>
      people
        .filter((e) => role === "teamLeader" || dept === "All" || e.department === dept)
        .map((e) => ({ e, s: summarize(daysFor(e.id, period)), trend: trendOf(e.id, period) }))
        .sort((a, b) => b.s.score.total - a.s.score.total)
        .map((r, i) => ({ ...r, rank: i + 1 })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [people, dept, role, kind, month],
  )

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const val = (r: (typeof all)[number]): number | string => {
      const s = r.s
      switch (sort.key) {
        case "rank": return r.rank
        case "name": return r.e.name
        case "score": return s.score.total
        case "att": return s.attendancePct
        case "leaves": return s.leaveDays
        case "late": return s.late
        case "early": return s.early
        case "onTime": return s.onTime
        case "short": return s.shortMin
        case "extra": return s.extraMin
        case "breaks": return s.avgBreaks
        case "over": return s.lunchOver
        case "trend": return r.trend?.diff ?? 0
      }
    }
    return all
      .filter((r) => (grade === "All" || r.s.score.grade === grade) && (!q || [r.e.name, r.e.id, r.e.designation].some((v) => v.toLowerCase().includes(q))))
      .sort((a, b) => {
        const x = val(a)
        const y = val(b)
        return (typeof x === "string" ? x.localeCompare(y as string) : x - (y as number)) * sort.dir
      })
  }, [all, grade, query, sort])

  /* team numbers for the cards */
  const t = useMemo(() => {
    const sum = (f: (s: (typeof all)[number]["s"]) => number) => all.reduce((a, r) => a + f(r.s), 0)
    const avg = all.length ? Math.round(sum((s) => s.score.total) / all.length) : 0
    const timed = sum((s) => s.timed)
    return {
      avg,
      grade: gradeOf(avg),
      onTimePct: timed ? Math.round((sum((s) => s.onTime + s.early + s.lateCovered) / timed) * 100) : 0,
      lateDays: sum((s) => s.late),
      short: sum((s) => s.shortMin),
      extra: sum((s) => s.extraMin),
      attention: all.filter((r) => r.s.score.grade === "C" || r.s.score.grade === "D").length,
      unplanned: sum((s) => s.unplanned + s.unpaid),
    }
  }, [all])

  // print after the screen shows the asked period
  useEffect(() => {
    if (!printing) return
    const id = setTimeout(() => {
      window.print()
      setPrinting(false)
    }, 350)
    return () => clearTimeout(id)
  }, [printing])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenu(false)
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [menu])

  // a team leader can only open his own people
  useEffect(() => {
    if (selected && !people.some((p) => p.id === selected)) setSelected(null)
  }, [people, selected])

  const exportAs = (k: "month" | "year", as: "csv" | "pdf") => {
    setMenu(false)
    const p: Period = k === "year" ? { kind: "year" } : { kind: "month", m: month }
    if (as === "csv") {
      if (selected) employeeReport(selected, p)
      else teamReport(all.map((r) => r.e), p, teamName)
      return
    }
    setKind(k)
    setPrinting(true)
  }

  const sortTh = (key: SortKey, label: string, right?: boolean) => (
    <th className={cn(th, right && "text-right")}>
      <button
        onClick={() => setSort((s) => ({ key, dir: s.key === key ? (-s.dir as 1 | -1) : key === "name" || key === "rank" ? 1 : -1 }))}
        className={cn("inline-flex items-center gap-1 uppercase hover:text-foreground", sort.key === key && "text-foreground")}
      >
        {label}
        {sort.key !== key ? <ChevronsUpDown className="size-3" /> : sort.dir === 1 ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
      </button>
    </th>
  )

  const sel = selected ? all.find((r) => r.e.id === selected) : null
  const who = selected ? employeeById(selected).name : teamName

  return (
    <div className="print-full flex h-screen overflow-hidden bg-background">
      <div className="no-print contents">
        <Sidebar />
      </div>
      <div className="print-full flex min-w-0 flex-1 flex-col">
        <div className="no-print">
          <TopBar />
        </div>

        {/* sub-header */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-2.5">
          <div>
            <h1 className="text-base font-medium text-foreground">Attendance Performance</h1>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Home</span>
              <ChevronRight className="size-3" />
              <span>Reports</span>
              <ChevronRight className="size-3" />
              <span className={cn(!sel && "text-foreground")}>Attendance Performance</span>
              {sel && (
                <>
                  <ChevronRight className="size-3" />
                  <span className="text-foreground">{sel.e.name}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 rounded-lg bg-muted/60 px-2.5 py-1 text-xs text-muted-foreground">
              Demo · viewing as
              <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="rounded-md bg-card px-2 py-1 text-xs text-foreground focus:outline-none">
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} ({employeeById(r.person).name})
                  </option>
                ))}
              </select>
            </label>
            <div className="flex rounded-lg bg-muted/60 p-0.5">
              {(["month", "year"] as const).map((k) => (
                <button key={k} onClick={() => setKind(k)} className={cn("rounded-md px-3 py-1 text-xs", kind === k ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}>
                  {k === "month" ? "Monthly" : "Yearly"}
                </button>
              ))}
            </div>
            {kind === "month" ? (
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className={cn(fieldCls, "h-8 w-40 text-xs")}>
                {monthNames.slice(0, todayMonth + 1).map((n, i) => (
                  <option key={n} value={i}>
                    {n} {YEAR}
                  </option>
                ))}
              </select>
            ) : (
              <span className="flex h-8 items-center rounded-lg border border-input px-3 text-xs text-foreground">{YEAR}</span>
            )}
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenu((v) => !v)} className={cn(btn.primary, "flex items-center gap-1.5")}>
                <Download className="size-4" /> Download
              </button>
              {menu && (
                <div className="absolute right-0 top-full z-40 mt-1.5 w-72 rounded-xl border border-border bg-card p-1.5 shadow-lg">
                  <p className="px-2.5 pb-1 pt-1.5 text-[11px] text-muted-foreground">Report for {who}</p>
                  {(
                    [
                      ["month", `Monthly report · ${monthNames[month]} ${YEAR}`],
                      ["year", `Yearly report · ${YEAR}`],
                    ] as const
                  ).map(([k, label]) => (
                    <div key={k} className="rounded-lg px-2.5 py-2 hover:bg-muted/40">
                      <p className="text-sm text-foreground">{label}</p>
                      <div className="mt-1.5 flex gap-1.5">
                        <button onClick={() => exportAs(k, "csv")} className="flex items-center gap-1 rounded-md bg-success-muted px-2 py-1 text-xs text-success hover:bg-success/15">
                          <FileSpreadsheet className="size-3.5" /> Excel
                        </button>
                        <button onClick={() => exportAs(k, "pdf")} className="flex items-center gap-1 rounded-md bg-danger-muted px-2 py-1 text-xs text-danger hover:bg-danger/15">
                          <FileText className="size-3.5" /> PDF
                        </button>
                      </div>
                    </div>
                  ))}
                  <p className="px-2.5 pb-1 pt-1 text-[11px] leading-snug text-muted-foreground">PDF opens the print window: pick “Save as PDF”.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <main className="print-full min-h-0 flex-1 space-y-4 overflow-auto p-4">
          {/* only on paper */}
          <div className="print-only mb-2">
            <p className="text-lg text-foreground">Total Time Pay · Attendance Performance Report</p>
            <p className="text-sm text-muted-foreground">
              {who} · {periodLabel(period)} · demo data
            </p>
          </div>

          {sel ? (
            <EmployeeReport id={sel.e.id} period={period} rank={sel.rank} of={all.length} onBack={() => setSelected(null)} />
          ) : (
            <>
              {/* cards */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl bg-card px-4 py-3">
                  <p className="flex items-center gap-2 text-xl text-foreground">
                    {t.avg} <GradeChip grade={t.grade.grade} label={t.grade.label} />
                  </p>
                  <p className="text-xs text-muted-foreground">Average score of {all.length} employees</p>
                </div>
                <div className="rounded-xl bg-card px-4 py-3">
                  <p className="text-xl text-foreground">{t.onTimePct}%</p>
                  <p className="text-xs text-muted-foreground">Arrivals on time · {t.lateDays} late days</p>
                </div>
                <div className="rounded-xl bg-card px-4 py-3">
                  <p className="text-xl text-foreground">
                    <span className="text-danger">{fmtHrs(t.short)}</span> <span className="text-sm text-muted-foreground">short ·</span> <span className="text-primary">{fmtHrs(t.extra)}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">Short hours vs extra hours</p>
                </div>
                <div className="rounded-xl bg-card px-4 py-3">
                  <p className="text-xl text-foreground">{t.attention}</p>
                  <p className="text-xs text-muted-foreground">Need attention (grade C or D) · {t.unplanned} unplanned leaves</p>
                </div>
              </div>

              {/* rules */}
              <div className="space-y-1 rounded-xl bg-card px-4 py-2.5 text-xs text-muted-foreground">
                <p>
                  <span className="text-foreground">Rules used:</span> shift {fmtTime(SHIFT.start)} to {fmtTime(SHIFT.end)} · {SHIFT.grace} min grace · 60 min free for lunch and breaks · 8 hrs of
                  work a day · {PAID_LEAVES_PER_YEAR} paid leaves a year · Sunday and holidays off · approved privileges are respected (no late mark if covered)
                </p>
                <p>
                  <span className="text-foreground">Score out of 100:</span> Punctuality 30 + Work hours 30 + Attendance & leaves 25 + Breaks & discipline 15 · A 85+ · B 70+ · C 55+ · D below 55
                </p>
              </div>

              <div className="rounded-xl bg-card">
                <div className="no-print flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                  {role !== "teamLeader" && (
                    <div className="flex flex-wrap gap-1">
                      {departments.map((d) => (
                        <button key={d} onClick={() => setDept(d)} className={cn("rounded-md px-2.5 py-1 text-xs", dept === d ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted")}>
                          {d}
                        </button>
                      ))}
                    </div>
                  )}
                  {role !== "teamLeader" && <span className="mx-1 h-4 w-px bg-border" />}
                  <div className="flex flex-wrap gap-1">
                    {(["All", "A", "B", "C", "D"] as const).map((g) => (
                      <button key={g} onClick={() => setGrade(g)} className={cn("rounded-md px-2.5 py-1 text-xs", grade === g ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted")}>
                        {g === "All" ? "All grades" : `Grade ${g}`}
                      </button>
                    ))}
                  </div>
                  <div className="relative ml-auto w-64">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search employee" className={cn(fieldCls, "pl-9")} />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1180px]">
                    <thead className="bg-[#f0f3f8]">
                      <tr>
                        {sortTh("rank", "Rank")}
                        {sortTh("name", "Employee")}
                        {sortTh("score", "Score")}
                        {sortTh("att", "Attendance")}
                        {sortTh("leaves", "Leaves")}
                        {sortTh("onTime", "On time")}
                        {sortTh("early", "Early")}
                        {sortTh("late", "Late")}
                        {sortTh("short", "Short hrs")}
                        {sortTh("extra", "Extra hrs")}
                        {sortTh("breaks", "Breaks/day")}
                        {sortTh("over", "Over 60 min")}
                        {sortTh("trend", "Trend")}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(({ e, s, trend, rank }) => (
                        <tr key={e.id} onClick={() => setSelected(e.id)} className="cursor-pointer border-b border-border last:border-0 hover:bg-muted/30">
                          <td className={cn(td, "text-muted-foreground")}>{rank}</td>
                          <td className={td}>
                            <div className="flex items-center gap-2.5">
                              <Avatar name={e.name} />
                              <div>
                                <p className="text-primary">{e.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {e.id} · {e.designation}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className={td}>
                            <div className="flex items-center gap-2">
                              <span className="w-6 text-foreground">{s.score.total}</span>
                              <span className="h-1.5 w-14 rounded-full bg-muted">
                                <span
                                  className={cn("block h-1.5 rounded-full", { A: "bg-success", B: "bg-primary", C: "bg-warning", D: "bg-danger" }[s.score.grade])}
                                  style={{ width: `${s.score.total}%` }}
                                />
                              </span>
                              <GradeChip grade={s.score.grade} />
                            </div>
                          </td>
                          <td className={td}>{Math.round(s.attendancePct)}%</td>
                          <td className={td}>
                            {s.leaveDays}
                            {s.unplanned + s.unpaid > 0 && <span className="ml-1 text-xs text-danger">({s.unplanned + s.unpaid} unplanned)</span>}
                          </td>
                          <td className={td}>{s.onTime}</td>
                          <td className={td}>{s.early}</td>
                          <td className={cn(td, s.late / Math.max(1, s.timed) >= 0.15 && "text-danger")}>
                            {s.late}
                            {s.lateCovered > 0 && <span className="ml-1 text-xs text-info">+{s.lateCovered} privilege</span>}
                          </td>
                          <td className={cn(td, s.shortDays >= 3 * Math.max(0.5, s.months) && "text-danger")}>{s.shortMin ? fmtHrs(s.shortMin) : "–"}</td>
                          <td className={td}>{s.extraMin ? fmtHrs(s.extraMin) : "–"}</td>
                          <td className={cn(td, s.avgBreaks >= 5.5 && "text-danger")}>{s.avgBreaks.toFixed(1)}</td>
                          <td className={cn(td, s.lunchOver / Math.max(1, s.breakDays) >= 0.2 && "text-danger")}>{s.lunchOver} days</td>
                          <td className={td}>{trend ? <TrendTag diff={trend.diff} /> : <span className="text-xs text-muted-foreground">–</span>}</td>
                        </tr>
                      ))}
                      {rows.length === 0 && (
                        <tr>
                          <td colSpan={13} className="px-3 py-10 text-center text-sm text-muted-foreground">
                            No employees match these filters
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p className="no-print border-t border-border px-4 py-2 text-xs text-muted-foreground">
                  Click a name to open the full report. {kind === "month" ? "Trend is the score change vs the month before." : "Trend is Jul–Dec vs Jan–Jun."}
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
