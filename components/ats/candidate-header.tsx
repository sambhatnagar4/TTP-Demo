"use client"

import { Mail, Phone, Eye, RefreshCw, Pencil } from "lucide-react"
import { candidate } from "@/lib/candidate-data"

const basics: { label: string; value: string }[] = [
  { label: "Birth Date", value: candidate.basics.birthDate },
  { label: "Gender", value: candidate.basics.gender },
  { label: "Mode", value: candidate.basics.mode },
  { label: "Domain", value: candidate.basics.domain },
  { label: "Post", value: candidate.basics.post },
  { label: "Experience", value: candidate.basics.experience },
  { label: "Qualification", value: candidate.basics.qualification },
  { label: "Current/Last CTC", value: `₹${Number(candidate.basics.lastSalary)} LPA` },
  { label: "Expected CTC", value: `₹${Number(candidate.basics.expectedSalary)} LPA` },
  { label: "Campaign", value: candidate.basics.campaign },
  { label: "Location", value: candidate.basics.location },
]

export function CandidateHeader() {
  return (
    <section className="shrink-0 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-muted-foreground/70 text-xl font-semibold text-card">
          {candidate.initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold text-foreground">{candidate.name}</h1>
                <span className="inline-flex items-center rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {candidate.code}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Mail className="size-4" />
                  {candidate.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="size-4" />
                  {candidate.phone}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10">
                  <Eye className="size-4" />
                  Resume
                </button>
                <button className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted">
                  <RefreshCw className="size-4" />
                  <span className="sr-only">Refresh</span>
                </button>
                <button className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted">
                  <Pencil className="size-4" />
                  <span className="sr-only">Edit</span>
                </button>
                <label className="ml-1 flex items-center gap-2 text-sm text-muted-foreground">
                  <input type="checkbox" className="size-4 rounded border-border accent-primary" />
                  Admin View Only
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Basic details grid */}
      <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-border pt-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {basics.map((b) => (
          <div key={b.label} className="min-w-0 border-l-2 border-border/60 pl-3">
            <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">{b.label}</p>
            <p className="mt-1 truncate text-base font-semibold text-foreground">{b.value}</p>
          </div>
        ))}
        <div className="col-span-2 min-w-0 border-l-2 border-border/60 pl-3 sm:col-span-3 lg:col-span-4 xl:col-span-6">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">About</p>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-foreground">{candidate.about}</p>
        </div>
      </div>
    </section>
  )
}
