"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronRight, Eye, Plus, Search, Trash2, UserPlus, ArrowRight, Ban, SlidersHorizontal } from "lucide-react"
import { Sidebar } from "@/components/ats/sidebar"
import { TopBar } from "@/components/ats/top-bar"
import { cn } from "@/lib/utils"
import {
  TODAY,
  employeeById,
  employees,
  fmtDate,
  grantedItems,
  initialRequesters,
  firstSteps,
  nextApprover,
  initialRequesterLog,
  initialRequests,
  isActive,
  nowStamp,
  privilegeById,
  privilegeTypes,
  roles,
  validityText,
  type AllowedPrivilege,
  type HistoryEntry,
  type PrivilegeCategory,
  type PrivilegeRequest,
  type PrivilegeType,
  type RequestScope,
  type Requester,
  type Role,
} from "@/lib/privileges-data"
import { Avatar, Label, Modal, StatusChip, Tag, btn, fieldCls } from "@/components/privileges/ui"
import { AllowedPicker } from "@/components/privileges/allowed-picker"
import { AddPrivilegeModal } from "@/components/privileges/add-privilege-modal"
import { NewRequestModal, type NewRequestDraft } from "@/components/privileges/new-request-modal"
import { RequestDetailModal, type Decision } from "@/components/privileges/request-detail-modal"

type Tab = "requests" | "active" | "requesters" | "types"
type Filter = "all" | "mine" | "Pending" | "Approved" | "Rejected" | "Sent Back" | "Ended"

const th = "px-3 py-2.5 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground whitespace-nowrap"
const td = "px-3 py-2.5 text-sm"
const scopes: RequestScope[] = ["Own team", "Own department", "Anyone"]
const categories: PrivilegeCategory[] = ["Timing", "Punch & Location", "Leave & Work"]

const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00")
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}
const endingSoon = (r: PrivilegeRequest) => !r.validity.permanent && r.validity.to <= addDays(TODAY, 30)

export default function PrivilegesPage() {
  const [role, setRole] = useState<Role>("teamLeader")
  const meId = roles.find((r) => r.id === role)!.person
  const me = employeeById(meId)

  const [requests, setRequests] = useState<PrivilegeRequest[]>(initialRequests)
  const [requesters, setRequesters] = useState<Requester[]>(initialRequesters)
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(privilegeTypes.map((t) => [t.id, t.enabled])),
  )

  const [tab, setTab] = useState<Tab>("requests")
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const [newOpen, setNewOpen] = useState(false)
  const [editing, setEditing] = useState<PrivilegeRequest | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [revoking, setRevoking] = useState<PrivilegeRequest | null>(null)
  const [revokeRemark, setRevokeRemark] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [addEmp, setAddEmp] = useState("")
  const [addScope, setAddScope] = useState<RequestScope>("Own team")
  const [addAllowed, setAddAllowed] = useState<AllowedPrivilege[]>([])
  const [log, setLog] = useState<HistoryEntry[]>(initialRequesterLog)
  const [editReqId, setEditReqId] = useState<string | null>(null)
  const [editAllowed, setEditAllowed] = useState<AllowedPrivilege[]>([])
  const [addPrivOpen, setAddPrivOpen] = useState(false)
  /** privileges Management added in this session: id -> who / when */
  const [addedTypes, setAddedTypes] = useState<Record<string, string>>({})
  const logChange = (text: string) => setLog((l) => [{ on: nowStamp(), by: me.name, text }, ...l])
  const pName = (id: string) => privilegeById(id)?.name ?? id
  const [toast, setToast] = useState("")

  // opened from "My Approvals" on another page: show HR Admin's waiting list
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (q.has("approvals")) {
      setRole("hrAdmin")
      setTab("requests")
      setFilter("mine")
      const id = q.get("open")
      if (id) setViewId(id)
    }
  }, [])

  const flash = (m: string) => {
    setToast(m)
    setTimeout(() => setToast(""), 2600)
  }

  const isApprover = role !== "teamLeader"
  const canRequest = requesters.some((r) => r.employeeId === meId)
  const myStep = role === "hrAdmin" ? "HR Admin" : role === "management" ? "Management" : null
  const waitingForMe = (r: PrivilegeRequest) =>
    r.status === "Pending" && !!myStep && r.steps.some((s) => s.role === myStep && s.state === "pending")

  /** team leader sees only what he raised or his own team; approvers see everything */
  const visible = useMemo(
    () =>
      role === "teamLeader"
        ? requests.filter((r) => r.requestedBy === meId || employeeById(r.employeeId).reportsTo === meId)
        : requests,
    [requests, role, meId],
  )

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return visible.filter((r) => {
      const st =
        filter === "all" ||
        (filter === "mine" && waitingForMe(r)) ||
        (filter === "Approved" && isActive(r)) ||
        (filter === "Ended" && (r.status === "Expired" || r.status === "Revoked")) ||
        r.status === filter
      const emp = employeeById(r.employeeId)
      return st && (!q || [emp.name, emp.id, r.id].some((v) => v.toLowerCase().includes(q)))
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, filter, query, role])

  const active = visible.filter(isActive)
  const stats = [
    isApprover
      ? { label: "Waiting for my approval", value: visible.filter(waitingForMe).length, onClick: () => (setTab("requests"), setFilter("mine")) }
      : { label: "My requests pending", value: visible.filter((r) => r.status === "Pending").length, onClick: () => (setTab("requests"), setFilter("Pending")) },
    { label: "Sent back for changes", value: visible.filter((r) => r.status === "Sent Back").length, onClick: () => (setTab("requests"), setFilter("Sent Back")) },
    { label: "Employees with privileges", value: new Set(active.map((r) => r.employeeId)).size, onClick: () => setTab("active") },
    { label: "Ending in 30 days", value: active.filter(endingSoon).length, onClick: () => setTab("active") },
  ]

  /* ---------- actions ---------- */

  const submitNew = (d: NewRequestDraft) => {
    if (editing) {
      setRequests((all) =>
        all.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                ...d,
                status: "Pending",
                steps: firstSteps(r.requestedBy),
                history: [...r.history, { on: nowStamp(), by: me.name, text: "Changed and sent again" }],
              }
            : r,
        ),
      )
      flash(`${editing.id} sent again to ${nextApprover(editing.requestedBy)}`)
    } else {
      const id = `SP-${Math.max(...requests.map((r) => Number(r.id.slice(3)))) + 1}`
      const req: PrivilegeRequest = {
        id,
        ...d,
        requestedBy: meId,
        requestedOn: fmtDate(TODAY),
        status: "Pending",
        steps: firstSteps(meId),
        history: [
          {
            on: nowStamp(),
            by: me.name,
            text: nextApprover(meId) === "Management" ? "Raised the request (HR step not needed, sent to Management)" : "Raised the request",
          },
        ],
      }
      setRequests((all) => [req, ...all])
      flash(`${id} raised · waiting for ${nextApprover(meId)}`)
    }
    setNewOpen(false)
    setEditing(null)
    setTab("requests")
    setFilter("all")
  }

  const decide = (id: string, decision: Decision, remark: string, keep: string[]) => {
    setRequests((all) =>
      all.map((r) => {
        if (r.id !== id) return r
        const idx = r.steps.findIndex((s) => s.state === "pending")
        const step = r.steps[idx]
        const stamp = nowStamp()
        const steps = r.steps.map((s, i) =>
          i === idx
            ? { ...s, state: decision === "approve" ? "approved" : decision === "reject" ? "rejected" : "sent_back", by: me.name, on: stamp, remark: remark || undefined }
            : s,
        ) as PrivilegeRequest["steps"]

        if (decision !== "approve") {
          return {
            ...r,
            steps,
            status: decision === "reject" ? "Rejected" : "Sent Back",
            history: [...r.history, { on: stamp, by: me.name, text: `${decision === "reject" ? "Rejected" : "Sent back for changes"} (${step.role})` }],
          }
        }

        const items = r.items.map((i) => (i.decision === "rejected" || keep.includes(i.typeId) ? i : { ...i, decision: "rejected" as const }))
        const asked = r.items.filter((i) => i.decision !== "rejected").length
        const part = keep.length < asked ? `Approved ${keep.length} of ${asked} privileges` : "Approved"
        const last = idx === r.steps.length - 1
        if (!last) steps[idx + 1] = { ...steps[idx + 1], state: "pending" }
        const final = items.map((i) => (i.decision === "rejected" ? i : { ...i, decision: last ? ("approved" as const) : i.decision }))
        return {
          ...r,
          items: final,
          steps,
          status: last ? (final.some((i) => i.decision === "rejected") ? "Partly Approved" : "Approved") : "Pending",
          history: [
            ...r.history,
            { on: stamp, by: me.name, text: last ? `${part} (${step.role}). Privileges active.` : `${part} (${step.role}) and sent to ${r.steps[idx + 1].role}` },
          ],
        }
      }),
    )
    flash(
      decision === "approve"
        ? myStep === "HR Admin"
          ? `${id} approved · sent to Management`
          : `${id} approved · privileges are now active`
        : decision === "reject"
          ? `${id} rejected`
          : `${id} sent back to the requester`,
    )
    setViewId(null)
  }

  const revoke = () => {
    if (!revoking || revokeRemark.trim().length < 3) return
    setRequests((all) =>
      all.map((r) =>
        r.id === revoking.id
          ? { ...r, status: "Revoked", history: [...r.history, { on: nowStamp(), by: me.name, text: `Revoked: ${revokeRemark.trim()}` }] }
          : r,
      ),
    )
    flash(`${revoking.id} revoked · normal rules apply again`)
    setRevoking(null)
    setRevokeRemark("")
  }

  const addRequester = () => {
    if (!addEmp || addAllowed.length === 0) return
    setRequesters((rs) => [...rs, { employeeId: addEmp, scope: addScope, allowed: addAllowed, addedBy: me.name, addedOn: fmtDate(TODAY) }])
    logChange(`Added ${employeeById(addEmp).name} (${addScope}) with ${addAllowed.length} privileges`)
    flash(`${employeeById(addEmp).name} can now raise requests`)
    setAddOpen(false)
    setAddEmp("")
    setAddScope("Own team")
    setAddAllowed([])
  }

  const addPrivilege = (t: PrivilegeType) => {
    // demo only: the shared list lives in memory, so every tab and form sees the new privilege
    if (!privilegeTypes.some((x) => x.id === t.id)) privilegeTypes.push(t)
    setEnabled((e) => ({ ...e, [t.id]: t.enabled }))
    setAddedTypes((a) => ({ ...a, [t.id]: `${me.name} · ${fmtDate(TODAY)}` }))
    logChange(`New privilege added: ${t.name} (${t.category})${t.enabled ? "" : ", switched off"}`)
    flash(`${t.name} added · HR Admin can now give it to team leaders`)
    setAddPrivOpen(false)
  }

  const saveAllowed = () => {
    const q = requesters.find((r) => r.employeeId === editReqId)
    if (!q) return
    const before = new Map(q.allowed.map((a) => [a.typeId, a.maxLimit]))
    const after = new Map(editAllowed.map((a) => [a.typeId, a.maxLimit]))
    const added = [...after.keys()].filter((k) => !before.has(k)).map(pName)
    const removed = [...before.keys()].filter((k) => !after.has(k)).map(pName)
    const maxChanged = [...after.keys()].filter((k) => before.has(k) && before.get(k) !== after.get(k))
    const parts = [
      added.length && `added ${added.join(", ")}`,
      removed.length && `removed ${removed.join(", ")}`,
      ...maxChanged.map((k) => `${pName(k)} max ${after.get(k) ?? "none"}${after.get(k) ? " " + privilegeById(k)?.limit?.unit : ""}`),
    ].filter(Boolean)
    setRequesters((rs) => rs.map((r) => (r.employeeId === editReqId ? { ...r, allowed: editAllowed } : r)))
    if (parts.length) logChange(`${employeeById(q.employeeId).name}: ${parts.join("; ")}`)
    flash(parts.length ? `${employeeById(q.employeeId).name}'s privileges updated` : "No changes")
    setEditReqId(null)
  }

  const tabs: { id: Tab; label: string; count?: number; show: boolean }[] = [
    { id: "requests", label: "Requests", count: visible.length, show: true },
    { id: "active", label: "Active Privileges", count: active.length, show: true },
    { id: "requesters", label: "Who Can Request", count: requesters.length, show: role !== "teamLeader" },
    { id: "types", label: "Privilege List", count: privilegeTypes.filter((t) => enabled[t.id]).length, show: true },
  ]
  const currentTab = tabs.find((t) => t.id === tab && t.show) ? tab : "requests"

  const filters: { id: Filter; label: string; show: boolean }[] = [
    { id: "all", label: "All", show: true },
    { id: "mine", label: "Waiting for me", show: isApprover },
    { id: "Pending", label: "Pending", show: true },
    { id: "Approved", label: "Approved", show: true },
    { id: "Sent Back", label: "Sent back", show: true },
    { id: "Rejected", label: "Rejected", show: true },
    { id: "Ended", label: "Expired / Revoked", show: true },
  ]

  const viewing = requests.find((r) => r.id === viewId) ?? null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          approvals={{
            items: visible.filter(waitingForMe),
            onOpen: (id) => setViewId(id),
            onViewAll: () => {
              setTab("requests")
              setFilter(isApprover ? "mine" : "Pending")
            },
          }}
        />

        {/* sub-header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-2.5">
          <div>
            <h1 className="text-base font-medium text-foreground">Special Privileges</h1>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Home</span>
              <ChevronRight className="size-3" />
              <span>Requests</span>
              <ChevronRight className="size-3" />
              <span className="text-foreground">Special Privileges</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 rounded-lg bg-muted/60 px-2.5 py-1 text-xs text-muted-foreground">
              Demo · viewing as
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as Role)
                  setFilter("all")
                }}
                className="rounded-md bg-card px-2 py-1 text-xs text-foreground focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} ({employeeById(r.person).name})
                  </option>
                ))}
              </select>
            </label>
            {canRequest && (
              <button
                onClick={() => {
                  setEditing(null)
                  setNewOpen(true)
                }}
                className={cn(btn.primary, "flex items-center gap-1.5")}
              >
                <Plus className="size-4" /> New Request
              </button>
            )}
          </div>
        </div>

        <main className="min-h-0 flex-1 space-y-4 overflow-auto p-4">
          {/* stats */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s) => (
              <button key={s.label} onClick={s.onClick} className="rounded-xl bg-card px-4 py-3 text-left hover:bg-card/70">
                <p className="text-xl text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </button>
            ))}
          </div>

          {/* how it works */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-card px-4 py-2.5 text-xs text-muted-foreground">
            <span className="text-foreground">How it works:</span>
            {["Team leader requests for an employee", "HR Admin checks (skipped if HR raised it)", "Management approves", "Privilege active, rules change for him", "Ends on the end date or when revoked"].map((s, i, a) => (
              <span key={s} className="flex items-center gap-2">
                {s}
                {i < a.length - 1 && <ArrowRight className="size-3" />}
              </span>
            ))}
          </div>

          <div className="rounded-xl bg-card">
            {/* tabs */}
            <div className="flex flex-wrap items-center gap-1 border-b border-border px-3">
              {tabs
                .filter((t) => t.show)
                .map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "-mb-px border-b-2 px-3 py-3 text-sm",
                      currentTab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {t.label}
                    {t.count !== undefined && <span className="ml-1.5 rounded bg-muted px-1.5 text-[11px] text-muted-foreground">{t.count}</span>}
                  </button>
                ))}
            </div>

            {/* ---------- Requests ---------- */}
            {currentTab === "requests" && (
              <>
                <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {filters
                      .filter((f) => f.show)
                      .map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setFilter(f.id)}
                          className={cn(
                            "rounded-md px-2.5 py-1 text-xs",
                            filter === f.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted",
                          )}
                        >
                          {f.label}
                        </button>
                      ))}
                  </div>
                  <div className="relative ml-auto w-64">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search employee or request no."
                      className={cn(fieldCls, "pl-9")}
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px]">
                    <thead className="bg-[#f0f3f8]">
                      <tr>
                        <th className={th}>Req. No.</th>
                        <th className={th}>Employee</th>
                        <th className={th}>Privileges</th>
                        <th className={th}>Valid</th>
                        <th className={th}>Requested By</th>
                        <th className={th}>Requested On</th>
                        <th className={th}>Status</th>
                        <th className={th}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => {
                        const emp = employeeById(r.employeeId)
                        const pending = r.steps.find((s) => s.state === "pending")
                        return (
                          <tr key={r.id} className={cn("border-b border-border last:border-0 hover:bg-muted/30", waitingForMe(r) && "bg-warning-muted/30")}>
                            <td className={cn(td, "text-primary")}>{r.id}</td>
                            <td className={td}>
                              <p className="text-foreground">{emp.name}</p>
                              <p className="text-xs text-muted-foreground">{emp.designation}</p>
                            </td>
                            <td className={td}>
                              <div className="flex max-w-[320px] flex-wrap gap-1">
                                {r.items.slice(0, 2).map((i) => (
                                  <Tag key={i.typeId} muted={i.decision === "rejected"}>
                                    {privilegeById(i.typeId)?.name}
                                  </Tag>
                                ))}
                                {r.items.length > 2 && <span className="text-xs text-muted-foreground">+{r.items.length - 2} more</span>}
                              </div>
                            </td>
                            <td className={cn(td, "whitespace-nowrap text-foreground")}>{validityText(r.validity)}</td>
                            <td className={cn(td, "whitespace-nowrap text-foreground")}>{employeeById(r.requestedBy).name}</td>
                            <td className={cn(td, "whitespace-nowrap text-foreground")}>{r.requestedOn}</td>
                            <td className={td}>
                              <StatusChip status={r.status} label={pending ? `Pending · ${pending.role}` : undefined} />
                            </td>
                            <td className={td}>
                              <button onClick={() => setViewId(r.id)} className="flex items-center gap-1 rounded-md bg-primary/5 px-2 py-1 text-xs text-primary hover:bg-primary/10">
                                <Eye className="size-3.5" /> {waitingForMe(r) ? "Review" : "View"}
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                      {rows.length === 0 && (
                        <tr>
                          <td colSpan={8} className="px-3 py-10 text-center text-sm text-muted-foreground">
                            No requests here.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ---------- Active privileges ---------- */}
            {currentTab === "active" && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px]">
                  <thead className="bg-[#f0f3f8]">
                    <tr>
                      <th className={th}>Employee</th>
                      <th className={th}>Active Privileges</th>
                      <th className={th}>Valid Till</th>
                      <th className={th}>Approved By</th>
                      <th className={th}>Requested By</th>
                      <th className={th}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.map((r) => {
                      const emp = employeeById(r.employeeId)
                      const approver = r.steps[r.steps.length - 1].by
                      return (
                        <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                          <td className={td}>
                            <div className="flex items-center gap-2.5">
                              <Avatar name={emp.name} />
                              <div>
                                <p className="text-foreground">{emp.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {emp.designation} · {emp.department}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className={td}>
                            <div className="flex max-w-[380px] flex-wrap gap-1">
                              {grantedItems(r).map((i) => (
                                <Tag key={i.typeId}>{privilegeById(i.typeId)?.name}</Tag>
                              ))}
                            </div>
                          </td>
                          <td className={cn(td, "whitespace-nowrap")}>
                            <span className="text-foreground">{r.validity.permanent ? "Permanent" : fmtDate(r.validity.to)}</span>
                            {endingSoon(r) && <span className="ml-2 rounded-md bg-warning-muted px-1.5 py-0.5 text-[11px] text-warning-foreground">ending soon</span>}
                          </td>
                          <td className={cn(td, "whitespace-nowrap text-foreground")}>{approver}</td>
                          <td className={cn(td, "whitespace-nowrap text-foreground")}>{employeeById(r.requestedBy).name}</td>
                          <td className={td}>
                            <div className="flex gap-1.5">
                              <button onClick={() => setViewId(r.id)} className="flex items-center gap-1 rounded-md bg-primary/5 px-2 py-1 text-xs text-primary hover:bg-primary/10">
                                <Eye className="size-3.5" /> View
                              </button>
                              {isApprover && (
                                <button onClick={() => setRevoking(r)} className="flex items-center gap-1 rounded-md bg-danger-muted px-2 py-1 text-xs text-danger hover:bg-danger/15">
                                  <Ban className="size-3.5" /> Revoke
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                    {active.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-3 py-10 text-center text-sm text-muted-foreground">
                          No active privileges.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* ---------- Who can request ---------- */}
            {currentTab === "requesters" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                  <p className="text-xs text-muted-foreground">Only these employees see the “New Request” button. Scope decides whom they can request for.</p>
                  {role === "hrAdmin" && (
                    <button onClick={() => setAddOpen(true)} className={cn(btn.soft, "flex items-center gap-1.5")}>
                      <UserPlus className="size-4" /> Add employee
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px]">
                    <thead className="bg-[#f0f3f8]">
                      <tr>
                        <th className={th}>Employee</th>
                        <th className={th}>Department</th>
                        <th className={th}>Can Request For</th>
                        <th className={th}>Allowed Privileges</th>
                        <th className={th}>Added By</th>
                        <th className={th}>Added On</th>
                        {role === "hrAdmin" && <th className={th}>Action</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {requesters.map((q) => {
                        const emp = employeeById(q.employeeId)
                        return (
                          <tr key={q.employeeId} className="border-b border-border last:border-0 hover:bg-muted/30">
                            <td className={td}>
                              <div className="flex items-center gap-2.5">
                                <Avatar name={emp.name} />
                                <div>
                                  <p className="text-foreground">{emp.name}</p>
                                  <p className="text-xs text-muted-foreground">{emp.designation}</p>
                                </div>
                              </div>
                            </td>
                            <td className={cn(td, "text-foreground")}>{emp.department}</td>
                            <td className={td}>
                              {role === "hrAdmin" ? (
                                <select
                                  value={q.scope}
                                  onChange={(e) => {
                                    const scope = e.target.value as RequestScope
                                    setRequesters((rs) => rs.map((x) => (x.employeeId === q.employeeId ? { ...x, scope } : x)))
                                    logChange(`${emp.name}: can request for changed to ${scope}`)
                                  }}
                                  className={cn(fieldCls, "h-8 w-40")}
                                >
                                  {scopes.map((s) => (
                                    <option key={s}>{s}</option>
                                  ))}
                                </select>
                              ) : (
                                <span className="text-foreground">{q.scope}</span>
                              )}
                            </td>
                            <td className={td}>
                              <div className="flex items-center gap-2">
                                <span className="whitespace-nowrap text-foreground">
                                  {q.allowed.filter((a) => enabled[a.typeId]).length} of {privilegeTypes.length}
                                </span>
                                <div className="hidden max-w-[260px] flex-wrap gap-1 xl:flex">
                                  {q.allowed.slice(0, 2).map((a) => (
                                    <Tag key={a.typeId} muted={!enabled[a.typeId]}>
                                      {pName(a.typeId)}
                                      {a.maxLimit !== undefined && ` · max ${a.maxLimit}`}
                                    </Tag>
                                  ))}
                                  {q.allowed.length > 2 && <span className="text-xs text-muted-foreground">+{q.allowed.length - 2}</span>}
                                </div>
                                <button
                                  onClick={() => {
                                    setEditReqId(q.employeeId)
                                    setEditAllowed(q.allowed)
                                  }}
                                  className="ml-auto flex items-center gap-1 whitespace-nowrap rounded-md bg-primary/5 px-2 py-1 text-xs text-primary hover:bg-primary/10"
                                >
                                  <SlidersHorizontal className="size-3.5" /> {role === "hrAdmin" ? "Edit" : "View"}
                                </button>
                              </div>
                            </td>
                            <td className={cn(td, "text-foreground")}>{q.addedBy}</td>
                            <td className={cn(td, "text-foreground")}>{q.addedOn}</td>
                            {role === "hrAdmin" && (
                              <td className={td}>
                                {q.employeeId !== meId && (
                                  <button
                                    onClick={() => {
                                      setRequesters((rs) => rs.filter((x) => x.employeeId !== q.employeeId))
                                      logChange(`Removed ${emp.name} from the list`)
                                      flash(`${emp.name} removed from the list`)
                                    }}
                                    className="flex items-center gap-1 rounded-md bg-danger-muted px-2 py-1 text-xs text-danger hover:bg-danger/15"
                                  >
                                    <Trash2 className="size-3.5" /> Remove
                                  </button>
                                )}
                              </td>
                            )}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-border px-4 py-3">
                  <p className="mb-2 text-[11px] uppercase tracking-wide text-muted-foreground">Recent changes</p>
                  <ul className="space-y-1.5">
                    {log.slice(0, 6).map((h, i) => (
                      <li key={i} className="text-xs">
                        <span className="text-foreground">{h.text}</span>
                        <span className="text-muted-foreground">
                          {" "}
                          · {h.by} · {h.on}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {/* ---------- Privilege list ---------- */}
            {currentTab === "types" && (
              <div className="space-y-5 p-4">
                <div className="flex flex-wrap items-start gap-3">
                <p className="max-w-3xl flex-1 text-xs text-muted-foreground">
                  All privileges that can be asked for.{" "}
                  The switch is <span className="text-foreground">company-wide</span>: off = nobody can request it, whatever their own list says.{" "}
                  {role === "management"
                    ? "Only Management can switch these. To change it for one team leader only, HR Admin uses Who Can Request → Edit."
                    : role === "hrAdmin"
                      ? "Only Management can switch these on or off. To change it for one team leader only, use Who Can Request → Edit."
                      : "Only Management can switch these on or off."}
                </p>
                {role === "management" && (
                  <button onClick={() => setAddPrivOpen(true)} className={cn(btn.primary, "ml-auto flex items-center gap-1.5")}>
                    <Plus className="size-4" /> Add privilege
                  </button>
                )}
                </div>
                {categories.map((cat) => (
                  <div key={cat}>
                    <p className="mb-2 text-[11px] uppercase tracking-wide text-muted-foreground">{cat}</p>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {privilegeTypes
                        .filter((t) => t.category === cat)
                        .map((t) => {
                          const holders = new Set(requests.filter((r) => isActive(r) && grantedItems(r).some((i) => i.typeId === t.id)).map((r) => r.employeeId)).size
                          const on = enabled[t.id]
                          return (
                            <div key={t.id} className={cn("rounded-lg border border-border p-3.5", !on && "opacity-60")}>
                              <div className="flex items-start justify-between gap-3">
                                <p className="text-sm text-foreground">
                                  {t.name}
                                  {addedTypes[t.id] && (
                                    <span className="ml-1.5 rounded bg-primary px-1 py-px align-middle text-[9px] tracking-wide text-primary-foreground">NEW</span>
                                  )}
                                </p>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={on}
                                  disabled={role !== "management"}
                                  title={role !== "management" ? "Only Management can change this" : undefined}
                                  onClick={() => {
                                    setEnabled((e) => ({ ...e, [t.id]: !on }))
                                    logChange(`${t.name}: switched ${on ? "off" : "on"} company-wide`)
                                    flash(`${t.name} switched ${on ? "off" : "on"} for everyone`)
                                  }}
                                  className={cn(
                                    "relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed",
                                    on ? "bg-primary" : "bg-input",
                                  )}
                                >
                                  <span className={cn("absolute top-0.5 size-4 rounded-full bg-white transition-all", on ? "left-[18px]" : "left-0.5")} />
                                </button>
                              </div>
                              <p className="mt-1 text-xs text-muted-foreground">{t.description}</p>
                              <p className="mt-2 text-[11px] text-muted-foreground">
                                <span className="text-foreground/80">System change:</span> {t.effect}
                              </p>
                              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                                {t.limit && (
                                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">
                                    limit: {t.limit.label.toLowerCase()} {t.limit.default} {t.limit.unit}
                                  </span>
                                )}
                                {t.defaultDays && (
                                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">days: {t.defaultDays.join(", ")}</span>
                                )}
                                {t.weeks && (
                                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">picks weeks of the month</span>
                                )}
                                <span className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">
                                  {holders} {holders === 1 ? "employee has" : "employees have"} it
                                </span>
                                <span className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">
                                  {requesters.filter((q) => q.allowed.some((a) => a.typeId === t.id)).length} can request it
                                </span>
                              </div>
                              {addedTypes[t.id] && <p className="mt-2 text-[11px] text-muted-foreground">Added by {addedTypes[t.id]}</p>}
                            </div>
                          )
                        })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* modals */}
      <NewRequestModal
        open={newOpen}
        onClose={() => {
          setNewOpen(false)
          setEditing(null)
        }}
        meId={meId}
        requesters={requesters}
        requests={requests}
        enabled={enabled}
        editing={editing}
        onSubmit={submitNew}
      />

      <RequestDetailModal
        request={viewing}
        role={role}
        meId={meId}
        onClose={() => setViewId(null)}
        onDecide={decide}
        onResubmit={(r) => {
          setViewId(null)
          setEditing(r)
          setNewOpen(true)
        }}
      />

      <Modal
        open={!!revoking}
        onClose={() => setRevoking(null)}
        width="max-w-md"
        title={`Revoke ${revoking?.id ?? ""}`}
        subtitle={revoking ? `${employeeById(revoking.employeeId).name} goes back to the normal attendance rules right away.` : undefined}
        footer={
          <>
            <button onClick={() => setRevoking(null)} className={btn.ghost}>
              Cancel
            </button>
            <button onClick={revoke} disabled={revokeRemark.trim().length < 3} className={cn(btn.danger, "disabled:opacity-50")}>
              Revoke
            </button>
          </>
        }
      >
        <Label required>Reason</Label>
        <textarea
          value={revokeRemark}
          onChange={(e) => setRevokeRemark(e.target.value)}
          rows={3}
          placeholder="Why is this being taken back?"
          className={cn(fieldCls, "h-auto py-2")}
        />
        <p className="mt-2 text-[11px] text-muted-foreground">The employee and the requester are told.</p>
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        width="max-w-2xl"
        title="Add employee who can request"
        footer={
          <>
            <button onClick={() => setAddOpen(false)} className={btn.ghost}>
              Cancel
            </button>
            <button onClick={addRequester} disabled={!addEmp || addAllowed.length === 0} className={btn.primary}>
              Add
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <Label required>Employee</Label>
            <select value={addEmp} onChange={(e) => setAddEmp(e.target.value)} className={fieldCls}>
              <option value="">Select employee</option>
              {employees
                .filter((e) => !requesters.some((r) => r.employeeId === e.id))
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} · {e.designation}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <Label required>Can request for</Label>
            <select value={addScope} onChange={(e) => setAddScope(e.target.value as RequestScope)} className={fieldCls}>
              {scopes.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-muted-foreground">Own team = people who report to him · Own department · Anyone in the company</p>
          </div>
          <div>
            <Label required>Privileges he can request</Label>
            <AllowedPicker value={addAllowed} onChange={setAddAllowed} enabled={enabled} />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!editReqId}
        onClose={() => setEditReqId(null)}
        width="max-w-2xl"
        title={editReqId ? `Privileges ${employeeById(editReqId).name} can request` : ""}
        subtitle={
          editReqId
            ? `${employeeById(editReqId).designation} · can request for: ${requesters.find((r) => r.employeeId === editReqId)?.scope}`
            : undefined
        }
        footer={
          role === "hrAdmin" ? (
            <>
              <button onClick={() => setEditReqId(null)} className={btn.ghost}>
                Cancel
              </button>
              <button onClick={saveAllowed} disabled={editAllowed.length === 0} className={btn.primary}>
                Save
              </button>
            </>
          ) : (
            <button onClick={() => setEditReqId(null)} className={btn.ghost}>
              Close
            </button>
          )
        }
      >
        <AllowedPicker value={editAllowed} onChange={setEditAllowed} enabled={enabled} readOnly={role !== "hrAdmin"} />
      </Modal>

      <AddPrivilegeModal open={addPrivOpen} onClose={() => setAddPrivOpen(false)} onAdd={addPrivilege} />

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-foreground px-4 py-2 text-sm text-background shadow-lg">{toast}</div>
      )}
    </div>
  )
}
