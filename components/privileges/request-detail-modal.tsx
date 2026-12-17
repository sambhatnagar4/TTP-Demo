"use client"

import { useEffect, useState } from "react"
import { Check, CircleDot, Clock, CornerUpLeft, Minus, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  scheduleText,
  employeeById,
  limitText,
  privilegeById,
  validityText,
  type PrivilegeRequest,
  type Role,
} from "@/lib/privileges-data"
import { Avatar, Label, Modal, StatusChip, btn, fieldCls, stepLabel, stepTone } from "./ui"

export type Decision = "approve" | "reject" | "send_back"

const stepRole: Record<"HR Admin" | "Management", Role> = { "HR Admin": "hrAdmin", Management: "management" }

export function RequestDetailModal({
  request,
  role,
  meId,
  onClose,
  onDecide,
  onResubmit,
}: {
  request: PrivilegeRequest | null
  role: Role
  meId: string
  onClose: () => void
  onDecide: (id: string, decision: Decision, remark: string, keep: string[]) => void
  onResubmit: (r: PrivilegeRequest) => void
}) {
  const [keep, setKeep] = useState<string[]>([])
  const [remark, setRemark] = useState("")
  const [tried, setTried] = useState<Decision | null>(null)

  useEffect(() => {
    if (!request) return
    setKeep(request.items.filter((i) => i.decision !== "rejected").map((i) => i.typeId))
    setRemark("")
    setTried(null)
  }, [request])

  if (!request) return null
  const r = request
  const emp = employeeById(r.employeeId)
  const by = employeeById(r.requestedBy)
  const current = r.status === "Pending" ? r.steps.find((s) => s.state === "pending") : undefined
  // nobody approves a request they raised themselves
  const canAct = !!current && stepRole[current.role] === role && r.requestedBy !== meId
  const canResubmit = r.status === "Sent Back" && r.requestedBy === meId

  const act = (d: Decision) => {
    if (d !== "approve" && remark.trim().length < 3) return setTried(d)
    if (d === "approve" && keep.length === 0) return setTried(d)
    onDecide(r.id, d, remark.trim(), keep)
  }

  return (
    <Modal
      open
      onClose={onClose}
      width="max-w-3xl"
      title={
        <span className="flex items-center gap-2">
          {r.id} <StatusChip status={r.status} label={current ? `Pending · ${current.role}` : undefined} />
        </span>
      }
      subtitle={`Requested by ${by.name} (${by.designation}) on ${r.requestedOn}`}
      footer={
        canAct ? (
          <>
            {tried && (
              <p className="mr-auto text-xs text-danger">
                {tried === "approve" ? "Keep at least one privilege ticked, or reject." : "Write a remark first."}
              </p>
            )}
            <button onClick={() => act("send_back")} className={cn(btn.violet, "flex items-center gap-1.5")}>
              <CornerUpLeft className="size-4" /> Send back
            </button>
            <button onClick={() => act("reject")} className={btn.danger}>
              Reject
            </button>
            <button onClick={() => act("approve")} className={btn.primary}>
              {current!.role === "HR Admin" ? "Approve & send to Management" : "Final approve"}
              {keep.length < r.items.filter((i) => i.decision !== "rejected").length && ` (${keep.length})`}
            </button>
          </>
        ) : canResubmit ? (
          <button onClick={() => onResubmit(r)} className={btn.primary}>
            Change and send again
          </button>
        ) : (
          <button onClick={onClose} className={btn.ghost}>
            Close
          </button>
        )
      }
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_230px]">
        <div className="space-y-5">
          {/* employee */}
          <div className="flex items-center gap-3">
            <Avatar name={emp.name} className="size-10" />
            <div>
              <p className="text-sm text-foreground">
                {emp.name} <span className="text-xs text-muted-foreground">({emp.id})</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {emp.designation} · {emp.department}
              </p>
            </div>
          </div>

          {/* privileges */}
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-wide text-muted-foreground">
              Privileges asked {canAct && <span className="normal-case tracking-normal">· untick any you do not approve</span>}
            </p>
            <div className="divide-y divide-border rounded-lg border border-border">
              {r.items.map((i) => {
                const t = privilegeById(i.typeId)!
                const rejected = i.decision === "rejected"
                const kept = keep.includes(i.typeId)
                return (
                  <div key={i.typeId} className={cn("flex items-start gap-2.5 px-3 py-2.5", rejected && "opacity-60")}>
                    {canAct && !rejected ? (
                      <button
                        type="button"
                        aria-pressed={kept}
                        onClick={() => setKeep((k) => (kept ? k.filter((x) => x !== i.typeId) : [...k, i.typeId]))}
                        className={cn(
                          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border",
                          kept ? "border-primary bg-primary text-white" : "border-input",
                        )}
                      >
                        {kept && <Check className="size-3" />}
                      </button>
                    ) : (
                      <span className={cn("mt-0.5 shrink-0", rejected ? "text-danger" : "text-success")}>
                        {rejected ? <X className="size-4" /> : <Check className="size-4" />}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className={cn("text-sm text-foreground", rejected && "line-through")}>{t.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {[limitText(i), scheduleText(i)].filter(Boolean).join(" · ")}
                        {rejected && " · not approved"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">System change: {t.effect}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Valid</p>
              <p className="mt-0.5 text-sm text-foreground">{validityText(r.validity)}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Requested by</p>
              <p className="mt-0.5 text-sm text-foreground">{by.name}</p>
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Reason</p>
            <p className="mt-0.5 text-sm leading-relaxed text-foreground">{r.reason}</p>
          </div>

          {canAct && (
            <div>
              <Label>Remark {current!.role === "HR Admin" ? "(HR Admin)" : "(Management)"}</Label>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                rows={2}
                placeholder="Needed when you reject or send back"
                className={cn(fieldCls, "h-auto py-2", tried && tried !== "approve" && "border-danger")}
              />
            </div>
          )}
        </div>

        {/* approval chain + history */}
        <aside className="space-y-5 md:border-l md:border-border md:pl-5">
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-wide text-muted-foreground">Approval</p>
            <ol className="space-y-3">
              <li className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-success" />
                <div>
                  <p className="text-sm text-foreground">Requested</p>
                  <p className="text-xs text-muted-foreground">
                    {by.name} · {r.requestedOn}
                  </p>
                </div>
              </li>
              {r.steps.map((s) => (
                <li key={s.role} className="flex gap-2.5">
                  <span className={cn("mt-0.5 shrink-0", stepTone[s.state])}>
                    {s.state === "approved" ? (
                      <Check className="size-4" />
                    ) : s.state === "rejected" ? (
                      <X className="size-4" />
                    ) : s.state === "sent_back" ? (
                      <CornerUpLeft className="size-4" />
                    ) : s.state === "skipped" ? (
                      <Minus className="size-4" />
                    ) : s.state === "pending" ? (
                      <CircleDot className="size-4" />
                    ) : (
                      <Clock className="size-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm text-foreground">
                      {s.role} <span className={cn("text-xs", stepTone[s.state])}>· {stepLabel[s.state]}</span>
                    </p>
                    {s.by && (
                      <p className="text-xs text-muted-foreground">
                        {s.by} · {s.on}
                      </p>
                    )}
                    {s.remark && <p className="mt-0.5 text-xs text-foreground/80">“{s.remark}”</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <p className="mb-2 text-[11px] uppercase tracking-wide text-muted-foreground">History</p>
            <ul className="space-y-2">
              {[...r.history].reverse().map((h, idx) => (
                <li key={idx} className="text-xs">
                  <p className="text-foreground">{h.text}</p>
                  <p className="text-muted-foreground">
                    {h.by} · {h.on}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </Modal>
  )
}
