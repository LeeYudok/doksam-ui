"use client"

import * as React from "react"
import { CalendarDate, type DateValue } from "@internationalized/date"
import { CalendarIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverTrigger } from "@/components/ui/popover"

export interface DatePickerProps {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  formatDate?: (date: Date) => string
}

const defaultFormatDate = (date: Date) =>
  date.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })

function toCalendarDate(date: Date): CalendarDate {
  return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
}

function fromCalendarDate(value: DateValue): Date {
  return new Date(value.year, value.month - 1, value.day)
}

function DatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "날짜 선택",
  disabled,
  className,
  formatDate = defaultFormatDate,
}: Readonly<DatePickerProps>) {
  const [open, setOpen] = React.useState(false)
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState<Date | undefined>(defaultValue)
  const selected = isControlled ? value : internalValue

  const handleSelect = (date: Date | undefined) => {
    if (!isControlled) setInternalValue(date)
    onValueChange?.(date)
    setOpen(false)
  }

  return (
    <PopoverTrigger isOpen={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="outline"
        isDisabled={disabled}
        className={cn("w-56 justify-start font-normal", !selected && "text-muted-foreground", className)}
      >
        <CalendarIcon className="pointer-events-none" />
        {selected ? formatDate(selected) : placeholder}
      </Button>
      <Popover className="w-auto p-0">
        <Calendar
          aria-label={placeholder}
          value={selected ? toCalendarDate(selected) : null}
          defaultFocusedValue={selected ? toCalendarDate(selected) : undefined}
          onChange={(next) => handleSelect(next ? fromCalendarDate(next) : undefined)}
        />
      </Popover>
    </PopoverTrigger>
  )
}

export { DatePicker }
