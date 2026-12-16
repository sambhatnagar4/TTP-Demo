import { Star } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Tone } from "@/lib/candidate-data"

const toneMap: Record<Tone, string> = {
  success: "bg-success-muted text-success border-transparent",
  warning: "bg-warning-muted text-warning-foreground border-transparent",
  danger: "bg-danger-muted text-danger border-transparent",
  info: "bg-info-muted text-info border-transparent",
  neutral: "bg-muted text-muted-foreground border-border",
}

export function ToneBadge({
  children,
  tone = "neutral",
  className,
  active = true,
}: {
  children: React.ReactNode
  tone?: Tone
  className?: string
  active?: boolean
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-normal",
        active ? toneMap[tone] : "border-border bg-muted/40 text-muted-foreground/60",
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Stars({
  score,
  max = 5,
  size = 14,
}: {
  score: number
  max?: number
  size?: number
}) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${score} out of ${max} stars`}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i + 1 <= Math.round(score)
        return (
          <Star
            key={i}
            style={{ width: size, height: size }}
            className={cn(
              filled ? "fill-warning text-warning" : "fill-muted text-border",
            )}
          />
        )
      })}
    </div>
  )
}

export function RatingBar({ score, max = 5 }: { score: number; max?: number }) {
  const pct = (score / max) * 100
  const tone = score >= 4 ? "bg-success" : score >= 3 ? "bg-warning" : "bg-danger"
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div className={cn("h-full rounded-full transition-all", tone)} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function recommendationTone(rec: string): Tone {
  if (rec === "Strongly Recommended" || rec === "Recommended") return "success"
  if (rec === "Needs Further Evaluation" || rec === "Hold") return "warning"
  if (rec === "Rejected" || rec === "Not Recommended") return "danger"
  return "neutral"
}
