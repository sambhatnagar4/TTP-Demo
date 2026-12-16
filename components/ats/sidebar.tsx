"use client"

import {
  LayoutDashboard,
  CalendarCheck,
  FileText,
  Wallet,
  FileUser,
  BarChart3,
  ChevronsLeft,
  Sparkles,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

const nav = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Attendance", icon: CalendarCheck },
  { label: "Requests", icon: FileText },
  { label: "Payroll", icon: Wallet },
  { label: "Resume", icon: FileUser, active: true },
  { label: "Reports", icon: BarChart3 },
]

export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <Sparkles className="size-8 shrink-0 text-sidebar-foreground" />
        <div className="leading-none">
          <p className="text-base font-extrabold tracking-tight text-sidebar-foreground">TOTAL</p>
          <p className="text-base font-extrabold tracking-tight text-sidebar-foreground">TIMEPAY</p>
        </div>
      </div>

      <nav className="mt-2 flex flex-1 flex-col gap-1 px-3">
        {nav.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.label}
              href={item.active ? "/resume" : "#"}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                item.active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-5 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <button className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:text-sidebar-accent-foreground">
          <ChevronsLeft className="size-5" />
          <span className="sr-only">Collapse sidebar</span>
        </button>
      </div>
    </aside>
  )
}
