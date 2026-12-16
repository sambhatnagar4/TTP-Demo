"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Search,
  Plus,
  Download,
  RefreshCw,
  Filter,
  ChevronRight,
  ChevronDown,
  ChevronsUpDown,
  FileText,
  Check,
  X,
  Star,
  Circle,
} from "lucide-react"
import { Sidebar } from "@/components/ats/sidebar"
import { TopBar } from "@/components/ats/top-bar"
import { experienceOptions } from "@/lib/candidate-data"
import { resumeRows, type Stage } from "@/lib/resume-list-data"
import { cn } from "@/lib/utils"

/* ---------- small chips ---------- */

const interviewTone: Record<string, string> = {
  Pending: "bg-warning-muted text-warning-foreground",
  Scheduled: "bg-info-muted text-info",
  Forwarded: "bg-violet-50 text-violet-700",
  Conducted: "bg-success-muted text-success",
  "Not Appeared": "bg-danger-muted text-danger",
  Unresponsive: "bg-danger-muted text-danger",
}

const resumeTone = (s: string) =>
  ["Acknowledge", "Submitted", "Shortlisted", "Joined"].includes(s)
    ? "bg-success-muted text-success"
    : ["Rejected", "No Openings", "Did Not Appear", "Not Interested", "Did Not Join"].includes(s)
      ? "bg-danger-muted text-danger"
      : "bg-warning-muted text-warning-foreground"

function Chip({ children, cls }: { children: React.ReactNode; cls: string }) {
  return <span className={cn("inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium", cls)}>{children}</span>
}

const stageStyle: Record<Stage["state"], { cls: string; Icon: React.ComponentType<{ className?: string }>; tip: string }> = {
  pending: { cls: "border-border bg-muted/50 text-muted-foreground", Icon: Circle, tip: "Not done yet" },
  current: { cls: "border-primary/30 bg-primary/10 text-primary", Icon: Circle, tip: "In this stage now" },
  done: { cls: "border-success/30 bg-success-muted text-success", Icon: Check, tip: "Cleared this stage (last one reached)" },
  failed: { cls: "border-danger/30 bg-danger-muted text-danger", Icon: X, tip: "Stopped at this stage" },
  joined: { cls: "border-success bg-success text-white", Icon: Star, tip: "Joined the company" },
}

function StageCell({ stage }: { stage: Stage }) {
  const { cls, Icon, tip } = stageStyle[stage.state]
  return (
    <span title={tip} className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-semibold", cls)}>
      <Icon className={cn("size-3", stage.state === "current" && "fill-primary")} />
      {stage.label}
    </span>
  )
}

function NewTag() {
  return <span className="ml-1 rounded bg-primary px-1 py-px text-[9px] font-bold tracking-wide text-primary-foreground">NEW</span>
}

/* ---------- page ---------- */

export default function ResumeListPage() {
  const [query, setQuery] = useState("")
  const [expFilter, setExpFilter] = useState<string[]>([])
  const [expOpen, setExpOpen] = useState(false)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return resumeRows.filter(
      (r) =>
        (!expFilter.length || expFilter.includes(r.experience)) &&
        (!q || [r.name, r.email, r.phone, r.refNo].some((v) => v.toLowerCase().includes(q))),
    )
  }, [query, expFilter])

  const toggleExp = (o: string) =>
    setExpFilter((f) => (f.includes(o) ? f.filter((x) => x !== o) : [...f, o]))

  const th = "px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap"

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-2.5">
          <div>
            <h1 className="text-base font-semibold text-foreground">Resume</h1>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Home</span>
              <ChevronRight className="size-3" />
              <span className="text-foreground">Resume</span>
            </div>
          </div>
        </div>

        <main className="min-h-0 flex-1 overflow-auto p-4">
          <div className="rounded-xl border border-border bg-card shadow-sm">
            {/* toolbar */}
            <div className="flex flex-wrap items-center justify-end gap-2 border-b border-border px-4 py-3">
              <div className="relative mr-auto w-72 sm:mr-0">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, email, phone, ref no."
                  className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
              <button className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                <Plus className="size-4" /> Resume
              </button>
              <button className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10">
                <Download className="size-4" /> Export
              </button>
              <button className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted" aria-label="Refresh">
                <RefreshCw className="size-4" />
              </button>
              <button className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted" aria-label="Filter">
                <Filter className="size-4" />
              </button>
            </div>

            {/* active filter chips */}
            {expFilter.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2 text-xs">
                <span className="text-muted-foreground">Filtered by experience:</span>
                {expFilter.map((e) => (
                  <button
                    key={e}
                    onClick={() => toggleExp(e)}
                    className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 font-medium text-primary hover:bg-primary/15"
                  >
                    {e} <X className="size-3" />
                  </button>
                ))}
                <button onClick={() => setExpFilter([])} className="text-muted-foreground underline hover:text-foreground">
                  Clear
                </button>
              </div>
            )}

            {/* table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1250px] border-collapse">
                <thead className="bg-muted/40">
                  <tr className="border-b border-border">
                    <th className={th}>S.No.</th>
                    <th className={th}>
                      <span className="inline-flex items-center gap-1">Date <ChevronsUpDown className="size-3" /></span>
                    </th>
                    <th className={th}>
                      <span className="inline-flex items-center gap-1">Ref.No. <ChevronsUpDown className="size-3" /></span>
                    </th>
                    <th className={th}>
                      <span className="inline-flex items-center gap-1">Candidate Name <ChevronsUpDown className="size-3" /></span>
                    </th>
                    <th className={th}>CV</th>
                    <th className={th}>Email</th>
                    <th className={th}>Phone</th>
                    <th className={th}>Domain</th>

                    {/* NEW: Experience with filter (same options as the scorecard) */}
                    <th className={cn(th, "relative bg-primary/5")}>
                      <button
                        onClick={() => setExpOpen((o) => !o)}
                        className={cn("inline-flex items-center gap-1 uppercase", expFilter.length && "text-primary")}
                      >
                        Experience
                        <Filter className={cn("size-3", expFilter.length && "fill-primary")} />
                        <NewTag />
                      </button>
                      {expOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setExpOpen(false)} aria-hidden />
                          <div className="absolute left-2 top-full z-20 mt-1 w-48 rounded-lg border border-border bg-popover p-2 normal-case tracking-normal shadow-lg">
                            <p className="mb-1 px-1 text-[11px] font-semibold text-muted-foreground">Filter by experience</p>
                            {experienceOptions.map((o) => (
                              <label key={o} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm font-normal text-foreground hover:bg-muted">
                                <input
                                  type="checkbox"
                                  checked={expFilter.includes(o)}
                                  onChange={() => toggleExp(o)}
                                  className="accent-primary"
                                />
                                {o}
                              </label>
                            ))}
                            <div className="mt-1 flex justify-between border-t border-border px-1 pt-1.5">
                              <button onClick={() => setExpFilter([])} className="text-xs text-muted-foreground hover:text-foreground">
                                Reset
                              </button>
                              <button onClick={() => setExpOpen(false)} className="text-xs font-semibold text-primary">
                                Done
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </th>

                    {/* NEW: Stage = current / last stage only */}
                    <th className={cn(th, "bg-primary/5")}>
                      <span className="inline-flex items-center">
                        Stage
                        <NewTag />
                      </span>
                    </th>

                    <th className={th}>Interview Status</th>
                    <th className={th}>Resume Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.id} className="border-b border-border text-sm last:border-0 hover:bg-muted/30">
                      <td className="px-3 py-2.5 text-muted-foreground">{i + 1}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-foreground">{r.date}</td>
                      <td className="px-3 py-2.5">
                        <Chip cls="bg-success-muted text-success">{r.refNo}</Chip>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <Link href={`/resume/${r.id}`} className="font-medium text-primary hover:underline">
                          {r.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5">
                        <FileText className="size-4 text-primary" />
                      </td>
                      <td className="px-3 py-2.5 text-foreground">{r.email}</td>
                      <td className="px-3 py-2.5 text-foreground">{r.phone}</td>
                      <td className="max-w-[170px] truncate px-3 py-2.5 text-foreground" title={r.domain}>
                        {r.domain}
                      </td>
                      <td className="whitespace-nowrap bg-primary/[0.02] px-3 py-2.5 text-foreground">{r.experience}</td>
                      <td className="bg-primary/[0.02] px-3 py-2.5">
                        <StageCell stage={r.stage} />
                      </td>
                      <td className="px-3 py-2.5">
                        <Chip cls={interviewTone[r.interviewStatus] ?? "bg-muted text-muted-foreground"}>{r.interviewStatus}</Chip>
                      </td>
                      <td className="px-3 py-2.5">
                        <Chip cls={resumeTone(r.resumeStatus)}>{r.resumeStatus}</Chip>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={12} className="px-3 py-10 text-center text-sm text-muted-foreground">
                        No candidates match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* pagination */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <span>Total {rows.length} items</span>
                <span className="flex size-7 items-center justify-center rounded-md border border-primary text-primary">1</span>
                <span className="flex items-center gap-1 rounded-md border border-border px-2 py-1">
                  12 / page <ChevronDown className="size-3" />
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
