"use client"

import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { UserRole, UserStatus } from "../_data/users-data"
import { ROLE_LABEL, STATUS_LABEL } from "../_data/users-data"

export interface UserSearchFilterValue {
  search: string
  role: UserRole | "all"
  status: UserStatus | "all"
}

export const USER_SEARCH_FILTER_DEFAULT: UserSearchFilterValue = {
  search: "",
  role: "all",
  status: "all",
}

interface UserSearchFilterProps {
  value: UserSearchFilterValue
  onChange: (value: UserSearchFilterValue) => void
}

export function UserSearchFilter({ value, onChange }: Readonly<UserSearchFilterProps>) {
  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <MagnifyingGlassIcon
          size={14}
          weight="regular"
          className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          value={value.search}
          onChange={(event) => onChange({ ...value, search: event.target.value })}
          placeholder="이름 또는 이메일로 검색"
          className="h-8 pl-8 text-xs"
        />
      </div>
      <Select
        aria-label="역할"
        placeholder="역할"
        value={value.role}
        onChange={(role) => {
          if (role !== null) onChange({ ...value, role: String(role) as UserRole | "all" })
        }}
      >
        <SelectTrigger className="h-8 w-28 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem id="all" textValue="모든 역할">모든 역할</SelectItem>
          {(Object.entries(ROLE_LABEL) as [UserRole, string][]).map(([role, label]) => (
            <SelectItem key={role} id={role} textValue={label}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        aria-label="상태"
        placeholder="상태"
        value={value.status}
        onChange={(status) => {
          if (status !== null) onChange({ ...value, status: String(status) as UserStatus | "all" })
        }}
      >
        <SelectTrigger className="h-8 w-28 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem id="all" textValue="모든 상태">모든 상태</SelectItem>
          {(Object.entries(STATUS_LABEL) as [UserStatus, string][]).map(([status, label]) => (
            <SelectItem key={status} id={status} textValue={label}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="button" size="sm" variant="outline" onPress={() => onChange(USER_SEARCH_FILTER_DEFAULT)}>
        초기화
      </Button>
    </div>
  )
}
