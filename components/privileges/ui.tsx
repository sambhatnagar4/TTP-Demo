"use client"

import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { RequestStatus, StepState } from "@/lib/privileges-data"

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  width = "max-w-2xl",
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  subtitle?: React.ReactNode
  width?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4" onMouseDown={onClose}>
      <div
        className={cn("flex max-h-[90vh] w-full flex-col rounded-xl bg-card shadow-xl", width)}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-3.5">
          <div>
            <h2 className="text-base font-medium text-foreground">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted-foreground hover:bg-muted">
            <X className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

export const statusTone: Record<RequestStatus, string> = {
  Pending: "bg-warning-muted text-warning-foreground",
  Approved: "bg-success-muted text-success",
  "Partly Approved": "bg-success-muted text-success",
  Rejected: "bg-danger-muted text-danger",
  "Sent Back": "bg-violet-50 text-violet-700",
  Revoked: "bg-danger-muted text-danger",
  Expired: "bg-muted text-muted-foreground",
}

export function StatusChip({ status, label }: { status: RequestStatus; label?: string }) {
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-xs", statusTone[status])}>
      {label ?? status}
    </span>
  )
}

export const stepTone: Record<StepState, string> = {
  waiting: "text-muted-foreground",
  pending: "text-warning-foreground",
  approved: "text-success",
  rejected: "text-danger",
  sent_back: "text-violet-700",
  skipped: "text-muted-foreground",
}

export const stepLabel: Record<StepState, string> = {
  waiting: "Waiting",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  sent_back: "Sent back",
  skipped: "Not needed",
}

export function Tag({ children, muted, className }: { children: React.ReactNode; muted?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-xs",
        muted ? "bg-muted text-muted-foreground line-through" : "bg-info-muted text-info",
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary",
        className,
      )}
    >
      {initials}
    </span>
  )
}

export function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="mb-1 block text-xs text-muted-foreground">
      {children}
      {required && <span className="text-danger"> *</span>}
    </label>
  )
}

export const fieldCls =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:bg-muted/60 disabled:text-muted-foreground"

export const btn = {
  primary: "rounded-lg bg-primary px-3.5 py-2 text-sm text-primary-foreground hover:bg-primary/90 disabled:opacity-50",
  soft: "rounded-lg bg-primary/5 px-3.5 py-2 text-sm text-primary hover:bg-primary/10",
  ghost: "rounded-lg border border-border px-3.5 py-2 text-sm text-foreground hover:bg-muted",
  danger: "rounded-lg bg-danger-muted px-3.5 py-2 text-sm text-danger hover:bg-danger/15",
  violet: "rounded-lg bg-violet-50 px-3.5 py-2 text-sm text-violet-700 hover:bg-violet-100",
}
