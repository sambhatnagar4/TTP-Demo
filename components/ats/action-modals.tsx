"use client"

import { useState } from "react"
import { X, ChevronDown } from "lucide-react"
import { candidate } from "@/lib/candidate-data"
import { cn } from "@/lib/utils"

const fieldCls =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"

export const interviewerOptions = ["Samridh Bhatnagar", "Priyal Harsha", "Devanshi Gajja", "Rahul Mehta"]
export const modeOptions = ["Online", "In-Person", "Telephonic"]

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{children}</label>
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

function Shell({
  title,
  onClose,
  onSave,
  canSave,
  children,
}: {
  title: string
  onClose: () => void
  onSave: () => void
  canSave: boolean
  children: React.ReactNode
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div className="relative z-10 w-full max-w-xl rounded-xl border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground">
            {title} <span className="text-primary">( {candidate.name} )</span>
          </h2>
          <button onClick={onClose} className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="space-y-4 p-5">{children}</div>
        <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
          <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={!canSave}
            className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

const today = () => new Date().toISOString().slice(0, 10)

/* ---------- Forward: send the candidate to another interviewer ---------- */

export type ForwardData = { interviewer: string; mode: string; date: string; remarks: string }

export function ForwardModal({ onClose, onSave }: { onClose: () => void; onSave: (d: ForwardData) => void }) {
  const [d, setD] = useState<ForwardData>({ interviewer: "", mode: "", date: today(), remarks: "" })
  const set = (k: keyof ForwardData, v: string) => setD((x) => ({ ...x, [k]: v }))
  return (
    <Shell title="Forward Candidate" onClose={onClose} onSave={() => onSave(d)} canSave={!!d.interviewer && !!d.mode}>
      <div>
        <Label>Status</Label>
        <input value="Forwarded" readOnly className={cn(fieldCls, "bg-muted/50")} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label>Interviewer</Label>
          <Select value={d.interviewer} onChange={(v) => set("interviewer", v)} placeholder="Select Interviewer" options={interviewerOptions} />
        </div>
        <div>
          <Label>Interview Mode</Label>
          <Select value={d.mode} onChange={(v) => set("mode", v)} placeholder="Select Mode" options={modeOptions} />
        </div>
        <div>
          <Label>Interview Date</Label>
          <input type="date" value={d.date} onChange={(e) => set("date", e.target.value)} className={fieldCls} />
        </div>
      </div>
      <div>
        <Label>Remarks</Label>
        <textarea
          rows={3}
          value={d.remarks}
          onChange={(e) => set("remarks", e.target.value)}
          placeholder="Why are you forwarding? e.g. Technical round needed"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
      </div>
    </Shell>
  )
}

/* ---------- Schedule Callback ---------- */

export type CallbackData = { date: string; time: string; interviewer: string; mode: string; purpose: string }

export function CallbackModal({ onClose, onSave }: { onClose: () => void; onSave: (d: CallbackData) => void }) {
  const [d, setD] = useState<CallbackData>({ date: today(), time: "11:00", interviewer: "", mode: "", purpose: "" })
  const set = (k: keyof CallbackData, v: string) => setD((x) => ({ ...x, [k]: v }))
  return (
    <Shell
      title="Schedule Callback"
      onClose={onClose}
      onSave={() => onSave(d)}
      canSave={!!d.date && !!d.time && !!d.interviewer && !!d.purpose}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Callback Date</Label>
          <input type="date" value={d.date} onChange={(e) => set("date", e.target.value)} className={fieldCls} />
        </div>
        <div>
          <Label>Time</Label>
          <input type="time" value={d.time} onChange={(e) => set("time", e.target.value)} className={fieldCls} />
        </div>
        <div>
          <Label>Assigned To</Label>
          <Select value={d.interviewer} onChange={(v) => set("interviewer", v)} placeholder="Select Person" options={interviewerOptions} />
        </div>
        <div>
          <Label>Mode</Label>
          <Select value={d.mode} onChange={(v) => set("mode", v)} placeholder="Select Mode" options={modeOptions} />
        </div>
      </div>
      <div>
        <Label>Purpose</Label>
        <input
          value={d.purpose}
          onChange={(e) => set("purpose", e.target.value)}
          placeholder="e.g. Discuss salary, technical round"
          className={fieldCls}
        />
      </div>
    </Shell>
  )
}
