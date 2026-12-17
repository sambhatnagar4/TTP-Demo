"use client"

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { privilegeTypes, type AllowedPrivilege, type PrivilegeCategory } from "@/lib/privileges-data"
import { fieldCls } from "./ui"

const categories: PrivilegeCategory[] = ["Timing", "Punch & Location", "Leave & Work"]

/** HR picks which privileges one requester may ask for, with an optional max limit each. */
export function AllowedPicker({
  value,
  onChange,
  enabled,
  readOnly,
}: {
  value: AllowedPrivilege[]
  onChange: (v: AllowedPrivilege[]) => void
  /** company-wide switch */
  enabled: Record<string, boolean>
  readOnly?: boolean
}) {
  const has = (id: string) => value.find((a) => a.typeId === id)
  const toggle = (id: string) =>
    onChange(has(id) ? value.filter((a) => a.typeId !== id) : [...value, { typeId: id }])
  const setMax = (id: string, raw: string) => {
    const n = Number(raw.replace(/[^0-9]/g, "").slice(0, 3))
    onChange(value.map((a) => (a.typeId === id ? { ...a, maxLimit: n > 0 ? n : undefined } : a)))
  }

  return (
    <div className="space-y-4">
      {!readOnly && (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">
            {value.length} of {privilegeTypes.length} selected
          </span>
          <button
            type="button"
            onClick={() => onChange(privilegeTypes.map((t) => has(t.id) ?? { typeId: t.id }))}
            className="ml-auto rounded-md px-2 py-1 text-primary hover:bg-primary/5"
          >
            Select all
          </button>
          <button type="button" onClick={() => onChange([])} className="rounded-md px-2 py-1 text-muted-foreground hover:bg-muted">
            Clear
          </button>
        </div>
      )}

      {categories.map((cat) => (
        <div key={cat}>
          <p className="mb-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">{cat}</p>
          <div className="divide-y divide-border rounded-lg border border-border">
            {privilegeTypes
              .filter((t) => t.category === cat)
              .map((t) => {
                const a = has(t.id)
                const off = !enabled[t.id]
                return (
                  <div key={t.id} className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2", a && "bg-primary/[0.03]")}>
                    <button
                      type="button"
                      disabled={readOnly}
                      onClick={() => toggle(t.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left disabled:cursor-default"
                    >
                      <span
                        className={cn(
                          "flex size-4 shrink-0 items-center justify-center rounded border",
                          a ? "border-primary bg-primary text-white" : "border-input",
                        )}
                      >
                        {a && <Check className="size-3" />}
                      </span>
                      <span className="text-sm text-foreground">{t.name}</span>
                      {off && (
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                          off company-wide
                        </span>
                      )}
                    </button>

                    {a && t.limit?.cap && (
                      <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        Max
                        {readOnly ? (
                          <span className="text-foreground">{a.maxLimit ?? "no max"}</span>
                        ) : (
                          <input
                            inputMode="numeric"
                            value={a.maxLimit ?? ""}
                            onChange={(e) => setMax(t.id, e.target.value)}
                            placeholder="no max"
                            className={cn(fieldCls, "h-7 w-20 px-2 text-center text-xs")}
                          />
                        )}
                        {a.maxLimit !== undefined && t.limit.unit}
                      </label>
                    )}
                  </div>
                )
              })}
          </div>
        </div>
      ))}

      <p className="text-[11px] text-muted-foreground">
        A privilege switched off company-wide by Management (Privilege List tab) can’t be requested by anyone until it is switched on again. Changes here
        affect only new requests, not privileges already active.
      </p>
    </div>
  )
}
