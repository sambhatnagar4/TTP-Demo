"use client"

import { CheckSquare, ListTodo, Building2, Settings, Bell, ChevronDown } from "lucide-react"

export function TopBar() {
  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-5">
      <p className="text-lg font-semibold text-foreground">
        Welcome, <span className="text-primary">Samridh</span>
      </p>

      <div className="flex items-center gap-2.5">
        <button className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted">
          <CheckSquare className="size-4 text-primary" />
          My Approvals
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
            12
          </span>
        </button>
        <button className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted">
          <ListTodo className="size-4 text-primary" />
          To Do
        </button>
        <button className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted">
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
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            S
          </span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </div>
    </header>
  )
}
