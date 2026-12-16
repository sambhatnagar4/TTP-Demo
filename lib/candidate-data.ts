export type Recommendation =
  | "Strongly Recommended"
  | "Recommended"
  | "Needs Further Evaluation"
  | "Hold"
  | "Rejected"
  | "Not Recommended"

export type Tone = "success" | "warning" | "danger" | "info" | "neutral"

export const candidate = {
  initials: "AJ",
  name: "Anekant Jain",
  email: "anekant.jain@example.com",
  phone: "9800000100",
  code: "R-015062",
  interviewStatus: "Conducted",
  resumeStatus: "Shortlisted",
  basics: {
    birthDate: "-",
    gender: "-",
    mode: "Website",
    domain: "AI / ML",
    post: "AI Engineer",
    experience: "2-3 Years",
    qualification: "B.Tech",
    lastSalary: "8.00",
    expectedSalary: "16.00",
    campaign: "Other",
    location: "Indore",
  },
  about:
    "Full-Stack & Agentic AI Engineer with hands-on experience building autonomous multi-agent workflows, production-grade RAG systems, and scalable web applications.",
}

export type HrTag = { label: string; tone: Tone }

export const hrTags: HrTag[] = [
  { label: "Strong AI", tone: "info" },
  { label: "Python", tone: "info" },
  { label: "Fast Learner", tone: "success" },
  { label: "Communication+", tone: "success" },
  { label: "Immediate Joiner", tone: "success" },
  { label: "Negotiable Salary", tone: "warning" },
  { label: "Good Culture Fit", tone: "success" },
  { label: "Needs Technical Round", tone: "warning" },
]

export type SummaryItem = {
  label: string
  value: string
  tone?: Tone
  stars?: number
  clamp?: boolean
  /** set when the screening answer differs from what the candidate wrote in the employment form */
  formValue?: string
  /** small extra line under the value (e.g. notice period negotiable or not) */
  note?: string
}

export const hrRecommendation: { label: string; tone: Tone } = {
  label: "Recommended",
  tone: "success",
}

export const quickSummary: SummaryItem[] = [
  { label: "Current Designation", value: "AI Engineer" },
  { label: "Current Company", value: "Capsitech Solutions" },
  { label: "Experience", value: "2-3 Years", tone: "info" },
  { label: "Current Location", value: "Indore" },
  { label: "Native Place", value: "Indore" },
  { label: "Notice Period", value: "Immediate", tone: "success" },
  { label: "Willing to Relocate", value: "Yes", tone: "success" },
  { label: "Current/Last CTC", value: "6.6 LPA" },
  { label: "Expected CTC", value: "12 LPA", tone: "info" },
  { label: "Reference", value: "Employee Referral" },
  { label: "Communication", value: "Good", tone: "success", stars: 4 },
  {
    label: "Reason for Switch",
    value:
      "Looking for AI/ML growth and higher compensation after 3 years in the current role, with exposure to production-grade agentic systems.",
    clamp: true,
  },
]

/* ---------- HR questions asked in the Interview Scorecard ----------
   The answers HR fills in the scorecard are what the HR Quick Summary shows. */

export type HrAnswers = {
  designation: string
  company: string
  experience: string
  currentLocation: string
  nativePlace: string
  noticePeriod: string
  /** only asked when the notice period is a number of days (not Immediate) */
  noticeNegotiable: "Yes" | "No" | ""
  relocate: "Yes" | "No" | ""
  lastSalary: string
  currentCtc: string
  expectedCtc: string
  reference: string
  fatherOccupation: string
  communication: number
  reasonForSwitch: string
}

export const initialHrAnswers: HrAnswers = {
  designation: "AI Engineer",
  company: "Capsitech Solutions",
  experience: "2-3 Years",
  currentLocation: "Indore",
  nativePlace: "Indore",
  noticePeriod: "Immediate",
  noticeNegotiable: "",
  relocate: "Yes",
  lastSalary: "55000",
  currentCtc: "6.6",
  expectedCtc: "12",
  reference: "Employee Referral",
  fatherOccupation: "",
  communication: 4,
  reasonForSwitch:
    "Looking for AI/ML growth and higher compensation after 3 years in the current role, with exposure to production-grade agentic systems.",
}

export const experienceOptions = ["Fresher", "0-1 Years", "1-2 Years", "2-3 Years", "3-4 Years", "4+ Years"]
export const noticeOptions = ["Immediate", "15 Days", "30 Days", "45 Days", "60 Days", "90 Days"]
export const referenceOptions = ["Employee Referral", "Website", "Job Portal", "Campus / Campaign", "LinkedIn", "Walk-in", "Other"]
export const communicationLabels = ["", "Poor", "Below Average", "Average", "Good", "Excellent"]

const dash = (v: string) => (v && v.trim() ? v : "-")

/** number of notice days, or 0 for Immediate / empty */
export const noticeDays = (v: string) => {
  const m = /^(\d+)/.exec((v ?? "").trim())
  return m ? Number(m[1]) : 0
}

/** "Negotiable" / "Not negotiable" only when a number of days was given and the question was answered */
export const negotiableNote = (a: Pick<HrAnswers, "noticePeriod" | "noticeNegotiable">) =>
  noticeDays(a.noticePeriod) > 0 && a.noticeNegotiable
    ? a.noticeNegotiable === "Yes"
      ? "Negotiable"
      : "Not negotiable"
    : undefined

/* ---------- Employment form vs screening interview ----------
   Top card = what the candidate filled in the online employment form.
   HR Quick Summary = what he told HR in the screening call.
   If they differ, the summary flags it so HR asks the candidate why. */

const formLpa = (v: string) => (v && !isNaN(Number(v)) ? `${Number(v)} LPA` : v)

/** returns the form value only when it differs from the interview answer */
function diff(formRaw: string, interviewRaw: string, numeric = false): string | undefined {
  const f = (formRaw ?? "").trim()
  const i = (interviewRaw ?? "").trim()
  if (!f || f === "-" || !i) return undefined
  const same = numeric ? Number(f) === Number(i) : f.toLowerCase() === i.toLowerCase()
  if (same) return undefined
  return numeric ? formLpa(f) : f
}

export function buildQuickSummary(a: HrAnswers): SummaryItem[] {
  const comm = a.communication
  const form = candidate.basics
  return [
    { label: "Current Designation", value: dash(a.designation) },
    { label: "Current Company", value: dash(a.company) },
    {
      label: "Experience",
      value: dash(a.experience),
      tone: a.experience ? "info" : undefined,
      formValue: diff(form.experience, a.experience),
    },
    { label: "Current Location", value: dash(a.currentLocation), formValue: diff(form.location, a.currentLocation) },
    { label: "Native Place", value: dash(a.nativePlace) },
    {
      label: "Notice Period",
      value: dash(a.noticePeriod),
      tone: !a.noticePeriod ? undefined : a.noticePeriod === "Immediate" ? "success" : "warning",
      note: negotiableNote(a),
    },
    {
      label: "Willing to Relocate",
      value: dash(a.relocate),
      tone: !a.relocate ? undefined : a.relocate === "Yes" ? "success" : "danger",
    },
    {
      label: "Current/Last CTC",
      value: a.currentCtc ? `${a.currentCtc} LPA` : "-",
      formValue: diff(form.lastSalary, a.currentCtc, true),
    },
    {
      label: "Expected CTC",
      value: a.expectedCtc ? `${a.expectedCtc} LPA` : "-",
      tone: a.expectedCtc ? "info" : undefined,
      formValue: diff(form.expectedSalary, a.expectedCtc, true),
    },
    { label: "Reference", value: dash(a.reference) },
    comm > 0
      ? {
          label: "Communication",
          value: communicationLabels[comm],
          tone: comm >= 4 ? "success" : comm === 3 ? "warning" : "danger",
          stars: comm,
        }
      : { label: "Communication", value: "-" },
    { label: "Reason for Switch", value: dash(a.reasonForSwitch), clamp: true },
  ]
}

/* ---------- Full HR scorecard record (HR Round) ---------- */

export const hrQuestionList = [
  "Why do you want to join us?",
  "Biggest strength",
  "Biggest weakness",
  "Career goal in next 3 years",
  "Any competing offers?",
  "Any constraints?",
]

export type HrAssessmentRow = { id: number; category: string; ranking: string; comment: string }

export type HrScorecardRecord = {
  conductedBy: string
  referredBy: string
  interviewDate: string // yyyy-mm-dd
  interviewMode: string
  joiningDate: string // yyyy-mm-dd
  answers: HrAnswers
  assessment: HrAssessmentRow[]
  questionAnswers: Record<string, string>
  decision: string
  remarks: string
  filledOn: string
}

export const initialHrScorecard: HrScorecardRecord = {
  conductedBy: "Samridh Bhatnagar - CT1739",
  referredBy: "Rohit Jain (Employee)",
  interviewDate: "2026-07-20",
  interviewMode: "Telephonic",
  joiningDate: "2026-08-03",
  answers: initialHrAnswers,
  assessment: [
    { id: 1, category: "Communication Skills", ranking: "Good", comment: "Clear and confident on call" },
    { id: 2, category: "Level Of Preparedness", ranking: "Excellent", comment: "Had read about the company and the role" },
    { id: 3, category: "Attitude Towards Position", ranking: "Good", comment: "Keen on AI/ML work" },
    { id: 4, category: "Timing Flexibility", ranking: "Good", comment: "Okay with India and UK shift" },
    { id: 5, category: "Longevity", ranking: "Average", comment: "Wants fast growth; may look out in 2-3 years" },
  ],
  questionAnswers: {
    "Why do you want to join us?": "Wants to work on production AI systems and own end-to-end delivery.",
    "Biggest strength": "Hands-on with RAG and multi-agent workflows; learns new tools fast.",
    "Biggest weakness": "Little exposure to large-scale distributed systems.",
    "Career goal in next 3 years": "Grow into a Lead AI Engineer and mentor juniors.",
    "Any competing offers?": "No offer in hand right now.",
    "Any constraints?": "None. Can join immediately.",
  },
  decision: "Recommended",
  remarks:
    "Good communication and genuine interest in the role. Salary ask (12 LPA) is on the higher side; technical rounds to confirm depth before offer.",
  filledOn: "20 Jul 2026 04:30 PM",
}

export type NoteRow = { question: string; answer: string }

export const interviewNotes: NoteRow[] = [
  {
    question: "Reason to Switch",
    answer:
      "Seeking a career move for better growth opportunities and higher compensation after 3 years in the current role.",
  },
  {
    question: "Candidate Motivation",
    answer:
      "Excited about working on production-grade agentic AI systems and owning end-to-end delivery.",
  },
  {
    question: "Strengths",
    answer:
      "Strong hands-on skills in RAG, multi-agent workflows, and full-stack delivery. Learns new tools quickly.",
  },
  {
    question: "Weaknesses",
    answer:
      "Limited exposure to large-scale distributed systems; would need mentoring on infra scaling.",
  },
  {
    question: "Career Goals",
    answer:
      "Wants to grow into a Lead AI Engineer role within the next 3 years and mentor junior engineers.",
  },
  {
    question: "Location Preference",
    answer: "Open to relocating; comfortable with the Jodhpur office location.",
  },
  {
    question: "Joining Constraints",
    answer: "Can join immediately. No competing offers currently in hand.",
  },
]

export type Rating = { label: string; score: number }

export const evaluation: Rating[] = [
  { label: "Communication", score: 4 },
  { label: "Confidence", score: 4 },
  { label: "Technical Knowledge", score: 5 },
  { label: "Problem Solving", score: 4 },
  { label: "Culture Fit", score: 4 },
  { label: "Learning Ability", score: 5 },
  { label: "Stability", score: 3 },
  { label: "Overall Impression", score: 4 },
]

export type InterviewHistoryItem = {
  id: string
  date: string
  interviewer: string
  mode: string
  recommendation: Recommendation
  /** "HR Round" = filled through the Interview Scorecard on this page.
   *  "Technical Round N" = Nth interviewer who was sent the tech form link on Outlook. */
  round: string
  status: "Conducted" | "Scheduled" | "Cancelled" | "Forwarded"
}

export const interviewHistory: InterviewHistoryItem[] = [
  {
    id: "4",
    date: "26 Jul 2026",
    interviewer: "Rahul Mehta",
    mode: "In-Person",
    recommendation: "Recommended",
    round: "Technical Round 3",
    status: "Conducted",
  },
  {
    id: "3",
    date: "23 Jul 2026",
    interviewer: "Priyal Harsha",
    mode: "Online",
    recommendation: "Strongly Recommended",
    round: "Technical Round 2",
    status: "Conducted",
  },
  {
    id: "2",
    date: "22 Jul 2026",
    interviewer: "Ankit Sharma",
    mode: "Online",
    recommendation: "Needs Further Evaluation",
    round: "Technical Round 1",
    status: "Conducted",
  },
  {
    id: "1",
    date: "20 Jul 2026",
    interviewer: "Samridh Bhatnagar",
    mode: "Telephonic",
    recommendation: "Recommended",
    round: "HR Round",
    status: "Conducted",
  },
]

/* ---------- Technical Interview Scorecard ----------
   Short form the tech interviewer fills from the link sent on Outlook. */

export const techSkillList = [
  "Core Subject Knowledge",
  "Problem Solving",
  "Hands-on Coding",
  "System Design / Architecture",
  "Tools & Frameworks",
  "Explaining Ideas Clearly",
]

export const techRatingLabels = ["", "Poor", "Below Average", "Average", "Good", "Excellent"]

export type TechSkill = { skill: string; rating: number; comment: string }

export type TechScorecard = {
  duration: string
  topics: string
  skills: TechSkill[]
  strengths: string
  improve: string
  recommendation: Recommendation | ""
  remarks: string
  filledOn: string
}

export const emptyTechScorecard = (): TechScorecard => ({
  duration: "",
  topics: "",
  skills: techSkillList.map((skill) => ({ skill, rating: 0, comment: "" })),
  strengths: "",
  improve: "",
  recommendation: "",
  remarks: "",
  filledOn: "",
})

const sk = (r: number[], c: string[]): TechSkill[] =>
  techSkillList.map((skill, i) => ({ skill, rating: r[i], comment: c[i] ?? "" }))

/** Filled tech scorecards, keyed by the interview row id. */
export const techScorecards: Record<string, TechScorecard> = {
  // Technical Round 1
  "2": {
    duration: "45 min",
    topics: "Python basics, ML fundamentals (bias/variance, overfitting), one live coding task on arrays.",
    skills: sk(
      [4, 3, 3, 2, 4, 3],
      ["Clear on ML basics", "Took hints on the edge cases", "Working code, not optimal", "Not covered in depth", "Good with LangChain, FastAPI", "Okay, a little rushed"],
    ),
    strengths: "Strong hands-on with Python and LLM tooling.",
    improve: "System design is weak; needs a deeper round on scaling.",
    recommendation: "Needs Further Evaluation",
    remarks: "Move to Technical Round 2 with focus on design.",
    filledOn: "22 Jul 2026 05:10 PM",
  },
  // Technical Round 2
  "3": {
    duration: "60 min",
    topics: "RAG pipeline design, vector databases, multi-agent workflow from his project, evaluation of LLM outputs.",
    skills: sk(
      [5, 5, 4, 4, 5, 4],
      ["Very deep on RAG and agents", "Broke the problem down well", "Clean code", "Good answer on caching and queues", "Knows the stack well", "Explained trade-offs clearly"],
    ),
    strengths: "Has built real agentic systems; strong practical knowledge.",
    improve: "Could improve on testing and monitoring in production.",
    recommendation: "Strongly Recommended",
    remarks: "Strong candidate for the AI/ML team.",
    filledOn: "23 Jul 2026 03:40 PM",
  },
  // Technical Round 3
  "4": {
    duration: "40 min",
    topics: "Final round with team lead: past project walkthrough, team fit, code review exercise.",
    skills: sk(
      [4, 4, 4, 4, 4, 5],
      ["Solid", "Good", "Spotted most issues in the code review", "Good", "Good", "Very clear communicator"],
    ),
    strengths: "Good team fit, clear communicator, owns his work.",
    improve: "Needs mentoring on large-scale distributed systems.",
    recommendation: "Recommended",
    remarks: "Okay to go ahead with the offer.",
    filledOn: "26 Jul 2026 01:15 PM",
  },
}

export type Note = {
  id: string
  date: string
  author: string
  priority: Tone
  priorityLabel: string
  content: string
  pinned: boolean
}

export const notes: Note[] = [
  {
    id: "1",
    date: "23 Jul 2026",
    author: "Priyal Harsha",
    priority: "danger",
    priorityLabel: "High",
    content:
      "Candidate expects 12 LPA which is above the band for this role. Escalate to hiring manager before final offer.",
    pinned: true,
  },
  {
    id: "2",
    date: "22 Jul 2026",
    author: "Samridh Bhatnagar",
    priority: "info",
    priorityLabel: "Medium",
    content:
      "Strong on agentic AI. Recommend a focused technical round on distributed systems before closing.",
    pinned: false,
  },
  {
    id: "3",
    date: "21 Jul 2026",
    author: "Samridh Bhatnagar",
    priority: "success",
    priorityLabel: "Low",
    content: "Very responsive on calls. Good communication and clarity of thought.",
    pinned: false,
  },
]

export type FollowUp = {
  id: string
  date: string
  mode: string
  assignedTo: string
  status: Tone
  statusLabel: string
  reminder: string
  outcome: string
}

export const followUps: FollowUp[] = [
  {
    id: "1",
    date: "25 Jul 2026",
    mode: "Phone Call",
    assignedTo: "Priyal Harsha",
    status: "warning",
    statusLabel: "Pending",
    reminder: "25 Jul, 10:00 AM",
    outcome: "Awaiting salary confirmation from candidate.",
  },
  {
    id: "2",
    date: "22 Jul 2026",
    mode: "Email",
    assignedTo: "Samridh Bhatnagar",
    status: "success",
    statusLabel: "Completed",
    reminder: "22 Jul, 04:00 PM",
    outcome: "Sent offer discussion email. Candidate acknowledged.",
  },
]

export type Callback = {
  id: string
  date: string
  time: string
  interviewer: string
  mode: string
  purpose: string
  status: Tone
  statusLabel: string
}

export const callbacks: Callback[] = [
  {
    id: "1",
    date: "26 Jul 2026",
    time: "11:30 AM",
    interviewer: "Samridh Bhatnagar",
    mode: "Online",
    purpose: "Technical round - Distributed systems",
    status: "warning",
    statusLabel: "Pending",
  },
  {
    id: "2",
    date: "22 Jul 2026",
    time: "02:32 PM",
    interviewer: "Samridh Bhatnagar",
    mode: "Online",
    purpose: "HR Review discussion",
    status: "success",
    statusLabel: "Completed",
  },
]

export type Activity = {
  id: string
  type: "rejected" | "shortlisted" | "email" | "conducted" | "forwarded" | "call" | "scheduled"
  title: string
  round?: string
  timestamp: string
  by: string
  lines?: { label: string; value: string }[]
  remark?: string
}

// Newest first. Matches the Interview Scorecard table and the filled scorecards.
export const activities: Activity[] = [
  {
    id: "a1",
    type: "shortlisted",
    title: "Shortlisted",
    timestamp: "26 Jul 2026 04:10 PM",
    by: "Priyal Harsha",
    lines: [{ label: "Email Status", value: "Sent" }],
    remark: "Cleared the HR round and all 3 technical rounds. Moving to offer.",
  },
  {
    id: "a2",
    type: "conducted",
    title: "Conducted",
    round: "Technical Round 3",
    timestamp: "26 Jul 2026 01:15 PM",
    by: "Rahul Mehta",
    lines: [
      { label: "Conducted Mode", value: "In-Person" },
      { label: "Overall Score", value: "4.2 / 5" },
      { label: "Recommendation", value: "Recommended" },
    ],
    remark: "Okay to go ahead with the offer.",
  },
  {
    id: "a3",
    type: "forwarded",
    title: "Forwarded",
    round: "Technical Round 3",
    timestamp: "24 Jul 2026 11:00 AM",
    by: "Samridh Bhatnagar",
    lines: [
      { label: "Interviewer", value: "Rahul Mehta" },
      { label: "Interview Date", value: "26 Jul 2026" },
      { label: "Interview Mode", value: "In-Person" },
    ],
    remark: "Final round with the team lead. Form link sent on Outlook.",
  },
  {
    id: "a4",
    type: "conducted",
    title: "Conducted",
    round: "Technical Round 2",
    timestamp: "23 Jul 2026 03:40 PM",
    by: "Priyal Harsha",
    lines: [
      { label: "Conducted Mode", value: "Online" },
      { label: "Overall Score", value: "4.5 / 5" },
      { label: "Recommendation", value: "Strongly Recommended" },
    ],
    remark: "Strong candidate for the AI/ML team.",
  },
  {
    id: "a5",
    type: "forwarded",
    title: "Forwarded",
    round: "Technical Round 2",
    timestamp: "22 Jul 2026 06:00 PM",
    by: "Samridh Bhatnagar",
    lines: [
      { label: "Interviewer", value: "Priyal Harsha" },
      { label: "Interview Date", value: "23 Jul 2026" },
      { label: "Interview Mode", value: "Online" },
    ],
    remark: "Design-focused round. Form link sent on Outlook.",
  },
  {
    id: "a6",
    type: "conducted",
    title: "Conducted",
    round: "Technical Round 1",
    timestamp: "22 Jul 2026 05:10 PM",
    by: "Ankit Sharma",
    lines: [
      { label: "Conducted Mode", value: "Online" },
      { label: "Overall Score", value: "3.2 / 5" },
      { label: "Recommendation", value: "Needs Further Evaluation" },
    ],
    remark: "Move to Technical Round 2 with focus on design.",
  },
  {
    id: "a7",
    type: "forwarded",
    title: "Forwarded",
    round: "Technical Round 1",
    timestamp: "21 Jul 2026 10:30 AM",
    by: "Samridh Bhatnagar",
    lines: [
      { label: "Interviewer", value: "Ankit Sharma" },
      { label: "Interview Date", value: "22 Jul 2026" },
      { label: "Interview Mode", value: "Online" },
    ],
    remark: "Form link sent on Outlook.",
  },
  {
    id: "a8",
    type: "conducted",
    title: "Conducted",
    round: "HR Round",
    timestamp: "20 Jul 2026 04:30 PM",
    by: "Samridh Bhatnagar",
    lines: [
      { label: "Current/Last CTC", value: "6.6 LPA" },
      { label: "Expected CTC", value: "12 LPA" },
      { label: "Conducted Mode", value: "Telephonic" },
      { label: "Conducted Date", value: "20 Jul 2026" },
      { label: "Hiring Recommendation", value: "Recommended" },
    ],
    remark:
      "Good communication and genuine interest in the role. Salary ask (12 LPA) is on the higher side; technical rounds to confirm depth before offer.",
  },
  {
    id: "a9",
    type: "call",
    title: "Call",
    timestamp: "20 Jul 2026 04:02 PM",
    by: "System Generated",
    remark: "Call Initiated - Answered",
  },
  {
    id: "a10",
    type: "scheduled",
    title: "Scheduled",
    round: "HR Round",
    timestamp: "20 Jul 2026 11:15 AM",
    by: "Samridh Bhatnagar",
    lines: [
      { label: "Interview Date", value: "20 Jul 2026 04:00 PM" },
      { label: "Interviewer", value: "Samridh Bhatnagar" },
      { label: "Interview Mode", value: "Telephonic" },
    ],
    remark: "HR screening call",
  },
  {
    id: "a11",
    type: "call",
    title: "Call",
    timestamp: "20 Jul 2026 11:02 AM",
    by: "System Generated",
    remark: "Call Initiated - Answered",
  },
  {
    id: "a12",
    type: "call",
    title: "Call",
    timestamp: "19 Jul 2026 07:33 PM",
    by: "System Generated",
    remark: "Call Initiated - Missed",
  },
]
