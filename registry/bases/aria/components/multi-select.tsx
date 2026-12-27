"use client"

import * as React from "react"
import { CaretDownIcon, CheckIcon, XIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover } from "@/components/ui/popover"

export interface MultiSelectOption {
  value: string
  label: string
}

export interface MultiSelectProps {
  options: MultiSelectOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  className?: string
}

function MultiSelect({
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder = "항목 선택",
  searchPlaceholder = "검색",
  emptyText = "일치하는 결과가 없습니다.",
  disabled,
  className,
}: Readonly<MultiSelectProps>) {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLDivElement | null>(null)
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState<string[]>(defaultValue)
  const selected = isControlled ? value : internalValue

  const commit = (next: string[]) => {
    if (!isControlled) setInternalValue(next)
    onValueChange?.(next)
  }

  const toggle = (optionValue: string) => {
    const next = selected.includes(optionValue)
      ? selected.filter((v) => v !== optionValue)
      : [...selected, optionValue]
    commit(next)
  }

  const remove = (optionValue: string) => {
    commit(selected.filter((v) => v !== optionValue))
  }

  const selectedOptions = options.filter((option) => selected.includes(option.value))
  const listboxId = React.useId()

  return (
    <>
      <div
        ref={triggerRef}
        role="combobox"
        tabIndex={-1}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-disabled={disabled || undefined}
        data-disabled={disabled || undefined}
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev)
        }}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-auto! min-h-8 w-72 cursor-pointer justify-between py-1 font-normal",
          disabled && "pointer-events-none cursor-not-allowed opacity-50",
          className,
        )}
      >
        <span className="flex flex-1 flex-wrap items-center gap-1">
          {selectedOptions.length === 0 ? (
            <span className="text-muted-foreground">{placeholder}</span>
          ) : (
            selectedOptions.map((option) => (
              <Badge
                key={option.value}
                variant="secondary"
                className="gap-1"
                onClick={(event) => event.stopPropagation()}
              >
                {option.label}
                <button
                  type="button"
                  aria-label={`${option.label} 제거`}
                  disabled={disabled}
                  className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none"
                  onClick={(event) => {
                    event.stopPropagation()
                    remove(option.value)
                  }}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return
                    event.preventDefault()
                    event.stopPropagation()
                    remove(option.value)
                  }}
                >
                  <XIcon className="pointer-events-none size-3" />
                </button>
              </Badge>
            ))
          )}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={open ? "옵션 목록 닫기" : "옵션 목록 열기"}
          isDisabled={disabled}
          onPress={() => setOpen((prev) => !prev)}
          className="shrink-0"
        >
          <CaretDownIcon className="pointer-events-none text-muted-foreground" />
        </Button>
      </div>
      <Popover
        isOpen={open}
        onOpenChange={setOpen}
        triggerRef={triggerRef}
        placement="bottom start"
        className="w-72 p-0"
      >
        <div id={listboxId}>
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selected.includes(option.value)
                return (
                  <CommandItem key={option.value} id={option.value} textValue={option.label} onAction={() => toggle(option.value)}>
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded-sm border border-input text-transparent",
                        isSelected && "border-primary bg-primary text-primary-foreground",
                      )}
                    >
                      <CheckIcon className="pointer-events-none size-3" />
                    </span>
                    {option.label}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
        </div>
      </Popover>
    </>
  )
}

export { MultiSelect }
