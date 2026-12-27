"use client"

import * as React from "react"
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

export interface PasswordInputProps
  extends Omit<React.ComponentProps<"input">, "type"> {
  showLabel?: string
  hideLabel?: string
}

function PasswordInput({
  className,
  disabled,
  autoComplete = "current-password",
  showLabel = "비밀번호 표시",
  hideLabel = "비밀번호 숨기기",
  ...props
}: Readonly<PasswordInputProps>) {
  const [visible, setVisible] = React.useState(false)

  return (
    <InputGroup className={cn(className)}>
      <InputGroupInput
        type={visible ? "text" : "password"}
        disabled={disabled}
        autoComplete={autoComplete}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          type="button"
          size="icon-xs"
          variant="ghost"
          isDisabled={disabled}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          onPress={() => setVisible((prev) => !prev)}
        >
          {visible ? (
            <EyeSlashIcon className="pointer-events-none" />
          ) : (
            <EyeIcon className="pointer-events-none" />
          )}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { PasswordInput }
