"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const HEX_PATTERN = /^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/

export const DEFAULT_COLOR_PRESETS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
  "#0f172a",
] as const

function normalizeHex(input: string): string | null {
  const trimmed = input.trim()
  if (!HEX_PATTERN.test(trimmed)) return null
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }
  return trimmed.toLowerCase()
}

export interface ColorPickerProps {
  value: string
  onValueChange: (hex: string) => void
  presets?: readonly string[]
  className?: string
  "aria-label"?: string
}

export function ColorPicker({
  value,
  onValueChange,
  presets = DEFAULT_COLOR_PRESETS,
  className,
  "aria-label": ariaLabel = "색상 선택",
}: Readonly<ColorPickerProps>) {
  const [draft, setDraft] = React.useState(value)
  const [prevValue, setPrevValue] = React.useState(value)

  if (value !== prevValue) {
    setPrevValue(value)
    setDraft(value)
  }

  const isDraftValid = normalizeHex(draft) !== null

  function handleDraftChange(next: string) {
    setDraft(next)
    const normalized = normalizeHex(next)
    if (normalized) onValueChange(normalized)
  }

  function handleDraftBlur() {
    if (!normalizeHex(draft)) setDraft(value)
  }

  return (
    <PopoverTrigger>
      <Button type="button" variant="outline" className={cn("gap-2", className)} aria-label={ariaLabel}>
        <span
          aria-hidden
          className="size-4 shrink-0 rounded-full border border-border"
          style={{ backgroundColor: value }}
        />
        <span className="font-mono text-xs text-muted-foreground">{value}</span>
      </Button>
      <Popover className="w-56">
        <fieldset aria-label="색상 프리셋" className="m-0 grid grid-cols-5 gap-1.5 border-0 p-0">
          {presets.map((preset) => {
            const selected = normalizeHex(preset) === normalizeHex(value)
            return (
              <button
                key={preset}
                type="button"
                aria-label={preset}
                aria-pressed={selected}
                onClick={() => {
                  onValueChange(preset)
                  setDraft(preset)
                }}
                className={cn(
                  "size-7 rounded-md ring-1 ring-border ring-offset-2 ring-offset-popover transition-transform hover:scale-105",
                  selected && "ring-2 ring-primary",
                )}
                style={{ backgroundColor: preset }}
              />
            )
          })}
        </fieldset>
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-6 shrink-0 rounded-md border border-border"
            style={{ backgroundColor: isDraftValid ? draft : value }}
          />
          <Input
            value={draft}
            onChange={(event) => handleDraftChange(event.target.value)}
            onBlur={handleDraftBlur}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                event.currentTarget.blur()
              }
            }}
            aria-label="Hex 코드"
            aria-invalid={!isDraftValid}
            placeholder="#000000"
            className="font-mono text-xs"
          />
        </div>
      </Popover>
    </PopoverTrigger>
  )
}
