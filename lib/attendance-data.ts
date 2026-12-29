/* Demo data for the Attendance Performance report.
   Every punch below is made up, built from a fixed seed so it looks the same on every visit. */

import { TODAY, employees, grantedItems, initialRequests, isActive, type Employee } from "./privileges-data"

export const YEAR = 2026
/** shift 10:30 AM to 8:00 PM (9.5 hrs in office, 60 min free for lunch and breaks, so 8.5 hrs of work).
    Times are minutes from midnight. */
/** no grace time: in by 10:30 is on time, any minute after is late */
export const SHIFT = { start: 630, end: 1200, freeBreak: 60, required: 510 }
/** half day = half the work */
export const HALF_REQUIRED = SHIFT.required / 2
export const PAID_LEAVES_PER_YEAR = 18

export const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
export const monthShort = monthNames.map((m) => m.slice(0, 3))

export const holidays: Record<string, string> = {
  "2026-01-26": "Republic Day",
  "2026-03-04": "Holi",
  "2026-08-15": "Independence Day",
  "2026-10-02": "Gandhi Jayanti",
  "2026-10-20": "Dussehra",
  "2026-11-09": "Diwali",
  "2026-12-25": "Christmas",
}

const dowName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const pad = (n: number) => String(n).padStart(2, "0")
export const isoOf = (m: number, d: number) => `${YEAR}-${pad(m + 1)}-${pad(d)}`
export const daysInMonth = (m: number) => new Date(Date.UTC(YEAR, m + 1, 0)).getUTCDate()
export const todayMonth = Number(TODAY.slice(5, 7)) - 1
export const todayDay = Number(TODAY.slice(8, 10))
const shiftIso = (date: string, n: number) => {
  const t = new Date(date + "T00:00:00Z")
  t.setUTCDate(t.getUTCDate() + n)
  return t.toISOString().slice(0, 10)
}
const nextToHoliday = (date: string) => !!holidays[shiftIso(date, -1)] || !!holidays[shiftIso(date, 1)]

/* ---------- formatting ---------- */

export const fmtTime = (min: number) => {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`
}
/** 1h 05m style; hours only for big numbers */
export const fmtHrs = (min: number) => {
  const m = Math.round(Math.abs(min))
  const h = Math.floor(m / 60)
  if (h >= 20) return `${h} hrs`
  return h ? `${h}h ${pad(m % 60)}m` : `${m}m`
}
export const fmtDay = (date: string) => {
  const t = new Date(date + "T00:00:00Z")
  return `${pad(t.getUTCDate())} ${monthShort[t.getUTCMonth()]}`
}

/* ---------- day records ---------- */

export type LeaveKind = "planned" | "unplanned" | "unpaid"
export type DayKind = "present" | "wfh" | "half" | "leave" | "holiday" | "off" | "future"

export type Day = {
  date: string
  m: number
  d: number
  dow: number
  kind: DayKind
  leave?: LeaveKind
  holiday?: string
  /** leave taken right next to a Sunday or a holiday */
  nearOff?: boolean
  in?: number
  out?: number
  breaks?: number
  breakMin?: number
  longestBreak?: number
  /** worked minutes = time in office minus all breaks */
  net?: number
  required: number
  /** minutes after shift start, only when late */
  lateBy?: number
  lateCovered?: boolean
  leftEarlyBy?: number
  leftEarlyCovered?: boolean
  missedPunch?: boolean
}

/** looks up an approved privilege for this person on this day */
export function privilegeOn(empId: string, date: string, dow: number, typeId: string): { limit?: number } | null {
  for (const r of initialRequests) {
    if (r.employeeId !== empId || !isActive(r)) continue
    const v = r.validity
    if (!v.permanent && (date < v.from || date > v.to)) continue
    const it = grantedItems(r).find((i) => i.typeId === typeId && i.days.includes(dowName[dow]))
    if (it) return { limit: it.limit }
  }
  return null
}

/* how each made-up person behaves (per year / per day chances) */
type Profile = {
  late: number
  lateMin: number
  early: number
  stay: number
  leaveEarly: number
  breaks: number
  breakMin: number
  planned: number
  unplanned: number
  unpaid: number
  half: number
  edgeBias: number
  wfh: number
  missed: number
  /** + gets better through the year, - gets worse */
  drift?: number
}

const profiles: Record<string, Profile> = {
  CT1021: { late: 0.04, lateMin: 10, early: 0.4, stay: 45, leaveEarly: 0.01, breaks: 3, breakMin: 48, planned: 11, unplanned: 1.5, unpaid: 0, half: 1, edgeBias: 0, wfh: 0, missed: 0.2 },
  CT1150: { late: 0.09, lateMin: 14, early: 0.22, stay: 22, leaveEarly: 0.03, breaks: 3.4, breakMin: 55, planned: 13, unplanned: 3, unpaid: 0, half: 2, edgeBias: 0, wfh: 0.5, missed: 0.4 },
  CT1002: { late: 0.03, lateMin: 10, early: 0.55, stay: 12, leaveEarly: 0.02, breaks: 3, breakMin: 52, planned: 14, unplanned: 1, unpaid: 0, half: 1, edgeBias: 0, wfh: 0, missed: 0.1 },
  CT1304: { late: 0.28, lateMin: 22, early: 0.05, stay: 62, leaveEarly: 0.02, breaks: 4, breakMin: 58, planned: 10, unplanned: 3, unpaid: 0, half: 1, edgeBias: 0, wfh: 0, missed: 1.6 },
  CT1388: { late: 0.12, lateMin: 14, early: 0.1, stay: 32, leaveEarly: 0.02, breaks: 2, breakMin: 34, planned: 8, unplanned: 2, unpaid: 0, half: 1, edgeBias: 0, wfh: 0, missed: 0.3, drift: 0.4 },
  CT1412: { late: 0.2, lateMin: 16, early: 0.05, stay: -2, leaveEarly: 0.12, breaks: 7, breakMin: 84, planned: 12, unplanned: 6, unpaid: 1, half: 4, edgeBias: 0.8, wfh: 0, missed: 1 },
  CT1455: { late: 0.07, lateMin: 12, early: 0.15, stay: 15, leaveEarly: 0.03, breaks: 3.5, breakMin: 57, planned: 16, unplanned: 2, unpaid: 0, half: 2, edgeBias: 0, wfh: 0, missed: 0.3 },
  CT1501: { late: 0.42, lateMin: 38, early: 0.02, stay: 78, leaveEarly: 0.01, breaks: 3, breakMin: 50, planned: 8, unplanned: 3, unpaid: 0, half: 1, edgeBias: 0, wfh: 0, missed: 0.5 },
  CT1520: { late: 0.15, lateMin: 15, early: 0.08, stay: 4, leaveEarly: 0.08, breaks: 4.6, breakMin: 70, planned: 10, unplanned: 8, unpaid: 2, half: 3, edgeBias: 2.5, wfh: 1, missed: 0.8, drift: -0.5 },
  CT1544: { late: 0.33, lateMin: 20, early: 0.03, stay: -6, leaveEarly: 0.14, breaks: 6, breakMin: 78, planned: 10, unplanned: 6, unpaid: 1, half: 3, edgeBias: 1.5, wfh: 0, missed: 1.2, drift: 0.6 },
  CT1560: { late: 0.11, lateMin: 14, early: 0.1, stay: 10, leaveEarly: 0.04, breaks: 4, breakMin: 62, planned: 14, unplanned: 4, unpaid: 0, half: 2, edgeBias: 0, wfh: 1.5, missed: 0.5 },
}

/** people in the report (the Director is not tracked) */
export const tracked: Employee[] = employees.filter((e) => profiles[e.id])

function hashStr(s: string) {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x))

function build(e: Employee): Day[] {
  const p = profiles[e.id]
  const rnd = mulberry32(hashStr(e.id + "-att"))
  const gauss = () => {
    let u = 0
    while (!u) u = rnd()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd())
  }
  const out: Day[] = []
  let block = 0
  let paid = 0

  for (let m = 0; m < 12; m++) {
    for (let d = 1; d <= daysInMonth(m); d++) {
      const date = isoOf(m, d)
      const dow = new Date(Date.UTC(YEAR, m, d)).getUTCDay()
      const base = { date, m, d, dow, required: 0 }
      if (dow === 0) {
        out.push({ ...base, kind: "off" })
        continue
      }
      if (holidays[date]) {
        out.push({ ...base, kind: "holiday", holiday: holidays[date] })
        continue
      }
      if (date > TODAY) {
        out.push({ ...base, kind: "future" })
        continue
      }

      const k = m / 11
      const drift = 1 + (p.drift ?? 0) * (0.5 - k) * 2
      const edge = dow === 1 || dow === 6 || nextToHoliday(date)
      let leave: LeaveKind | null = null
      if (block > 0 && paid < PAID_LEAVES_PER_YEAR - 2) {
        block--
        leave = "planned"
      } else if (paid < PAID_LEAVES_PER_YEAR - 3 && rnd() < p.planned / 300 / 2.2) {
        block = Math.floor(rnd() * 3)
        leave = "planned"
      } else if (rnd() < (p.unplanned / 300) * drift * (edge ? 1 + p.edgeBias : 1)) leave = "unplanned"
      else if (rnd() < (p.unpaid / 300) * (edge ? 1 + p.edgeBias : 1)) leave = "unpaid"
      if (leave) {
        if (leave !== "unpaid") {
          if (paid + 1 > PAID_LEAVES_PER_YEAR) leave = "unpaid"
          else paid++
        }
        out.push({ ...base, kind: "leave", leave, nearOff: leave !== "planned" && edge })
        continue
      }

      const half = rnd() < p.half / 300 && paid + 0.5 <= PAID_LEAVES_PER_YEAR
      if (half) paid += 0.5
      const wfhPriv = privilegeOn(e.id, date, dow, "wfh")
      const wfh = !half && rnd() < (wfhPriv ? 0.22 : p.wfh / 25)

      let lateP = p.late * drift
      // Ishita: school drop on Mon / Wed / Fri from November (she got a privilege for it on 20 Nov)
      if (e.id === "CT1388" && m >= 10 && (dow === 1 || dow === 3 || dow === 5)) lateP = 0.7
      const r = rnd()
      let inT: number
      if (r < lateP) inT = SHIFT.start + 2 + Math.round(-Math.log(1 - rnd()) * p.lateMin)
      else if (r < lateP + p.early) inT = SHIFT.start - 15 - Math.round(rnd() * 25)
      else inT = SHIFT.start - 18 + Math.round(rnd() * 18)
      inT = Math.min(inT, SHIFT.start + 170)

      const breaks = half ? 1 : Math.max(1, Math.round(p.breaks + gauss() * 1.1))
      const breakMin = half
        ? 10 + Math.round(rnd() * 10)
        : clamp(Math.round(p.breakMin * (1 + (p.drift ?? 0) * (0.5 - k) * 0.6) + gauss() * 12), 12, 160)
      const longestBreak = breaks === 1 ? breakMin : Math.round(breakMin * (0.4 + rnd() * 0.3))

      const lateMin = Math.max(0, inT - SHIFT.start)
      let outT: number
      if (half) outT = inT + HALF_REQUIRED + 25 + Math.round(gauss() * 12)
      else if (rnd() < p.leaveEarly * drift) outT = SHIFT.end - 15 - Math.round(rnd() * 75)
      else outT = SHIFT.end + Math.round(p.stay + gauss() * 18 + lateMin * 0.5)
      outT = Math.max(outT, inT + 180)

      const late = lateMin > 0
      const lp = late ? privilegeOn(e.id, date, dow, "late_arrival") : null
      const leftEarlyBy = half ? 0 : Math.max(0, SHIFT.end - outT)
      const ep = leftEarlyBy > 10 ? privilegeOn(e.id, date, dow, "early_leave") : null

      out.push({
        ...base,
        kind: half ? "half" : wfh ? "wfh" : "present",
        in: inT,
        out: outT,
        breaks,
        breakMin,
        longestBreak,
        net: outT - inT - breakMin,
        required: half ? HALF_REQUIRED : SHIFT.required,
        lateBy: late ? lateMin : undefined,
        lateCovered: late && !!lp && (lp.limit === undefined || lateMin <= lp.limit),
        leftEarlyBy: leftEarlyBy > 10 ? leftEarlyBy : undefined,
        leftEarlyCovered: !!ep && (ep.limit === undefined || leftEarlyBy <= ep.limit),
        missedPunch: rnd() < p.missed / 25,
      })
    }
  }
  return out
}

export const attendance: Record<string, Day[]> = Object.fromEntries(tracked.map((e) => [e.id, build(e)]))

/* ---------- periods ---------- */

export type Period = { kind: "month"; m: number } | { kind: "year" }

export const periodLabel = (p: Period) =>
  p.kind === "year"
    ? `Year ${YEAR} (till ${fmtDay(TODAY)})`
    : `${monthNames[p.m]} ${YEAR}${p.m === todayMonth ? ` (till ${fmtDay(TODAY)})` : ""}`

export const daysFor = (id: string, p: Period) => (p.kind === "year" ? attendance[id] : attendance[id].filter((d) => d.m === p.m))

/* ---------- summary + score ---------- */

export type Grade = "A" | "B" | "C" | "D"
export type Score = { punctuality: number; hours: number; attendance: number; discipline: number; total: number; grade: Grade; label: string }

export type Summary = {
  workingDays: number
  months: number
  present: number
  wfh: number
  half: number
  planned: number
  unplanned: number
  unpaid: number
  leaveDays: number
  attendancePct: number
  nearOff: number
  paidUsed: number
  timed: number
  /** came in by shift start (10:30) */
  onTime: number
  late: number
  lateCovered: number
  mondayLate: number
  lateStreak: number
  lateStreakEnd?: string
  avgLateMin: number
  avgIn: number
  avgOut: number
  spread: number
  required: number
  worked: number
  shortMin: number
  shortDays: number
  extraMin: number
  extraDays: number
  avgNet: number
  breakDays: number
  avgBreaks: number
  avgBreakMin: number
  longestBreak: number
  longestBreakOn?: string
  lunchSkipped: number
  lunchOver: number
  leftEarly: number
  leftEarlyCovered: number
  missed: number
  score: Score
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export const gradeOf = (total: number): { grade: Grade; label: string } =>
  total >= 85 ? { grade: "A", label: "Excellent" } : total >= 70 ? { grade: "B", label: "Good" } : total >= 55 ? { grade: "C", label: "Needs attention" } : { grade: "D", label: "Poor" }

export function summarize(days: Day[]): Summary {
  const work = days.filter((d) => d.kind !== "future" && d.kind !== "off" && d.kind !== "holiday")
  const timed = work.filter((d) => d.in !== undefined)
  const full = timed.filter((d) => d.kind !== "half")
  const leaves = work.filter((d) => d.kind === "leave")
  const count = (f: (d: Day) => boolean) => work.filter(f).length

  const late = timed.filter((d) => d.lateBy && !d.lateCovered)
  let streak = 0
  let best = 0
  let bestEnd: string | undefined
  for (const d of timed) {
    streak = d.lateBy && !d.lateCovered ? streak + 1 : 0
    if (streak > best) {
      best = streak
      bestEnd = d.date
    }
  }
  // coming in before 10:30 is never "unsteady": every on-time arrival counts as 10:30
  const ins = timed.map((d) => Math.max(d.in!, SHIFT.start))
  const mean = avg(ins)
  const spread = Math.sqrt(avg(ins.map((x) => (x - mean) ** 2)))
  const longest = full.reduce<Day | null>((a, d) => (!a || d.longestBreak! > a.longestBreak! ? d : a), null)

  const half = count((d) => d.kind === "half")
  const planned = count((d) => d.leave === "planned")
  const unplanned = count((d) => d.leave === "unplanned")
  const unpaid = count((d) => d.leave === "unpaid")
  const required = timed.reduce((a, d) => a + d.required, 0)
  const s: Omit<Summary, "score"> = {
    workingDays: work.length,
    months: work.length / 25.5,
    present: count((d) => d.kind === "present" || d.kind === "wfh"),
    wfh: count((d) => d.kind === "wfh"),
    half,
    planned,
    unplanned,
    unpaid,
    leaveDays: leaves.length + half / 2,
    attendancePct: work.length ? ((timed.length - half / 2) / work.length) * 100 : 0,
    nearOff: leaves.filter((d) => d.nearOff).length,
    paidUsed: planned + unplanned + half / 2,
    timed: timed.length,
    onTime: timed.filter((d) => d.in! <= SHIFT.start).length,
    late: late.length,
    lateCovered: timed.filter((d) => d.lateCovered).length,
    mondayLate: late.filter((d) => d.dow === 1).length,
    lateStreak: best,
    lateStreakEnd: bestEnd,
    avgLateMin: avg(late.map((d) => d.lateBy!)),
    avgIn: avg(timed.map((d) => d.in!)),
    avgOut: avg(full.map((d) => d.out!)),
    spread,
    required,
    worked: timed.reduce((a, d) => a + d.net!, 0),
    shortMin: timed.reduce((a, d) => a + Math.max(0, d.required - d.net!), 0),
    shortDays: timed.filter((d) => d.net! < d.required - 15).length,
    extraMin: timed.reduce((a, d) => a + Math.max(0, d.net! - d.required), 0),
    extraDays: timed.filter((d) => d.net! > d.required + 30).length,
    avgNet: avg(full.map((d) => d.net!)),
    breakDays: full.length,
    avgBreaks: avg(full.map((d) => d.breaks!)),
    avgBreakMin: avg(full.map((d) => d.breakMin!)),
    longestBreak: longest?.longestBreak ?? 0,
    longestBreakOn: longest?.date,
    lunchSkipped: full.filter((d) => d.breakMin! < 40).length,
    lunchOver: full.filter((d) => d.breakMin! > SHIFT.freeBreak + 10).length,
    leftEarly: timed.filter((d) => d.leftEarlyBy && !d.leftEarlyCovered).length,
    leftEarlyCovered: timed.filter((d) => d.leftEarlyCovered).length,
    missed: timed.filter((d) => d.missedPunch).length,
  }
  return { ...s, score: scoreOf(s) }
}

function scoreOf(s: Omit<Summary, "score">): Score {
  const c = (x: number) => clamp(x, 0, 1)
  const t = Math.max(1, s.timed)
  const lateRate = s.late / t
  const punctuality = 30 * c(1 - lateRate * 1.6 - Math.max(0, s.spread - 12) / 90 - (s.avgLateMin > 30 ? lateRate * 0.3 : 0))
  const req = Math.max(1, s.required)
  const hours = 30 * c(1 - (s.shortMin / req) * 4 - (s.shortDays / t) * 0.25 + Math.min(0.08, s.extraMin / req))
  const pen = (s.unplanned + s.unpaid * 2 + s.nearOff * 0.5 + s.half * 0.3) / Math.max(0.5, s.months)
  const attendance = 25 * c(1 - pen * 0.2)
  const bd = Math.max(1, s.breakDays)
  const discipline =
    15 * c(1 - (s.lunchOver / bd) * 1.5 - Math.max(0, s.avgBreaks - 4) * 0.08 - (s.missed / Math.max(0.5, s.months)) * 0.05 - (s.leftEarly / t) * 1.2)
  const total = Math.round(punctuality + hours + attendance + discipline)
  return { punctuality, hours, attendance, discipline, total, ...gradeOf(total) }
}

/** paid leaves used from 1 Jan up to the end of month m */
export const paidUsedTill = (id: string, m: number) => summarize(attendance[id].filter((d) => d.m <= m)).paidUsed

/** month-by-month rows for the year view */
export const monthly = (id: string) =>
  Array.from({ length: todayMonth + 1 }, (_, m) => ({ m, s: summarize(attendance[id].filter((d) => d.m === m)) }))

/** score change vs previous month, or 2nd half vs 1st half for the year */
export function trendOf(id: string, p: Period): { diff: number; vs: string } | null {
  const all = attendance[id]
  if (p.kind === "year") {
    const a = summarize(all.filter((d) => d.m < 6)).score.total
    const b = summarize(all.filter((d) => d.m >= 6)).score.total
    return { diff: b - a, vs: "Jul–Dec vs Jan–Jun" }
  }
  if (p.m === 0) return null
  const a = summarize(all.filter((d) => d.m === p.m - 1)).score.total
  const b = summarize(all.filter((d) => d.m === p.m)).score.total
  return { diff: b - a, vs: `vs ${monthShort[p.m - 1]}` }
}

/* ---------- "what stands out" ---------- */

const pl = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`

export type Insight = { tone: "good" | "bad" | "info"; text: string }

export function insightsOf(id: string, s: Summary, p: Period): Insight[] {
  const out: Insight[] = []
  const t = Math.max(1, s.timed)
  const per = p.kind === "year" ? "this year" : "this month"
  const big = (n: number, monthly: number) => n >= monthly * Math.max(0.5, s.months)

  if (s.late >= 3 && s.late / t >= 0.1)
    out.push({
      tone: "bad",
      text: `Late ${s.late} times ${per}${s.mondayLate >= 2 && s.mondayLate / s.late >= 0.3 ? `, ${s.mondayLate} of them on Mondays` : ""} (avg ${Math.round(s.avgLateMin)} min late)`,
    })
  if (s.lateStreak >= 3) out.push({ tone: "bad", text: `Late ${s.lateStreak} working days in a row (till ${fmtDay(s.lateStreakEnd!)})` })
  if (s.lateCovered) out.push({ tone: "info", text: `${pl(s.lateCovered, "late arrival")} covered by an approved privilege, not counted as late` })
  if (s.onTime / t >= 0.85) out.push({ tone: "good", text: `On time on ${s.onTime} of ${s.timed} days (in by ${fmtTime(SHIFT.start)})` })
  if (s.spread <= 9 && s.timed >= 5) out.push({ tone: "good", text: `Very steady arrival time (within about ±${Math.round(s.spread)} min every day)` })
  if (s.spread >= 22) out.push({ tone: "bad", text: `Arrival time changes a lot from day to day (±${Math.round(s.spread)} min)` })
  if (big(s.extraMin, 600)) out.push({ tone: "good", text: `Worked ${fmtHrs(s.extraMin)} more than required ${per}` })
  if (s.shortDays >= 3 && big(s.shortDays, 3)) out.push({ tone: "bad", text: `Short hours on ${s.shortDays} days, ${fmtHrs(s.shortMin)} less in total` })
  if (s.leftEarly >= 3 && big(s.leftEarly, 2)) out.push({ tone: "bad", text: `Left before ${fmtTime(SHIFT.end)} on ${s.leftEarly} days without permission` })
  if (s.unplanned + s.unpaid >= 2 && big(s.unplanned + s.unpaid, 1))
    out.push({ tone: "bad", text: `${pl(s.unplanned + s.unpaid, "unplanned leave")} (told on the same day)${s.unpaid ? `, ${s.unpaid} unpaid` : ""}` })
  if (s.nearOff >= 2) out.push({ tone: "bad", text: `${pl(s.nearOff, "unplanned leave")} fell right next to a Sunday or holiday` })
  if (s.breakDays && s.lunchSkipped / s.breakDays >= 0.4) out.push({ tone: "good", text: `Often works through lunch: used less than 40 min of breaks on ${s.lunchSkipped} days` })
  if (s.breakDays && s.lunchOver / s.breakDays >= 0.2) out.push({ tone: "bad", text: `Breaks went over the free 60 min on ${s.lunchOver} days` })
  if (s.avgBreaks >= 5.5) out.push({ tone: "bad", text: `Frequent breaks: about ${s.avgBreaks.toFixed(1)} breaks a day` })
  else if (s.avgBreaks <= 3.2 && s.breakDays >= 5) out.push({ tone: "good", text: `Sits and works steadily: about ${s.avgBreaks.toFixed(1)} breaks a day` })
  if (s.missed >= 3 && big(s.missed, 1)) out.push({ tone: "bad", text: `Forgot to punch ${s.missed} times (needed fixing)` })
  if (p.kind === "year") {
    const left = PAID_LEAVES_PER_YEAR - s.paidUsed
    if (left >= 5) out.push({ tone: "info", text: `${left} paid leaves still unused, they lapse on 31 Dec` })
    if (left <= 0) out.push({ tone: "bad", text: `All ${PAID_LEAVES_PER_YEAR} paid leaves used up` })
  }
  const tr = trendOf(id, p)
  if (tr && Math.abs(tr.diff) >= 5) out.push({ tone: tr.diff > 0 ? "good" : "bad", text: `Score ${tr.diff > 0 ? "up" : "down"} ${Math.abs(tr.diff)} points (${tr.vs})` })
  if (!out.some((o) => o.tone === "bad") && s.timed >= 5) out.push({ tone: "good", text: "No problems found in this period" })
  return out
}

/* ---------- written summary: every point we judge, in plain words ---------- */

export type SummaryPoint = { topic: string; tone: "good" | "bad" | "info"; text: string }

export function writeSummary(id: string, s: Summary, p: Period, rank?: { rank: number; of: number }): SummaryPoint[] {
  const days = (n: number) => pl(n, "day")
  const per = p.kind === "year" ? "this year" : "this month"
  const t = Math.max(1, s.timed)
  const bd = Math.max(1, s.breakDays)
  const mo = Math.max(0.5, s.months)
  const out: SummaryPoint[] = []
  const join = (xs: (string | false | undefined | 0)[]) => xs.filter(Boolean).join(" ")

  if (!s.timed) return [{ topic: "Overall", tone: "info", text: `No working days recorded ${per}.` }]

  /* overall */
  const tr = trendOf(id, p)
  const trendText = !tr
    ? ""
    : p.kind === "year"
      ? tr.diff === 0
        ? "The second half of the year was the same as the first half."
        : `The second half of the year was ${Math.abs(tr.diff)} points ${tr.diff > 0 ? "better" : "worse"} than the first half.`
      : tr.diff === 0
        ? `Same as ${monthNames[(p as { m: number }).m - 1]}.`
        : `${Math.abs(tr.diff)} points ${tr.diff > 0 ? "better" : "worse"} than ${monthNames[(p as { m: number }).m - 1]}.`
  out.push({
    topic: "Overall",
    tone: s.score.grade === "A" || s.score.grade === "B" ? "good" : "bad",
    text: join([
      `Scored ${s.score.total} out of 100 ${per}, grade ${s.score.grade} (${s.score.label.toLowerCase()})${rank ? `, rank ${rank.rank} of ${rank.of} employees` : ""}.`,
      trendText,
    ]),
  })

  /* punctuality */
  const lateRate = s.late / t
  const steady = s.spread <= 10 ? "very steady" : s.spread >= 22 ? "irregular" : "fairly steady"
  const punct: SummaryPoint = {
    topic: "Punctuality",
    tone: lateRate >= 0.15 ? "bad" : lateRate <= 0.05 ? "good" : "info",
    text: join([
      `At work on ${days(s.timed)}: on time (in by ${fmtTime(SHIFT.start)}) on ${s.onTime}, ${s.lateCovered ? `, late but allowed by privilege on ${s.lateCovered}` : ""} and late (after ${fmtTime(SHIFT.start)}) on ${s.late}.`,
      s.late ? `Late by ${Math.round(s.avgLateMin)} min on average.` : "Was never late.",
      s.mondayLate >= 2 && `${s.mondayLate} of the late days were Mondays.`,
      s.lateStreak >= 3 && `Was late ${s.lateStreak} working days in a row (till ${fmtDay(s.lateStreakEnd!)}).`,
      `Usually comes in around ${fmtTime(s.avgIn)} and leaves around ${fmtTime(s.avgOut)}; arrival time is ${steady} (±${Math.round(s.spread)} min).`,
    ]),
  }
  out.push(punct)

  /* work hours */
  const shortShare = s.shortMin / Math.max(1, s.required)
  const hours: SummaryPoint = {
    topic: "Work hours",
    tone: shortShare >= 0.03 || s.shortDays / t >= 0.2 ? "bad" : s.extraMin > s.shortMin * 3 && s.worked >= s.required ? "good" : "info",
    text: join([
      `Had to work ${fmtHrs(s.required)} and worked ${fmtHrs(s.worked)}, about ${fmtHrs(s.avgNet)} a day after breaks.`,
      s.shortDays ? `Fell short of the ${fmtHrs(SHIFT.required)} needed on ${days(s.shortDays)} (${fmtHrs(s.shortMin)} less in total)` : `Never fell short of the ${fmtHrs(SHIFT.required)} needed`,
      s.extraDays ? `and stayed extra on ${days(s.extraDays)} (${fmtHrs(s.extraMin)} more).` : "and did no real extra time.",
      s.leftEarly > 0 && `Left before ${fmtTime(SHIFT.end)} without permission on ${days(s.leftEarly)}.`,
    ]),
  }
  out.push(hours)

  /* breaks and lunch */
  const breaks: SummaryPoint = {
    topic: "Breaks and lunch",
    tone: s.lunchOver / bd >= 0.2 || s.avgBreaks >= 5.5 ? "bad" : s.lunchSkipped / bd >= 0.4 || s.avgBreaks <= 3.2 ? "good" : "info",
    text: join([
      `Takes about ${s.avgBreaks.toFixed(1)} breaks a day, ${Math.round(s.avgBreakMin)} min in total, ${s.avgBreakMin <= SHIFT.freeBreak ? "within" : "more than"} the free 60 min.`,
      s.avgBreaks >= 5.5 ? "Gets up often, so work is broken into small pieces." : s.avgBreaks <= 3.2 ? "Sits and works steadily with few breaks." : "",
      s.lunchSkipped > 0 && `Worked through lunch (under 40 min of breaks) on ${days(s.lunchSkipped)}.`,
      s.lunchOver > 0 ? `Went over 60 min on ${days(s.lunchOver)}; longest single break ${s.longestBreak} min.` : "Never went over 60 min.",
    ]),
  }
  out.push(breaks)

  /* attendance and leaves */
  const used = paidUsedTill(id, p.kind === "year" ? 11 : p.m)
  const kinds = [
    s.planned && `${s.planned} planned`,
    s.unplanned && `${s.unplanned} unplanned (told the same day)`,
    s.unpaid && `${s.unpaid} unpaid`,
    s.half && pl(s.half, "half day"),
  ].filter(Boolean) as string[]
  const leaveText = kinds.length ? `Leave taken: ${kinds.join(", ")}.` : "Took no leave."
  const att: SummaryPoint = {
    topic: "Attendance and leaves",
    tone: s.unpaid > 0 || (s.unplanned + s.unpaid) / mo >= 1.5 ? "bad" : s.attendancePct >= 95 && s.unplanned === 0 ? "good" : "info",
    text: join([
      `Present on ${s.present} of ${s.workingDays} working days (${Math.round(s.attendancePct)}%).`,
      leaveText,
      s.nearOff > 0 && `${pl(s.nearOff, "unplanned leave")} fell right next to a Sunday or holiday.`,
      p.kind === "year"
        ? `Used ${s.paidUsed} of ${PAID_LEAVES_PER_YEAR} paid leaves${PAID_LEAVES_PER_YEAR - s.paidUsed > 0 ? `; ${PAID_LEAVES_PER_YEAR - s.paidUsed} left, they lapse on 31 Dec` : ", none left"}.`
        : `Paid leaves used: ${s.paidUsed} this month, ${used} of ${PAID_LEAVES_PER_YEAR} this year so far.`,
      s.wfh > 0 && `Worked from home on ${days(s.wfh)}.`,
    ]),
  }
  out.push(att)

  /* punching */
  const punch: SummaryPoint = {
    topic: "Punching",
    tone: s.missed / mo >= 2 ? "bad" : s.missed === 0 ? "good" : "info",
    text: s.missed ? `Forgot to punch ${pl(s.missed, "time")}; it had to be fixed later.` : "Punched in and out correctly every day.",
  }
  out.push(punch)

  if (s.lateCovered || s.leftEarlyCovered)
    out.push({
      topic: "Privileges",
      tone: "info",
      text: join([
        "Has an approved special privilege.",
        s.lateCovered > 0 && `${pl(s.lateCovered, "late arrival")} allowed by it and not counted as late.`,
        s.leftEarlyCovered > 0 && `${pl(s.leftEarlyCovered, "early exit")} allowed by it.`,
      ]),
    })

  /* in short */
  const good: Record<string, string> = {
    Punctuality: "comes on time",
    "Work hours": "puts in extra hours",
    "Breaks and lunch": "works steadily with few breaks",
    "Attendance and leaves": "rarely misses work",
    Punching: "punches correctly",
  }
  const bad: Record<string, string> = {
    Punctuality: "coming late",
    "Work hours": "short working hours",
    "Breaks and lunch": "long or frequent breaks",
    "Attendance and leaves": "unplanned or unpaid leaves",
    Punching: "missed punches",
  }
  const pts = [punct, hours, breaks, att, punch]
  const strong = pts.filter((x) => x.tone === "good").map((x) => good[x.topic])
  const weak = pts.filter((x) => x.tone === "bad").map((x) => bad[x.topic])
  out.splice(1, 0, {
    topic: "In short",
    tone: weak.length ? "bad" : "good",
    text: join([
      strong.length ? `Good: ${strong.join(", ")}.` : "",
      weak.length ? `Needs to improve: ${weak.join(", ")}.` : "No problems found.",
    ]),
  })
  return out
}
