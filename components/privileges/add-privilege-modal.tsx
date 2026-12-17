"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { privilegeTypes, weekDays, weekNames, type PrivilegeCategory, type PrivilegeType } from "@/lib/privileges-data"
import { Label, Modal, btn, fieldCls } from "./ui"

const categories: PrivilegeCategory[] = ["Timing", "Punch & Location", "Leave & Work"]
const unitIdeas = ["min", "min / day", "hrs", "hrs / week", "days / month", "times / month", "Saturdays / month"]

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
  const [unit, setUnit] = useState("days / month")
  const [days, setDays] = useState<string[]>([...weekDays])
  const [useWeeks, setUseWeeks] = useState(false)
  const [weeks, setWeeks] = useState<number[]>([2, 4])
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
    setUnit("days / month")
    setDays([...weekDays])
    setUseWeeks(false)
    setWeeks([2, 4])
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
    limit: hasLimit && (!limitLabel.trim() || !unit.trim() || !(Number(def) > 0)),
    days: days.length === 0 || (useWeeks && weeks.length === 0),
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
      limit: hasLimit ? { label: limitLabel.trim(), unit: unit.trim(), default: Number(def), cap } : undefined,
      defaultDays: days.length === weekDays.length ? undefined : weekDays.filter((d) => days.includes(d)),
      weeks: useWeeks ? { default: [...weeks].sort() } : undefined,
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
            Has a number limit
          </label>
          <p className="mt-0.5 pl-6 text-[11px] text-muted-foreground">The team leader types a number when requesting, e.g. “Off on up to 2 Saturdays / month”.</p>
          {hasLimit && (
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <Label required>Text before number</Label>
                  <input
                    value={limitLabel}
                    onChange={(e) => setLimitLabel(e.target.value)}
                    placeholder="e.g. Off on up to"
                    className={cn(fieldCls, tried && errors.limit && !limitLabel.trim() && "border-danger")}
                  />
                </div>
                <div>
                  <Label required>Text after number</Label>
                  <input
                    list="unit-ideas"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. Saturdays / month"
                    className={cn(fieldCls, tried && errors.limit && !unit.trim() && "border-danger")}
                  />
                  <datalist id="unit-ideas">
                    {unitIdeas.map((u) => (
                      <option key={u} value={u} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <Label required>Starting number</Label>
                  <input
                    inputMode="numeric"
                    value={def}
                    onChange={(e) => setDef(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                    className={cn(fieldCls, tried && errors.limit && !(Number(def) > 0) && "border-danger")}
                  />
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Text after number: type your own or pick one. Starting number = what the form shows first; the team leader can change it.
              </p>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={cap} onChange={(e) => setCap(e.target.checked)} className="size-4 accent-primary" />
                HR Admin can set a max for each team leader (e.g. Amit can give at most 2)
              </label>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-border p-3">
          <p className="text-sm text-foreground">Which days</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Days ticked first in the request form (the team leader can change them).</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {weekDays.map((d) => {
              const sel = days.includes(d)
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays((x) => (sel ? x.filter((y) => y !== d) : [...x, d]))}
                  className={cn("h-7 w-10 rounded-md text-xs", sel ? "bg-primary/10 text-primary" : "bg-muted/60 text-muted-foreground")}
                >
                  {d}
                </button>
              )
            })}
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={useWeeks} onChange={(e) => setUseWeeks(e.target.checked)} className="size-4 accent-primary" />
            Also pick which weeks of the month
          </label>
          <p className="mt-0.5 pl-6 text-[11px] text-muted-foreground">For fixed weeks, e.g. only the 2nd and 4th Saturday.</p>
          {useWeeks && (
            <div className="mt-2 flex flex-wrap gap-1 pl-6">
              {weekNames.map((w, n) => {
                const wk = n + 1
                const sel = weeks.includes(wk)
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWeeks((x) => (sel ? x.filter((y) => y !== wk) : [...x, wk]))}
                    className={cn("h-7 w-10 rounded-md text-xs", sel ? "bg-primary/10 text-primary" : "bg-muted/60 text-muted-foreground")}
                  >
                    {w}
                  </button>
                )
              })}
            </div>
          )}
          {tried && errors.days && <p className="mt-2 text-[11px] text-danger">Pick at least one day{useWeeks && " and one week"}.</p>}
        </div>

        {/* preview of how the team leader sees it */}
        <div className="rounded-lg bg-muted/50 p-3">
          <p className="mb-2 text-[11px] uppercase tracking-wide text-muted-foreground">Team leader will see</p>
          <p className="text-sm text-foreground">{name.trim() || "Privilege name"}</p>
          <p className="text-xs text-muted-foreground">{description.trim() || "What it allows"}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            {hasLimit && (
              <span className="flex items-center gap-1.5">
                {limitLabel.trim() || "…"}
                <span className="rounded-md border border-input bg-background px-2 py-0.5 text-foreground">{def || 0}</span>
                {unit.trim() || "…"}
              </span>
            )}
            <span>Days: {days.length === weekDays.length ? "all working days" : weekDays.filter((d) => days.includes(d)).join(", ") || "none"}</span>
            {useWeeks && (
              <span>
                Weeks: {[...weeks].sort().map((w) => weekNames[w - 1]).join(", ") || "none"}
              </span>
            )}
          </div>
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
