"use client"

import Link from "next/link"
import { CheckSquare, ListTodo, Building2, Settings, Bell, ChevronDown } from "lucide-react"
import { initialRequests } from "@/lib/privileges-data"

/** on other pages: privilege requests waiting for HR Admin (the logged-in demo user) */
const defaultApprovals = initialRequests.filter(
  (r) => r.status === "Pending" && r.steps.some((s) => s.role === "HR Admin" && s.state === "pending"),
).length

const approvalsCls =
  "flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-normal text-foreground hover:bg-muted"

/** `approvals` is passed by the Privileges page so the count follows the demo role */
export function TopBar({ approvals }: { approvals?: { count: number; onClick: () => void } }) {
  const count = approvals ? approvals.count : defaultApprovals
  const inner = (
    <>
      <CheckSquare className="size-4 text-primary" />
      My Approvals
      {count > 0 && (
        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-medium text-primary-foreground">
          {count}
        </span>
      )}
    </>
  )
  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-5">
      <p className="text-lg font-medium text-foreground">
        Welcome, <span className="text-primary">Samridh</span>
      </p>

      <div className="flex items-center gap-2.5">
        {approvals ? (
          <button onClick={approvals.onClick} title="Privilege requests waiting for you" className={approvalsCls}>
            {inner}
          </button>
        ) : (
          <Link href="/privileges/?approvals=1" title="Privilege requests waiting for you" className={approvalsCls}>
            {inner}
          </Link>
        )}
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
