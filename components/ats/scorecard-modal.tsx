"use client"

import { useState } from "react"
import {
  X,
  ChevronDown,
  CalendarDays,
  MessagesSquare,
  ClipboardCheck,
  MessageCircleQuestion,
  Gavel,
  StickyNote,
  Plus,
  Trash2,
  Star,
  ArrowRight,
} from "lucide-react"
import {
  candidate,
  type HrAnswers,
  experienceOptions,
  noticeDays,
  referenceOptions,
  communicationLabels,
  hrQuestionList,
  type HrScorecardRecord,
} from "@/lib/candidate-data"
import { cn } from "@/lib/utils"

type SectionId = "interview" | "hr" | "assessment" | "questions" | "decision" | "remarks"

const sections: {
  id: SectionId
  title: string
  icon: React.ComponentType<{ className?: string }>
  hint?: string
}[] = [
  { id: "interview", title: "Interview Details", icon: CalendarDays },
  { id: "hr", title: "HR Questions", icon: MessagesSquare, hint: "Answers fill the HR Quick Summary" },
  { id: "assessment", title: "HR Assessment", icon: ClipboardCheck },
  { id: "questions", title: "Interview Questions Summary", icon: MessageCircleQuestion },
  { id: "decision", title: "Hiring Recommendation", icon: Gavel },
  { id: "remarks", title: "Final HR Remarks", icon: StickyNote },
]

const interviewers = [
  "Samridh Bhatnagar - CT1739",
  "Priyal Harsha",
  "Devanshi Gajja",
  "Rahul Mehta",
]

const interviewModes = ["Online", "In-Person", "Telephonic"]

// Same categories as the live TTP scorecard
const assessmentCategories = [
  "Level Of Preparedness",
  "Subject Expertise",
  "Communication Skills",
  "Work Experience",
  "Technical Skills",
  "Command On English",
  "Written Communication",
  "Interpersonal Skills",
  "Timing Flexibility",
  "Professional Expectations",
  "Inquisitive",
  "Open To Learning New Skills",
  "Attitude Towards Position",
  "Ability To Lead",
  "Ability To Take Initiative",
  "Marriage Prospective",
  "Longevity",
]

const assessmentRankings = ["Excellent", "Good", "Average", "Below Average", "Poor"]

type AssessmentRow = { id: number; category: string; ranking: string; comment: string }

const decisions = [
  { label: "Strongly Recommended", tone: "success" },
  { label: "Recommended", tone: "success" },
  { label: "Needs Further Evaluation", tone: "warning" },
  { label: "Hold", tone: "warning" },
  { label: "Not Recommended", tone: "danger" },
] as const

/* ---------- small form pieces ---------- */

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">{children}</label>
}

const fieldCls =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(fieldCls, props.className)} />
}

function MoneyInput({
  value,
  onChange,
  placeholder,
  suffix,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  suffix?: string
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
      <input
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
        placeholder={placeholder}
        className={cn(fieldCls, "pl-7", suffix && "pr-12")}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-normal text-muted-foreground">
          {suffix}
        </span>
      )}
    </div>
  )
}

function Select({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  options: string[]
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldCls, "appearance-none pr-8", value ? "text-foreground" : "text-muted-foreground")}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}

function YesNo({
  name,
  value,
  onChange,
  disabled,
}: {
  name: string
  value: string
  onChange: (v: "Yes" | "No") => void
  disabled?: boolean
}) {
  return (
    <div className="flex gap-2">
      {(["Yes", "No"] as const).map((opt) => (
        <button
          key={opt}
          type="button"
          disabled={disabled}
          onClick={() => onChange(opt)}
          aria-pressed={value === opt}
          name={name}
          className={cn(
            "h-9 flex-1 rounded-lg border text-sm font-normal transition-colors",
            disabled
              ? "cursor-not-allowed border-input bg-muted/60 text-muted-foreground/50"
              : value === opt
              ? opt === "Yes"
                ? "border-success bg-success-muted text-success"
                : "border-danger bg-danger-muted text-danger"
              : "border-input text-muted-foreground hover:bg-muted",
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

/** Notice period: Immediate, or a number of days. "Negotiable?" only opens when days are entered. */
function NoticePeriod({
  value,
  negotiable,
  onChange,
  onNegotiable,
}: {
  value: string
  negotiable: string
  onChange: (v: string) => void
  onNegotiable: (v: "Yes" | "No" | "") => void
}) {
  const immediate = value === "Immediate"
  const days = noticeDays(value)
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <p className="mb-1 text-[11px] text-muted-foreground">Notice period</p>
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={immediate}
            onClick={() => {
              onChange(immediate ? "" : "Immediate")
              onNegotiable("")
            }}
            className={cn(
              "h-9 shrink-0 rounded-lg border px-3 text-sm transition-colors",
              immediate ? "border-success bg-success-muted text-success" : "border-input text-muted-foreground hover:bg-muted",
            )}
          >
            Immediate
          </button>
          <div className="relative flex-1">
            <input
              inputMode="numeric"
              value={days ? String(days) : ""}
              onChange={(e) => {
                const n = e.target.value.replace(/[^0-9]/g, "").slice(0, 3)
                onChange(n && Number(n) > 0 ? `${Number(n)} Days` : "")
                if (!n || Number(n) === 0) onNegotiable("")
              }}
              placeholder="or no. of days"
              className={cn(fieldCls, "pr-12")}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              days
            </span>
          </div>
        </div>
      </div>
      <div>
        <p className={cn("mb-1 text-[11px]", days ? "text-muted-foreground" : "text-muted-foreground/50")}>
          Is the notice period negotiable?
        </p>
        <YesNo name="noticeNegotiable" value={negotiable} onChange={onNegotiable} disabled={!days} />
      </div>
    </div>
  )
}

/** One HR question: the question HR asks, the answer box, and which summary field it fills. */
function Question({
  q,
  fills,
  wide,
  children,
}: {
  q: string
  fills?: string
  wide?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={cn("rounded-lg border border-border bg-muted/20 p-3", wide && "sm:col-span-2")}>
      <p className="mb-2 text-sm font-normal text-foreground">{q}</p>
      {children}
      {fills && (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground">
          <ArrowRight className="size-3 text-primary" />
          Shows in summary as <span className="font-medium text-primary">{fills}</span>
        </p>
      )}
    </div>
  )
}

/* ---------- the modal ---------- */

export function ScorecardModal({
  open,
  onClose,
  record,
  onSave,
}: {
  open: boolean
  onClose: () => void
  record: HrScorecardRecord
  onSave: (record: HrScorecardRecord) => void
}) {
  if (!open) return null
  return <ScorecardForm onClose={onClose} record={record} onSave={onSave} />
}

function ScorecardForm({
  onClose,
  record,
  onSave,
}: {
  onClose: () => void
  record: HrScorecardRecord
  onSave: (record: HrScorecardRecord) => void
}) {
  const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>({
    interview: true,
    hr: true,
    assessment: true,
    questions: false,
    decision: true,
    remarks: false,
  })
  const [hr, setHr] = useState<HrAnswers>(record.answers)
  const [conductedBy, setConductedBy] = useState(record.conductedBy || interviewers[0])
  const [interviewDate, setInterviewDate] = useState(record.interviewDate || new Date().toISOString().slice(0, 10))
  const [interviewMode, setInterviewMode] = useState(record.interviewMode)
  const [joiningDate, setJoiningDate] = useState(record.joiningDate)
  const [referredBy, setReferredBy] = useState(record.referredBy)
  const [assessmentRows, setAssessmentRows] = useState<AssessmentRow[]>(
    record.assessment.length ? record.assessment : [{ id: 1, category: "", ranking: "", comment: "" }],
  )
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>(record.questionAnswers)
  const [remarks, setRemarks] = useState(record.remarks)
  const [decision, setDecision] = useState<string>(record.decision)
  const [hoverStar, setHoverStar] = useState(0)

  const save = () =>
    onSave({
      conductedBy,
      referredBy,
      interviewDate,
      interviewMode,
      joiningDate,
      answers: hr,
      assessment: assessmentRows.filter((r) => r.category),
      questionAnswers,
      decision,
      remarks,
      filledOn: new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    })

  const set = <K extends keyof HrAnswers>(key: K, value: HrAnswers[K]) => setHr((h) => ({ ...h, [key]: value }))
  const toggle = (id: SectionId) => setOpenSections((s) => ({ ...s, [id]: !s[id] }))

  const updateRow = (id: number, patch: Partial<AssessmentRow>) =>
    setAssessmentRows((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  const addRow = () =>
    setAssessmentRows((rows) => [...rows, { id: Date.now(), category: "", ranking: "", comment: "" }])
  const removeRow = (id: number) =>
    setAssessmentRows((rows) => (rows.length > 1 ? rows.filter((r) => r.id !== id) : rows))

  const usedCategories = assessmentRows.map((r) => r.category).filter(Boolean)
  const shownStars = hoverStar || hr.communication

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col rounded-xl border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-base font-medium text-foreground">
            Add Interview Scorecard <span className="text-primary">( {candidate.name} )</span>
          </h2>
          <button onClick={onClose} className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {sections.map((section) => {
            const isOpen = openSections[section.id]
            const Icon = section.icon
            return (
              <div key={section.id} className="overflow-hidden rounded-lg border border-border">
                <button
                  onClick={() => toggle(section.id)}
                  className="flex w-full items-center justify-between gap-2 bg-muted/50 px-4 py-2.5 text-left"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Icon className="size-4 text-primary" />
                    {section.title}
                    {section.hint && (
                      <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-normal text-primary">
                        {section.hint}
                      </span>
                    )}
                  </span>
                  <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                </button>

                {isOpen && (
                  <div className="border-t border-border p-4">
                    {section.id === "interview" && (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <Label>Candidate Name</Label>
                          <Input value={candidate.name} readOnly className="bg-muted/50" />
                        </div>
                        <div>
                          <Label>Conducted By</Label>
                          <Select value={conductedBy} onChange={setConductedBy} placeholder="Select Interviewer" options={interviewers} />
                        </div>
                        <div>
                          <Label>Referred By</Label>
                          <Input value={referredBy} onChange={(e) => setReferredBy(e.target.value)} placeholder="Referred By" />
                        </div>
                        <div>
                          <Label>Interview Date</Label>
                          <Input type="date" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} />
                        </div>
                        <div>
                          <Label>Interview Mode</Label>
                          <Select value={interviewMode} onChange={setInterviewMode} placeholder="Select Mode" options={interviewModes} />
                        </div>
                        <div>
                          <Label>Joining Date</Label>
                          <Input type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} />
                        </div>
                      </div>
                    )}

                    {section.id === "hr" && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Question q="What is your current designation?" fills="Current Designation">
                          <Input value={hr.designation} onChange={(e) => set("designation", e.target.value)} placeholder="e.g. AI Engineer" />
                        </Question>
                        <Question q="Which company are you working in right now?" fills="Current Company">
                          <Input value={hr.company} onChange={(e) => set("company", e.target.value)} placeholder="Company name" />
                        </Question>
                        <Question q="How much total work experience do you have?" fills="Experience">
                          <Select value={hr.experience} onChange={(v) => set("experience", v)} placeholder="Select Experience" options={experienceOptions} />
                        </Question>
                        <Question q="Where do you live right now?" fills="Current Location">
                          <Input value={hr.currentLocation} onChange={(e) => set("currentLocation", e.target.value)} placeholder="City" />
                        </Question>
                        <Question q="What is your notice period?" fills="Notice Period" wide>
                          <NoticePeriod
                            value={hr.noticePeriod}
                            negotiable={hr.noticeNegotiable}
                            onChange={(v) => set("noticePeriod", v)}
                            onNegotiable={(v) => set("noticeNegotiable", v)}
                          />
                        </Question>
                        <Question q="What is your native place?" fills="Native Place">
                          <Input value={hr.nativePlace} onChange={(e) => set("nativePlace", e.target.value)} placeholder="City / Town" />
                        </Question>
                        <Question q="Are you willing to relocate to Jodhpur?" fills="Willing to Relocate">
                          <YesNo name="relocate" value={hr.relocate} onChange={(v) => set("relocate", v)} />
                        </Question>
                        <Question q="What was your last salary (per month)?">
                          <MoneyInput value={hr.lastSalary} onChange={(v) => set("lastSalary", v)} placeholder="0.00" suffix="/ month" />
                        </Question>
                        <Question q="What is your current/last CTC?" fills="Current/Last CTC">
                          <MoneyInput value={hr.currentCtc} onChange={(v) => set("currentCtc", v)} placeholder="0.0" suffix="LPA" />
                        </Question>
                        <Question q="What is your expected CTC?" fills="Expected CTC">
                          <MoneyInput value={hr.expectedCtc} onChange={(v) => set("expectedCtc", v)} placeholder="0.0" suffix="LPA" />
                        </Question>
                        <Question q="How did you hear about this job?" fills="Reference">
                          <Select value={hr.reference} onChange={(v) => set("reference", v)} placeholder="Select Source" options={referenceOptions} />
                        </Question>
                        <Question q="What is your father's occupation?">
                          <Input value={hr.fatherOccupation} onChange={(e) => set("fatherOccupation", e.target.value)} placeholder="Father's Occupation" />
                        </Question>
                        <Question q="HR rating: how good is the candidate's communication?" fills="Communication">
                          <div className="flex h-9 items-center gap-3" onMouseLeave={() => setHoverStar(0)}>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  onMouseEnter={() => setHoverStar(n)}
                                  onClick={() => set("communication", n)}
                                  aria-label={`${n} star`}
                                >
                                  <Star
                                    className={cn(
                                      "size-6 transition-colors",
                                      n <= shownStars ? "fill-warning text-warning" : "fill-muted text-border",
                                    )}
                                  />
                                </button>
                              ))}
                            </div>
                            <span className="text-sm font-normal text-foreground">{communicationLabels[shownStars] || "Not rated"}</span>
                          </div>
                        </Question>
                        <Question q="Why do you want to switch your job?" fills="Reason for Switch" wide>
                          <textarea
                            rows={2}
                            value={hr.reasonForSwitch}
                            onChange={(e) => set("reasonForSwitch", e.target.value)}
                            placeholder="Enter reason for switch"
                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
                          />
                        </Question>
                      </div>
                    )}

                    {section.id === "assessment" && (
                      <div className="space-y-3">
                        {assessmentRows.map((row) => (
                          <div key={row.id} className="grid grid-cols-1 gap-3 sm:grid-cols-[1.2fr_1fr_1.4fr_auto] sm:items-end">
                            <div>
                              <Label>Category</Label>
                              <Select
                                value={row.category}
                                placeholder="Select Category"
                                options={assessmentCategories.filter((c) => c === row.category || !usedCategories.includes(c))}
                                onChange={(v) => updateRow(row.id, { category: v })}
                              />
                            </div>
                            <div>
                              <Label>Ranking</Label>
                              <Select
                                value={row.ranking}
                                placeholder="Select Ranking"
                                options={assessmentRankings}
                                onChange={(v) => updateRow(row.id, { ranking: v })}
                              />
                            </div>
                            <div>
                              <Label>Comments</Label>
                              <Input
                                value={row.comment}
                                placeholder="Add Comment"
                                onChange={(e) => updateRow(row.id, { comment: e.target.value })}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeRow(row.id)}
                              disabled={assessmentRows.length === 1}
                              aria-label="Remove category"
                              className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={addRow}
                          className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-2 text-sm font-normal text-primary hover:bg-primary/15"
                        >
                          <Plus className="size-4" /> Add New
                        </button>
                      </div>
                    )}

                    {section.id === "questions" && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {hrQuestionList.map((q) => (
                          <div key={q}>
                            <Label>{q}</Label>
                            <Input
                              value={questionAnswers[q] ?? ""}
                              onChange={(e) => setQuestionAnswers((a) => ({ ...a, [q]: e.target.value }))}
                              placeholder="Enter response"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {section.id === "decision" && (
                      <div className="flex flex-wrap gap-2">
                        {decisions.map((d) => (
                          <button
                            key={d.label}
                            type="button"
                            onClick={() => setDecision(d.label)}
                            className={cn(
                              "rounded-lg border px-3 py-1.5 text-sm font-normal transition-colors",
                              decision === d.label
                                ? d.tone === "success"
                                  ? "border-success bg-success-muted text-success"
                                  : d.tone === "warning"
                                    ? "border-warning bg-warning-muted text-warning-foreground"
                                    : "border-danger bg-danger-muted text-danger"
                                : "border-border text-muted-foreground hover:bg-muted",
                            )}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {section.id === "remarks" && (
                      <div>
                        <textarea
                          rows={4}
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          placeholder="Add Remark"
                          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
                        />
                        <p className="mt-2 text-xs text-muted-foreground">
                          Note: Provide any additional comments to support your assessment and recommendation.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border px-5 py-4">
          <p className="text-xs text-muted-foreground">Saving updates the HR Quick Summary on the candidate page.</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm font-normal text-foreground hover:bg-muted">
              Cancel
            </button>
            <button
              onClick={save}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-normal text-primary-foreground hover:bg-primary/90"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
