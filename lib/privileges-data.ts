/* Special Privileges: demo data only (made-up people).
   A team leader (or anyone on the "Who can request" list) asks for privileges for an employee.
   HR Admin reviews first, Management gives the final approval, then the privilege is active
   and the attendance / payroll rules change for that employee as written in `effect`. */

export type PrivilegeCategory = "Timing" | "Punch & Location" | "Leave & Work"

export type PrivilegeType = {
  id: string
  name: string
  category: PrivilegeCategory
  description: string
  /** what the system does differently once this privilege is active */
  effect: string
  /** optional limit the requester sets, e.g. "late by up to 60 minutes" */
  limit?: { label: string; unit: string; default: number; /** HR can set a max for each requester */ cap?: boolean }
  /** days ticked when a requester adds it (default: all working days) */
  defaultDays?: string[]
  /** requester also picks which weeks of the month, e.g. 2nd and 4th */
  weeks?: { default: number[] }
  /** company-wide switch: off = nobody can request it */
  enabled: boolean
}

export const privilegeTypes: PrivilegeType[] = [
  {
    id: "late_arrival",
    name: "Late arrival allowed",
    category: "Timing",
    description: "Can come late every day.",
    effect: "No late mark, no late deduction, and no late reminders (SMS, WhatsApp, email or app).",
    limit: { label: "Late by up to", unit: "min", default: 60, cap: true },
    enabled: true,
  },
  {
    id: "late_departure",
    name: "Late leaving allowed",
    category: "Timing",
    description: "Can work till late and leave late.",
    effect: "Late punch-out is accepted; no 'office closing' alerts and no late-exit flag for security.",
    enabled: true,
  },
  {
    id: "flexi_hours",
    name: "Flexible hours",
    category: "Timing",
    description: "Comes and goes on own time; does not need to complete the 9.5-hour shift (10:30 AM to 8:00 PM).",
    effect: "Shift-hours rule is off: no short-hours, half-day or absent mark for fewer hours.",
    limit: { label: "Minimum hours a day", unit: "hrs", default: 0 },
    enabled: true,
  },
  {
    id: "early_leave",
    name: "Early leaving allowed",
    category: "Timing",
    description: "Can leave before the shift ends.",
    effect: "No early-going mark or deduction.",
    limit: { label: "Early by up to", unit: "min", default: 60, cap: true },
    enabled: true,
  },
  {
    id: "long_break",
    name: "Longer lunch break",
    category: "Timing",
    description: "Can take a longer break than the normal break time.",
    effect: "Break time above the normal limit is not flagged or deducted.",
    limit: { label: "Break up to", unit: "min", default: 60, cap: true },
    enabled: true,
  },
  {
    id: "out_no_punch",
    name: "Go out without punching out",
    category: "Punch & Location",
    description: "Can go out of the office during the day without punching out.",
    effect: "Time outside the office is not counted as a break; no missing-punch alert.",
    limit: { label: "Out for up to", unit: "min / day", default: 120, cap: true },
    enabled: true,
  },
  {
    id: "punch_anywhere",
    name: "Punch from anywhere",
    category: "Punch & Location",
    description: "Can punch in / out from the mobile app outside the office area (client visits, field work).",
    effect: "Office location (geo-fence) check is skipped for this employee.",
    enabled: true,
  },
  {
    id: "auto_regularize",
    name: "Missed punch auto-fixed",
    category: "Punch & Location",
    description: "If he forgets to punch, he does not need to raise a regularization request.",
    effect: "Missed punch is filled with the shift time and marked present automatically.",
    enabled: true,
  },
  {
    id: "no_reminders",
    name: "No attendance reminders",
    category: "Punch & Location",
    description: "Do not bug him: no punch-in, punch-out or late messages at all.",
    effect: "All attendance reminders and warnings are switched off for this employee.",
    enabled: true,
  },
  {
    id: "wfh",
    name: "Work from home",
    category: "Leave & Work",
    description: "Can work from home without raising a WFH request each time.",
    effect: "WFH days are marked present without a separate request.",
    limit: { label: "Up to", unit: "days / month", default: 4, cap: true },
    enabled: true,
  },
  {
    id: "short_notice_leave",
    name: "Short-notice leave",
    category: "Leave & Work",
    description: "Can take leave the same day, without the advance-notice rule.",
    effect: "Leave requests skip the minimum-notice check (still go for normal leave approval).",
    enabled: true,
  },
  {
    id: "comp_off",
    name: "Comp-off for weekend / holiday work",
    category: "Leave & Work",
    description: "Working on a weekend or holiday gives a comp-off day.",
    effect: "Weekend / holiday working is credited as comp-off automatically.",
    enabled: true,
  },
  {
    id: "saturday_off",
    name: "Saturday off",
    category: "Leave & Work",
    description: "Does not need to come on some Saturdays of the month.",
    effect: "The picked Saturdays are marked as weekly off: no absent mark, no deduction.",
    limit: { label: "Off on up to", unit: "Saturdays / month", default: 2, cap: true },
    defaultDays: ["Sat"],
    weeks: { default: [2, 4] },
    enabled: true,
  },
  {
    id: "overtime",
    name: "Overtime eligible",
    category: "Leave & Work",
    description: "Extra hours are paid as overtime.",
    effect: "Hours above the shift are counted for overtime in payroll.",
    enabled: false,
  },
]

export const privilegeById = (id: string) => privilegeTypes.find((p) => p.id === id)

export const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const

/* ---------- people ---------- */

export type Employee = {
  id: string
  name: string
  designation: string
  department: string
  /** employee id of the team leader */
  reportsTo?: string
}

export const employees: Employee[] = [
  { id: "CT1021", name: "Amit Verma", designation: "Team Leader", department: "Software Development" },
  { id: "CT1150", name: "Kavya Rathore", designation: "Team Leader", department: "Digital Marketing" },
  { id: "CT1002", name: "Neha Kapoor", designation: "HR Admin", department: "Human Resources" },
  { id: "CT1001", name: "Rajesh Mathur", designation: "Director", department: "Management" },
  { id: "CT1304", name: "Rohan Mehra", designation: "Senior Developer", department: "Software Development", reportsTo: "CT1021" },
  { id: "CT1388", name: "Ishita Bansal", designation: "Developer", department: "Software Development", reportsTo: "CT1021" },
  { id: "CT1412", name: "Varun Chauhan", designation: "QA Engineer", department: "Software Development", reportsTo: "CT1021" },
  { id: "CT1455", name: "Sakshi Joshi", designation: "UI/UX Designer", department: "Software Development", reportsTo: "CT1021" },
  { id: "CT1501", name: "Manish Tiwari", designation: "AI Engineer", department: "Software Development", reportsTo: "CT1021" },
  { id: "CT1520", name: "Pallavi Singh", designation: "SEO Executive", department: "Digital Marketing", reportsTo: "CT1150" },
  { id: "CT1544", name: "Harsh Vyas", designation: "Content Writer", department: "Digital Marketing", reportsTo: "CT1150" },
  { id: "CT1560", name: "Tanvi Agarwal", designation: "Social Media Executive", department: "Digital Marketing", reportsTo: "CT1150" },
]

export const employeeById = (id: string) => employees.find((e) => e.id === id)!

/* ---------- demo roles (switch at the top of the page) ---------- */

export type Role = "teamLeader" | "hrAdmin" | "management"

export const roles: { id: Role; label: string; person: string }[] = [
  { id: "teamLeader", label: "Team Leader", person: "CT1021" },
  { id: "hrAdmin", label: "HR Admin", person: "CT1002" },
  { id: "management", label: "Management", person: "CT1001" },
]

/* ---------- who can request ---------- */

export type RequestScope = "Own team" | "Own department" | "Anyone"

/** one privilege a requester may ask for, with an optional max limit set by HR */
export type AllowedPrivilege = { typeId: string; maxLimit?: number }

export type Requester = {
  employeeId: string
  scope: RequestScope
  /** set by HR Admin for each requester */
  allowed: AllowedPrivilege[]
  addedBy: string
  addedOn: string
}

export const initialRequesters: Requester[] = [
  {
    employeeId: "CT1021",
    scope: "Own team",
    allowed: [
      { typeId: "late_arrival", maxLimit: 90 },
      { typeId: "late_departure" },
      { typeId: "flexi_hours" },
      { typeId: "early_leave", maxLimit: 45 },
      { typeId: "out_no_punch", maxLimit: 120 },
      { typeId: "no_reminders" },
      { typeId: "saturday_off", maxLimit: 2 },
    ],
    addedBy: "Neha Kapoor",
    addedOn: "02 Dec 2026",
  },
  {
    employeeId: "CT1150",
    scope: "Own team",
    allowed: [{ typeId: "wfh", maxLimit: 6 }, { typeId: "punch_anywhere" }, { typeId: "short_notice_leave" }, { typeId: "comp_off" }],
    addedBy: "Neha Kapoor",
    addedOn: "02 Dec 2026",
  },
  {
    employeeId: "CT1002",
    scope: "Anyone",
    allowed: privilegeTypes.map((t) => ({ typeId: t.id })),
    addedBy: "Rajesh Mathur",
    addedOn: "01 Dec 2026",
  },
]

/** log of HR changes to who can request what */
export const initialRequesterLog: HistoryEntry[] = [
  { on: "15 Dec 2026 04:40 PM", by: "Neha Kapoor", text: "Amit Verma: added Saturday off; Saturday off max 2 Saturdays / month" },
  { on: "10 Dec 2026 12:15 PM", by: "Neha Kapoor", text: "Kavya Rathore: removed Late arrival allowed" },
  { on: "02 Dec 2026 10:30 AM", by: "Neha Kapoor", text: "Added Amit Verma (Own team) with 6 privileges" },
  { on: "02 Dec 2026 10:28 AM", by: "Neha Kapoor", text: "Added Kavya Rathore (Own team) with 5 privileges" },
]

/* ---------- requests ---------- */

export type RequestItem = {
  typeId: string
  limit?: number
  days: string[]
  /** weeks of the month (1-5), only for privileges with `weeks` */
  weeks?: number[]
  /** set by approvers; undefined = still asked for */
  decision?: "approved" | "rejected"
}

export type StepState = "waiting" | "pending" | "approved" | "rejected" | "sent_back" | "skipped"

export type ApprovalStep = {
  role: "HR Admin" | "Management"
  state: StepState
  by?: string
  on?: string
  remark?: string
}

export type RequestStatus = "Pending" | "Approved" | "Partly Approved" | "Rejected" | "Sent Back" | "Revoked" | "Expired"

export type HistoryEntry = { on: string; by: string; text: string }

export type PrivilegeRequest = {
  id: string
  employeeId: string
  items: RequestItem[]
  validity: { permanent: true } | { permanent: false; from: string; to: string }
  reason: string
  requestedBy: string
  requestedOn: string
  status: RequestStatus
  steps: ApprovalStep[]
  history: HistoryEntry[]
}

const allDays = [...weekDays]

export const initialRequests: PrivilegeRequest[] = [
  {
    id: "SP-1032",
    employeeId: "CT1560",
    items: [
      { typeId: "punch_anywhere", days: allDays },
      { typeId: "late_departure", days: ["Fri", "Sat"] },
    ],
    validity: { permanent: false, from: "2026-12-20", to: "2027-02-28" },
    reason: "Covers brand events and shoots outside the office on Friday and Saturday evenings.",
    requestedBy: "CT1002",
    requestedOn: "17 Dec 2026",
    status: "Pending",
    steps: [
      { role: "HR Admin", state: "skipped", remark: "Raised by HR Admin, not needed" },
      { role: "Management", state: "pending" },
    ],
    history: [{ on: "17 Dec 2026 10:05 AM", by: "Neha Kapoor", text: "Raised the request (HR step not needed, sent to Management)" }],
  },
  {
    id: "SP-1031",
    employeeId: "CT1501",
    items: [
      { typeId: "late_arrival", limit: 90, days: allDays },
      { typeId: "late_departure", days: allDays },
      { typeId: "no_reminders", days: allDays },
    ],
    validity: { permanent: false, from: "2026-12-18", to: "2027-03-31" },
    reason: "Works with the US client in the evening (till 11 PM IST) for the AI agent project, so comes late the next morning.",
    requestedBy: "CT1021",
    requestedOn: "16 Dec 2026",
    status: "Pending",
    steps: [
      { role: "HR Admin", state: "pending" },
      { role: "Management", state: "waiting" },
    ],
    history: [{ on: "16 Dec 2026 06:10 PM", by: "Amit Verma", text: "Raised the request" }],
  },
  {
    id: "SP-1030",
    employeeId: "CT1304",
    items: [
      { typeId: "flexi_hours", limit: 6, days: allDays },
      { typeId: "out_no_punch", limit: 120, days: allDays },
    ],
    validity: { permanent: true },
    reason: "Senior developer, handles production issues at any hour. Needs freedom to come and go.",
    requestedBy: "CT1021",
    requestedOn: "15 Dec 2026",
    status: "Pending",
    steps: [
      { role: "HR Admin", state: "approved", by: "Neha Kapoor", on: "16 Dec 2026 11:20 AM", remark: "OK from HR side." },
      { role: "Management", state: "pending" },
    ],
    history: [
      { on: "15 Dec 2026 04:45 PM", by: "Amit Verma", text: "Raised the request" },
      { on: "16 Dec 2026 11:20 AM", by: "Neha Kapoor", text: "Approved (HR Admin) and sent to Management" },
    ],
  },
  {
    id: "SP-1028",
    employeeId: "CT1520",
    items: [
      { typeId: "wfh", limit: 6, days: allDays },
      { typeId: "punch_anywhere", days: allDays },
    ],
    validity: { permanent: false, from: "2026-12-01", to: "2027-05-31" },
    reason: "Visits client sites for SEO audits, often works from the field.",
    requestedBy: "CT1150",
    requestedOn: "28 Nov 2026",
    status: "Approved",
    steps: [
      { role: "HR Admin", state: "approved", by: "Neha Kapoor", on: "29 Nov 2026 10:05 AM" },
      { role: "Management", state: "approved", by: "Rajesh Mathur", on: "30 Nov 2026 12:40 PM", remark: "Approved." },
    ],
    history: [
      { on: "28 Nov 2026 03:15 PM", by: "Kavya Rathore", text: "Raised the request" },
      { on: "29 Nov 2026 10:05 AM", by: "Neha Kapoor", text: "Approved (HR Admin) and sent to Management" },
      { on: "30 Nov 2026 12:40 PM", by: "Rajesh Mathur", text: "Approved (Management). Privileges active." },
    ],
  },
  {
    id: "SP-1026",
    employeeId: "CT1388",
    items: [
      { typeId: "late_arrival", limit: 30, days: ["Mon", "Wed", "Fri"], decision: "approved" },
      { typeId: "wfh", limit: 8, days: allDays, decision: "rejected" },
    ],
    validity: { permanent: false, from: "2026-11-20", to: "2027-01-10" },
    reason: "Attending evening classes (M.Tech) three days a week.",
    requestedBy: "CT1021",
    requestedOn: "18 Nov 2026",
    status: "Partly Approved",
    steps: [
      { role: "HR Admin", state: "approved", by: "Neha Kapoor", on: "19 Nov 2026 09:50 AM", remark: "WFH 8 days is too much, removed." },
      { role: "Management", state: "approved", by: "Rajesh Mathur", on: "19 Nov 2026 05:10 PM" },
    ],
    history: [
      { on: "18 Nov 2026 02:30 PM", by: "Amit Verma", text: "Raised the request" },
      { on: "19 Nov 2026 09:50 AM", by: "Neha Kapoor", text: "Approved 1 of 2 privileges (HR Admin)" },
      { on: "19 Nov 2026 05:10 PM", by: "Rajesh Mathur", text: "Approved (Management). Privileges active." },
    ],
  },
  {
    id: "SP-1024",
    employeeId: "CT1544",
    items: [{ typeId: "short_notice_leave", days: allDays }],
    validity: { permanent: true },
    reason: "Wants to take leave without notice.",
    requestedBy: "CT1150",
    requestedOn: "10 Nov 2026",
    status: "Rejected",
    steps: [
      { role: "HR Admin", state: "rejected", by: "Neha Kapoor", on: "11 Nov 2026 11:00 AM", remark: "No strong reason given. Normal leave policy applies." },
      { role: "Management", state: "waiting" },
    ],
    history: [
      { on: "10 Nov 2026 01:20 PM", by: "Kavya Rathore", text: "Raised the request" },
      { on: "11 Nov 2026 11:00 AM", by: "Neha Kapoor", text: "Rejected (HR Admin)" },
    ],
  },
  {
    id: "SP-1022",
    employeeId: "CT1455",
    items: [{ typeId: "early_leave", limit: 45, days: ["Tue", "Thu"] }],
    validity: { permanent: false, from: "2026-12-01", to: "2026-12-31" },
    reason: "Needs to pick up her child from school on Tuesdays and Thursdays this month.",
    requestedBy: "CT1021",
    requestedOn: "27 Nov 2026",
    status: "Sent Back",
    steps: [
      { role: "HR Admin", state: "sent_back", by: "Neha Kapoor", on: "28 Nov 2026 10:30 AM", remark: "Please add the time she will leave at, and if she will cover hours on other days." },
      { role: "Management", state: "waiting" },
    ],
    history: [
      { on: "27 Nov 2026 05:00 PM", by: "Amit Verma", text: "Raised the request" },
      { on: "28 Nov 2026 10:30 AM", by: "Neha Kapoor", text: "Sent back for changes (HR Admin)" },
    ],
  },
  {
    id: "SP-1015",
    employeeId: "CT1412",
    items: [{ typeId: "comp_off", days: allDays }],
    validity: { permanent: false, from: "2026-10-01", to: "2026-11-30" },
    reason: "Release testing on weekends during the October-November release.",
    requestedBy: "CT1021",
    requestedOn: "28 Sep 2026",
    status: "Expired",
    steps: [
      { role: "HR Admin", state: "approved", by: "Neha Kapoor", on: "29 Sep 2026 10:00 AM" },
      { role: "Management", state: "approved", by: "Rajesh Mathur", on: "29 Sep 2026 04:00 PM" },
    ],
    history: [
      { on: "28 Sep 2026 06:00 PM", by: "Amit Verma", text: "Raised the request" },
      { on: "29 Sep 2026 04:00 PM", by: "Rajesh Mathur", text: "Approved (Management). Privileges active." },
      { on: "30 Nov 2026 11:59 PM", by: "System", text: "Expired on the end date" },
    ],
  },
]

/* ---------- helpers ---------- */

/** Approval steps for a new request. Nobody approves their own request:
    if HR Admin raised it, the HR step is skipped and it goes straight to Management. */
export const firstSteps = (requestedBy: string): ApprovalStep[] =>
  employeeById(requestedBy).designation === "HR Admin"
    ? [
        { role: "HR Admin", state: "skipped", remark: "Raised by HR Admin, not needed" },
        { role: "Management", state: "pending" },
      ]
    : [
        { role: "HR Admin", state: "pending" },
        { role: "Management", state: "waiting" },
      ]

/** who the request is waiting on next */
export const nextApprover = (requestedBy: string) =>
  employeeById(requestedBy).designation === "HR Admin" ? "Management" : "HR Admin"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number)
  return `${String(d).padStart(2, "0")} ${months[m - 1]} ${y}`
}

export const validityText = (v: PrivilegeRequest["validity"]) =>
  v.permanent ? "Permanent" : `${fmtDate(v.from)} – ${fmtDate(v.to)}`

/** demo "today" so the sample data reads correctly */
export const TODAY = "2026-12-17"

export const nowStamp = () => "17 Dec 2026 " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase()

export const daysText = (days: string[]) => (days.length === weekDays.length ? "All working days" : days.join(", "))

export const weekNames = ["1st", "2nd", "3rd", "4th", "5th"]

/** "2nd & 4th week" / "every week" */
export const weeksText = (weeks?: number[]) => {
  if (!weeks) return ""
  if (weeks.length === 5) return "every week"
  const names = [...weeks].sort().map((w) => weekNames[w - 1])
  return (names.length > 1 ? names.slice(0, -1).join(", ") + " & " + names[names.length - 1] : names[0]) + " week of the month"
}

/** days + weeks in one line, e.g. "Sat · 2nd & 4th week of the month" */
export const scheduleText = (i: RequestItem) => [daysText(i.days), weeksText(i.weeks)].filter(Boolean).join(" · ")

export const limitText = (item: RequestItem) => {
  const t = privilegeById(item.typeId)
  if (!t?.limit || item.limit === undefined || item.limit === 0) return ""
  return `${t.limit.label.toLowerCase()} ${item.limit} ${t.limit.unit}`
}

/** approved privileges of a request (items not rejected) */
export const grantedItems = (r: PrivilegeRequest) => r.items.filter((i) => i.decision !== "rejected")

export const isActive = (r: PrivilegeRequest) => r.status === "Approved" || r.status === "Partly Approved"
