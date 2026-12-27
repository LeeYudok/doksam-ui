"use client"

import * as React from "react"
import { CalendarDate, type DateValue } from "@internationalized/date"
import { CalendarIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { RangeCalendar } from "@/components/ui/calendar"
import { Popover, PopoverTrigger } from "@/components/ui/popover"

export interface DateRange {
  from: Date | undefined
  to?: Date | undefined
}

export interface DateRangePickerProps {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (range: DateRange | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  formatDate?: (date: Date) => string
}

const defaultFormatDate = (date: Date) =>
  date.toLocaleDateString("ko-KR", { month: "short", day: "numeric" })

function toCalendarDate(date: Date): CalendarDate {
  return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
}

function fromCalendarDate(value: DateValue): Date {
  return new Date(value.year, value.month - 1, value.day)
}

function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "기간 선택",
  disabled,
  className,
  formatDate = defaultFormatDate,
}: Readonly<DateRangePickerProps>) {
  const [open, setOpen] = React.useState(false)
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState<DateRange | undefined>(defaultValue)
  const selected = isControlled ? value : internalValue

  const handleSelect = (range: DateRange | undefined) => {
    if (!isControlled) setInternalValue(range)
    onValueChange?.(range)
    if (range?.from && range?.to) setOpen(false)
  }

  const label = React.useMemo(() => {
    if (!selected?.from) return placeholder
    if (!selected.to) return formatDate(selected.from)
    return `${formatDate(selected.from)} - ${formatDate(selected.to)}`
  }, [selected, placeholder, formatDate])

  const rangeValue =
    selected?.from && selected?.to
      ? { start: toCalendarDate(selected.from), end: toCalendarDate(selected.to) }
      : null

  return (
    <PopoverTrigger isOpen={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="outline"
        isDisabled={disabled}
        className={cn("w-64 justify-start font-normal", !selected?.from && "text-muted-foreground", className)}
      >
        <CalendarIcon className="pointer-events-none" />
        {label}
      </Button>
      <Popover className="w-auto p-0">
        <RangeCalendar
          aria-label={placeholder}
          numberOfMonths={2}
          value={rangeValue}
          defaultFocusedValue={selected?.from ? toCalendarDate(selected.from) : undefined}
          onChange={(next) =>
            handleSelect(next ? { from: fromCalendarDate(next.start), to: fromCalendarDate(next.end) } : undefined)
          }
        />
      </Popover>
    </PopoverTrigger>
  )
}

export { DateRangePicker }
