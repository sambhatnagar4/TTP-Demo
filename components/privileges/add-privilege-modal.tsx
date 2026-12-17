"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { privilegeTypes, type PrivilegeCategory, type PrivilegeType } from "@/lib/privileges-data"
import { Label, Modal, btn, fieldCls } from "./ui"

const categories: PrivilegeCategory[] = ["Timing", "Punch & Location", "Leave & Work"]
const units = ["min", "min / day", "hrs", "hrs / week", "days / month", "times / month"]

/** Management adds a new privilege type to the company list. */
export function AddPrivilegeModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean
  onClose: () => void
  onAdd: (t: PrivilegeType) => void
}) {
  const [name, setName] = useState("")
  const [category, setCategory] = useState<PrivilegeCategory>("Timing")
  const [description, setDescription] = useState("")
  const [effect, setEffect] = useState("")
  const [hasLimit, setHasLimit] = useState(false)
  const [limitLabel, setLimitLabel] = useState("Up to")
  const [unit, setUnit] = useState(units[0])
  const [def, setDef] = useState("30")
  const [cap, setCap] = useState(true)
  const [on, setOn] = useState(true)
  const [tried, setTried] = useState(false)

  useEffect(() => {
    if (!open) return
    setName("")
    setCategory("Timing")
    setDescription("")
    setEffect("")
    setHasLimit(false)
    setLimitLabel("Up to")
    setUnit(units[0])
    setDef("30")
    setCap(true)
    setOn(true)
    setTried(false)
  }, [open])

  const duplicate = privilegeTypes.some((t) => t.name.trim().toLowerCase() === name.trim().toLowerCase())
  const errors = {
    name: name.trim().length < 3 || duplicate,
    description: description.trim().length < 5,
    effect: effect.trim().length < 5,
    limit: hasLimit && (!limitLabel.trim() || !(Number(def) > 0)),
  }
  const hasError = Object.values(errors).some(Boolean)

  const save = () => {
    setTried(true)
    if (hasError) return
    const id = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") + "_" + Date.now().toString(36)
    onAdd({
      id,
      name: name.trim(),
      category,
      description: description.trim(),
      effect: effect.trim(),
      limit: hasLimit ? { label: limitLabel.trim(), unit, default: Number(def), cap } : undefined,
      enabled: on,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      width="max-w-xl"
      title="Add privilege"
      subtitle="Adds a new privilege to the company list. Only Management can do this."
      footer={
        <>
          {tried && hasError && <p className="mr-auto text-xs text-danger">Please fill the marked fields.</p>}
          <button onClick={onClose} className={btn.ghost}>
            Cancel
          </button>
          <button onClick={save} className={btn.primary}>
            Add privilege
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_180px]">
          <div>
            <Label required>Privilege name</Label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Saturday off"
              className={cn(fieldCls, tried && errors.name && "border-danger")}
            />
            {tried && duplicate && <p className="mt-1 text-[11px] text-danger">A privilege with this name already exists.</p>}
          </div>
          <div>
            <Label required>Group</Label>
            <select value={category} onChange={(e) => setCategory(e.target.value as PrivilegeCategory)} className={fieldCls}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <Label required>What it allows</Label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Does not need to come on alternate Saturdays."
            className={cn(fieldCls, tried && errors.description && "border-danger")}
          />
        </div>

        <div>
          <Label required>System change (for the developers)</Label>
          <textarea
            value={effect}
            onChange={(e) => setEffect(e.target.value)}
            rows={2}
            placeholder="e.g. Alternate Saturdays are marked as weekly off, no absent mark."
            className={cn(fieldCls, "h-auto py-2", tried && errors.effect && "border-danger")}
          />
        </div>

        <div className="rounded-lg border border-border p-3">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={hasLimit} onChange={(e) => setHasLimit(e.target.checked)} className="size-4 accent-primary" />
            Has a limit (a number the requester sets)
          </label>
          {hasLimit && (
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <Label required>Label</Label>
                  <input
                    value={limitLabel}
                    onChange={(e) => setLimitLabel(e.target.value)}
                    placeholder="e.g. Up to"
                    className={cn(fieldCls, tried && errors.limit && !limitLabel.trim() && "border-danger")}
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} className={fieldCls}>
                    {units.map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label required>Default</Label>
                  <input
                    inputMode="numeric"
                    value={def}
                    onChange={(e) => setDef(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                    className={cn(fieldCls, tried && errors.limit && !(Number(def) > 0) && "border-danger")}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={cap} onChange={(e) => setCap(e.target.checked)} className="size-4 accent-primary" />
                HR Admin can set a max for each team leader
              </label>
              <p className="text-[11px] text-muted-foreground">
                Reads as: “{limitLabel.trim() || "Up to"} {def || 0} {unit}”
              </p>
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="size-4 accent-primary" />
          Switch on company-wide now
        </label>

        <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          After adding, nobody can request it yet: HR Admin picks which team leaders can (Who Can Request → Edit).
        </p>
      </div>
    </Modal>
  )
}
