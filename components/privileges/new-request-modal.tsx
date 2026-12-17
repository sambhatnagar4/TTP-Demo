"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, Info, Route } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  employees,
  employeeById,
  grantedItems,
  isActive,
  privilegeById,
  privilegeTypes,
  validityText,
  weekDays,
  weekNames,
  type PrivilegeCategory,
  type PrivilegeRequest,
  type RequestItem,
  type Requester,
} from "@/lib/privileges-data"
import { Label, Modal, Tag, btn, fieldCls } from "./ui"

const categories: PrivilegeCategory[] = ["Timing", "Punch & Location", "Leave & Work"]

export type NewRequestDraft = Pick<PrivilegeRequest, "employeeId" | "items" | "validity" | "reason">

export function NewRequestModal({
  open,
  onClose,
  meId,
  requesters,
  requests,
  enabled,
  editing,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  meId: string
  requesters: Requester[]
  requests: PrivilegeRequest[]
  /** privilege types HR Admin has switched on */
  enabled: Record<string, boolean>
  /** a sent-back request being changed and sent again */
  editing?: PrivilegeRequest | null
  onSubmit: (draft: NewRequestDraft) => void
}) {
  const me = requesters.find((r) => r.employeeId === meId)
  const myself = employeeById(meId)
  /** what HR allows this requester, minus anything switched off company-wide */
  const allowedFor = (id: string) => (enabled[id] ? me?.allowed.find((a) => a.typeId === id) : undefined)
  const offCount = me ? me.allowed.filter((a) => !enabled[a.typeId]).length : 0

  const allowed = useMemo(() => {
    if (!me) return []
    return employees.filter((e) => {
      if (e.id === meId) return false
      if (me.scope === "Own team") return e.reportsTo === meId
      if (me.scope === "Own department") return e.department === myself.department
      return true
    })
  }, [me, meId, myself.department])

  const [employeeId, setEmployeeId] = useState("")
  const [items, setItems] = useState<RequestItem[]>([])
  const [permanent, setPermanent] = useState(true)
  const [from, setFrom] = useState("2026-12-18")
  const [to, setTo] = useState("2027-03-31")
  const [reason, setReason] = useState("")
  const [tried, setTried] = useState(false)

  // load the request being edited, or start clean
  useEffect(() => {
    if (!open) return
    setTried(false)
    if (editing) {
      setEmployeeId(editing.employeeId)
      setItems(editing.items.filter((i) => allowedFor(i.typeId)).map((i) => ({ ...i, decision: undefined })))
      setPermanent(editing.validity.permanent)
      if (!editing.validity.permanent) {
        setFrom(editing.validity.from)
        setTo(editing.validity.to)
      }
      setReason(editing.reason)
    } else {
      setEmployeeId("")
      setItems([])
      setPermanent(true)
      setFrom("2026-12-18")
      setTo("2027-03-31")
      setReason("")
    }
  }, [open, editing])

  const toggle = (typeId: string) => {
    const t = privilegeById(typeId)!
    setItems((cur) =>
      cur.some((i) => i.typeId === typeId)
        ? cur.filter((i) => i.typeId !== typeId)
        : [
            ...cur,
            {
              typeId,
              limit: t.limit ? Math.min(t.limit.default, allowedFor(typeId)?.maxLimit ?? Infinity) : undefined,
              days: t.defaultDays ? [...t.defaultDays] : [...weekDays],
              weeks: t.weeks ? [...t.weeks.default] : undefined,
            },
          ],
    )
  }
  const patch = (typeId: string, p: Partial<RequestItem>) =>
    setItems((cur) => cur.map((i) => (i.typeId === typeId ? { ...i, ...p } : i)))

  const activeForEmployee = requests.filter((r) => r.employeeId === employeeId && isActive(r))

  const errors = {
    employee: !employeeId,
    items: items.length === 0 || items.some((i) => i.days.length === 0 || (i.weeks !== undefined && i.weeks.length === 0)),
    caps: items.some((i) => {
      const max = allowedFor(i.typeId)?.maxLimit
      return max !== undefined && (i.limit ?? 0) > max
    }),
    dates: !permanent && (!from || !to || to < from),
    reason: reason.trim().length < 10,
  }
  const hasError = Object.values(errors).some(Boolean)

  const submit = () => {
    setTried(true)
    if (hasError) return
    onSubmit({
      employeeId,
      items,
      validity: permanent ? { permanent: true } : { permanent: false, from, to },
      reason: reason.trim(),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      width="max-w-3xl"
      title={editing ? `Change and send again · ${editing.id}` : "New Special Privilege Request"}
      subtitle={`Requested by ${myself.name} (${myself.designation}) · can request for: ${me?.scope ?? "nobody"}`}
      footer={
        me ? (
          <>
            {tried && hasError && <p className="mr-auto text-xs text-danger">Please fill the marked fields.</p>}
            <button onClick={onClose} className={btn.ghost}>
              Cancel
            </button>
            <button onClick={submit} className={btn.primary}>
              {editing ? "Send again" : "Submit request"}
            </button>
          </>
        ) : undefined
      }
    >
      {!me ? (
        <p className="rounded-lg bg-warning-muted px-3 py-2 text-sm text-warning-foreground">
          You are not on the “Who can request” list. Ask HR Admin to add you.
        </p>
      ) : (
        <div className="space-y-5">
          {/* 1. employee */}
          <section>
            <p className="mb-2 text-sm text-foreground">1. Employee</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label required>Employee</Label>
                <select
                  value={employeeId}
                  disabled={!!editing}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className={cn(fieldCls, tried && errors.employee && "border-danger")}
                >
                  <option value="">Select employee</option>
                  {allowed.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.id})
                    </option>
                  ))}
                </select>
              </div>
              {employeeId && (
                <div className="text-xs text-muted-foreground sm:pt-6">
                  {employeeById(employeeId).designation} · {employeeById(employeeId).department}
                </div>
              )}
            </div>
            {activeForEmployee.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                <Info className="size-3.5" /> Already has:
                {activeForEmployee.flatMap((r) =>
                  grantedItems(r).map((i) => (
                    <Tag key={r.id + i.typeId}>
                      {privilegeById(i.typeId)?.name} · till {validityText(r.validity).split("– ")[1] ?? "permanent"}
                    </Tag>
                  )),
                )}
              </div>
            )}
          </section>

          {/* 2. privileges */}
          <section>
            <p className="mb-2 text-sm text-foreground">
              2. Privileges <span className="text-xs text-muted-foreground">(pick one or more)</span>
            </p>
            {tried && errors.items && (
              <p className="mb-2 text-xs text-danger">Pick at least one privilege, each with at least one day (and week, where asked).</p>
            )}
            {tried && errors.caps && <p className="mb-2 text-xs text-danger">A limit is above the max HR allows you.</p>}
            <div className="space-y-4">
              {categories
                .filter((cat) => privilegeTypes.some((t) => t.category === cat && allowedFor(t.id)))
                .map((cat) => (
                <div key={cat}>
                  <p className="mb-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">{cat}</p>
                  <div className="divide-y divide-border rounded-lg border border-border">
                    {privilegeTypes
                      .filter((t) => t.category === cat && allowedFor(t.id))
                      .map((t) => {
                        const item = items.find((i) => i.typeId === t.id)
                        return (
                          <div key={t.id} className={cn("px-3 py-2.5", item && "bg-primary/[0.03]")}>
                            <button type="button" onClick={() => toggle(t.id)} className="flex w-full items-start gap-2.5 text-left">
                              <span
                                className={cn(
                                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border",
                                  item ? "border-primary bg-primary text-white" : "border-input",
                                )}
                              >
                                {item && <Check className="size-3" />}
                              </span>
                              <span>
                                <span className="block text-sm text-foreground">{t.name}</span>
                                <span className="block text-xs text-muted-foreground">{t.description}</span>
                              </span>
                            </button>

                            {item && (
                              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 pl-6.5">
                                {t.limit && (
                                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                                    {t.limit.label}
                                    <input
                                      inputMode="numeric"
                                      value={item.limit ?? ""}
                                      onChange={(e) =>
                                        patch(t.id, { limit: Number(e.target.value.replace(/[^0-9]/g, "").slice(0, 3)) || 0 })
                                      }
                                      className={cn(fieldCls, "h-8 w-16 px-2 text-center")}
                                    />
                                    {t.limit.unit}
                                    {allowedFor(t.id)?.maxLimit !== undefined && (
                                      <span
                                        className={cn(
                                          (item.limit ?? 0) > allowedFor(t.id)!.maxLimit! ? "text-danger" : "text-muted-foreground/80",
                                        )}
                                      >
                                        (your max {allowedFor(t.id)!.maxLimit})
                                      </span>
                                    )}
                                  </label>
                                )}
                                <div className="flex items-center gap-1">
                                  <span className="mr-1 text-xs text-muted-foreground">Days</span>
                                  {weekDays.map((d) => {
                                    const on = item.days.includes(d)
                                    return (
                                      <button
                                        key={d}
                                        type="button"
                                        onClick={() =>
                                          patch(t.id, { days: on ? item.days.filter((x) => x !== d) : [...item.days, d] })
                                        }
                                        className={cn(
                                          "h-7 w-9 rounded-md text-xs transition-colors",
                                          on ? "bg-primary/10 text-primary" : "bg-muted/60 text-muted-foreground",
                                        )}
                                      >
                                        {d}
                                      </button>
                                    )
                                  })}
                                </div>
                                {item.weeks && (
                                  <div className="flex items-center gap-1">
                                    <span className="mr-1 text-xs text-muted-foreground">Weeks of the month</span>
                                    {weekNames.map((w, n) => {
                                      const wk = n + 1
                                      const on = item.weeks!.includes(wk)
                                      return (
                                        <button
                                          key={w}
                                          type="button"
                                          onClick={() =>
                                            patch(t.id, { weeks: on ? item.weeks!.filter((x) => x !== wk) : [...item.weeks!, wk] })
                                          }
                                          className={cn(
                                            "h-7 w-9 rounded-md text-xs transition-colors",
                                            on ? "bg-primary/10 text-primary" : "bg-muted/60 text-muted-foreground",
                                          )}
                                        >
                                          {w}
                                        </button>
                                      )
                                    })}
                                  </div>
                                )}
                                <p className="w-full text-[11px] text-muted-foreground">System change: {t.effect}</p>
                              </div>
                            )}
                          </div>
                        )
                      })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <p className="-mt-2 text-[11px] text-muted-foreground">
            You can request {me.allowed.length - offCount} of {privilegeTypes.length} privileges
            {offCount > 0 && ` (${offCount} more switched off company-wide)`}. Need another one? Ask HR Admin.
          </p>

          {/* 3. validity */}
          <section>
            <p className="mb-2 text-sm text-foreground">3. How long</p>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex gap-2">
                {[true, false].map((p) => (
                  <button
                    key={String(p)}
                    type="button"
                    onClick={() => setPermanent(p)}
                    className={cn(
                      "h-9 rounded-lg border px-3 text-sm",
                      permanent === p ? "border-primary bg-primary/5 text-primary" : "border-input text-muted-foreground",
                    )}
                  >
                    {p ? "Permanent" : "Date range"}
                  </button>
                ))}
              </div>
              {!permanent && (
                <>
                  <div>
                    <Label required>From</Label>
                    <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={cn(fieldCls, "w-40")} />
                  </div>
                  <div>
                    <Label required>To</Label>
                    <input
                      type="date"
                      value={to}
                      onChange={(e) => setTo(e.target.value)}
                      className={cn(fieldCls, "w-40", tried && errors.dates && "border-danger")}
                    />
                  </div>
                </>
              )}
            </div>
            {!permanent && <p className="mt-1.5 text-[11px] text-muted-foreground">Ends by itself on the end date (status becomes Expired).</p>}
          </section>

          {/* 4. reason */}
          <section>
            <p className="mb-2 text-sm text-foreground">4. Reason</p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Why does this employee need these privileges?"
              className={cn(fieldCls, "h-auto py-2", tried && errors.reason && "border-danger")}
            />
          </section>

          <p className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            <Route className="size-3.5 shrink-0" />
            Approval route: <span className="text-foreground">You</span> →{" "}
            {myself.designation !== "HR Admin" && (
              <>
                <span className="text-foreground">HR Admin</span> →{" "}
              </>
            )}
            <span className="text-foreground">Management</span> → active.
            {myself.designation === "HR Admin" && " (HR step skipped: you can’t approve your own request.)"} You and the employee are told at
            each step.
          </p>
        </div>
      )}
    </Modal>
  )
}
