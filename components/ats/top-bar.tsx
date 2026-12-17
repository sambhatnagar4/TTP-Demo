"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CheckSquare, ListTodo, Building2, Settings, Bell, ChevronDown, ChevronRight, Inbox } from "lucide-react"
import {
  employeeById,
  initialRequests,
  privilegeById,
  type PrivilegeRequest,
} from "@/lib/privileges-data"

/** on other pages: privilege requests waiting for HR Admin (the logged-in demo user) */
const defaultWaiting = initialRequests.filter(
  (r) => r.status === "Pending" && r.steps.some((s) => s.role === "HR Admin" && s.state === "pending"),
)

export type ApprovalsProp = {
  /** requests waiting for the current user */
  items: PrivilegeRequest[]
  /** open one request (Privileges page opens its review popup) */
  onOpen: (id: string) => void
  onViewAll: () => void
}

/** `approvals` is passed by the Privileges page so the list follows the demo role.
    On other pages each row links to the Privileges page and opens that request. */
export function TopBar({ approvals }: { approvals?: ApprovalsProp }) {
  const items = approvals ? approvals.items : defaultWaiting
  const count = items.length
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", close)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("mousedown", close)
      document.removeEventListener("keydown", esc)
    }
  }, [open])

  const row = (r: PrivilegeRequest) => {
    const emp = employeeById(r.employeeId)
    const step = r.steps.find((s) => s.state === "pending")
    const body = (
      <>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">
          {emp.name
            .split(" ")
            .map((p) => p[0])
            .slice(0, 2)
            .join("")}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm text-foreground">{emp.name}</span>
            <span className="shrink-0 text-[11px] text-primary">{r.id}</span>
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {r.items.map((i) => privilegeById(i.typeId)?.name).join(", ")}
          </span>
          <span className="block text-[11px] text-muted-foreground">
            Special privilege · by {employeeById(r.requestedBy).name} · {r.requestedOn}
            {step && ` · your step: ${step.role}`}
          </span>
        </span>
        <ChevronRight className="mt-2 size-4 shrink-0 text-muted-foreground" />
      </>
    )
    const cls = "flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted/50"
    return approvals ? (
      <button
        key={r.id}
        onClick={() => {
          setOpen(false)
          approvals.onOpen(r.id)
        }}
        className={cls}
      >
        {body}
      </button>
    ) : (
      <Link key={r.id} href={`/privileges/?approvals=1&open=${r.id}`} className={cls}>
        {body}
      </Link>
    )
  }

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-5">
      <p className="text-lg font-medium text-foreground">
        Welcome, <span className="text-primary">Samridh</span>
      </p>

      <div className="flex items-center gap-2.5">
        <div ref={box} className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className={
              "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-normal text-foreground hover:bg-muted " +
              (open ? "border-primary/40 bg-primary/5" : "border-border bg-card")
            }
          >
            <CheckSquare className="size-4 text-primary" />
            My Approvals
            {count > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-medium text-primary-foreground">
                {count}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 top-full z-50 mt-2 w-[380px] overflow-hidden rounded-xl border border-border bg-popover shadow-xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <p className="text-sm text-foreground">Waiting for my approval</p>
                <span className="text-xs text-muted-foreground">{count}</span>
              </div>
              {count === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                  <Inbox className="size-6 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Nothing waiting for you</p>
                </div>
              ) : (
                <div className="max-h-[360px] divide-y divide-border overflow-y-auto">{items.map(row)}</div>
              )}
              <div className="border-t border-border px-4 py-2 text-right">
                {approvals ? (
                  <button
                    onClick={() => {
                      setOpen(false)
                      approvals.onViewAll()
                    }}
                    className="text-xs text-primary hover:underline"
                  >
                    View all in Special Privileges
                  </button>
                ) : (
                  <Link href="/privileges/?approvals=1" className="text-xs text-primary hover:underline">
                    View all in Special Privileges
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-normal text-foreground hover:bg-muted">
          <ListTodo className="size-4 text-primary" />
          To Do
        </button>
        <button className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-normal text-foreground hover:bg-muted">
          <Building2 className="size-4 text-muted-foreground" />
          Capsitech
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
        <button className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
          <Settings className="size-5" />
          <span className="sr-only">Settings</span>
        </button>
        <button className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
          <Bell className="size-5" />
          <span className="sr-only">Notifications</span>
        </button>
        <button className="flex items-center gap-1.5 rounded-lg py-1 pl-1 pr-2 hover:bg-muted">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
            S
          </span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </div>
    </header>
  )
}
