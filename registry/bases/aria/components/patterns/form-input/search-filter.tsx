"use client"

import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface SearchFilterOption {
  value: string
  label: string
}

export interface SearchFilterValue {
  search: string
  selects: Record<string, string>
}

export interface SearchFilterSelect {
  key: string
  placeholder: string
  options: SearchFilterOption[]
  triggerClassName?: string
}

export interface SearchFilterProps {
  value: SearchFilterValue
  onChange: (value: SearchFilterValue) => void
  selects: SearchFilterSelect[]
  defaultValue: SearchFilterValue
  onReset?: () => void
  onSearch?: () => void
  searchPlaceholder?: string
  resetLabel?: string
  searchLabel?: string
  className?: string
}

export function SearchFilter({
  value,
  onChange,
  selects,
  defaultValue,
  onReset,
  onSearch,
  searchPlaceholder = "검색어를 입력하세요",
  resetLabel = "초기화",
  searchLabel = "검색",
  className,
}: Readonly<SearchFilterProps>) {
  function handleReset() {
    if (onReset) {
      onReset()
      return
    }
    onChange(defaultValue)
  }

  return (
    <div className={cn("flex w-full flex-wrap items-center gap-2", className)}>
      <div className="relative min-w-[180px] flex-1">
        <MagnifyingGlassIcon
          size={14}
          weight="regular"
          className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
          placeholder={searchPlaceholder}
          className="h-8 pl-8 text-xs"
        />
      </div>
      {selects.map((select) => (
        <Select
          key={select.key}
          aria-label={select.placeholder}
          placeholder={select.placeholder}
          value={value.selects[select.key] ?? null}
          onChange={(next) => {
            if (next !== null) onChange({ ...value, selects: { ...value.selects, [select.key]: String(next) } })
          }}
        >
          <SelectTrigger className={cn("h-8 text-xs", select.triggerClassName ?? "w-28")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {select.options.map((option) => (
              <SelectItem key={option.value} id={option.value} textValue={option.label}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      <Button size="sm" variant="outline" onPress={handleReset}>
        {resetLabel}
      </Button>
      {onSearch ? (
        <Button size="sm" onPress={onSearch}>
          {searchLabel}
        </Button>
      ) : null}
    </div>
  )
}
