"use client"

import { Gauge, ThumbsUp, ThumbsDown, CircleHelp, AlertTriangle } from "lucide-react"
import { type SummaryItem } from "@/lib/candidate-data"
import { ToneBadge, Stars, recommendationTone } from "./primitives"
import { cn } from "@/lib/utils"

function SummaryCell({ item }: { item: SummaryItem }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[11px] font-normal uppercase tracking-wide text-muted-foreground">
        {item.label}
      </p>

      {item.stars !== undefined ? (
        <span className="flex items-center gap-1.5">
          <Stars score={item.stars} size={13} />
          <ToneBadge tone={item.tone}>{item.value}</ToneBadge>
        </span>
      ) : item.clamp ? (
        <div className="group relative">
          <p className="line-clamp-2 cursor-default text-xs leading-snug text-foreground">{item.value}</p>
          <div className="pointer-events-none absolute right-0 bottom-full z-20 mb-1 hidden w-64 max-w-[80vw] rounded-lg border border-border bg-popover p-3 text-xs leading-relaxed text-popover-foreground shadow-lg group-hover:block">
            {item.value}
          </div>
        </div>
      ) : item.tone ? (
        <ToneBadge tone={item.tone}>{item.value}</ToneBadge>
      ) : (
        <p className="truncate text-sm font-medium text-foreground">{item.value}</p>
      )}

      {item.formValue && (
        <p
          title="Different from the employment form. Ask the candidate why."
          className="mt-1 inline-flex items-center gap-1 rounded-md border border-transparent bg-warning-muted px-1.5 py-0.5 text-[11px] font-normal text-warning-foreground"
        >
          <AlertTriangle className="size-3" />
          Form: {item.formValue}
        </p>
      )}

      {item.note && <p className="mt-1 text-[11px] text-muted-foreground">{item.note}</p>}
    </div>
  )
}

const badgeTone = {
  success: "bg-success-muted text-success",
  warning: "bg-warning-muted text-warning-foreground",
  danger: "bg-danger-muted text-danger",
  info: "bg-info-muted text-info",
  neutral: "bg-muted text-muted-foreground",
}

export function HrQuickSummary({
  items,
  recommendation,
  justUpdated,
}: {
  items: SummaryItem[]
  recommendation: string
  justUpdated?: boolean
}) {
  const tone = recommendationTone(recommendation)
  const Icon = tone === "success" ? ThumbsUp : tone === "danger" ? ThumbsDown : CircleHelp
  const diffCount = items.filter((i) => i.formValue).length
  return (
    <section
      className={cn(
        "shrink-0 rounded-xl border bg-card transition-all duration-700",
        justUpdated ? "border-primary ring-2 ring-primary/30" : "border-border",
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Gauge className="size-4 text-primary" />
          HR Quick Summary
          <span className="text-[11px] font-normal text-muted-foreground">· filled from the Interview Scorecard</span>
          {diffCount > 0 && (
            <span
              title="Answers in the screening call that differ from the employment form"
              className="inline-flex items-center gap-1 rounded-md border border-transparent bg-warning-muted px-2 py-0.5 text-[11px] font-medium text-warning-foreground"
            >
              <AlertTriangle className="size-3" />
              {diffCount} {diffCount === 1 ? "difference" : "differences"} from employment form
            </span>
          )}
        </h3>
        <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium", badgeTone[tone])}>
          <Icon className="size-3.5" />
          {recommendation}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-6 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {items.map((item) => (
          <SummaryCell key={item.label} item={item} />
        ))}
      </div>
    </section>
  )
}
