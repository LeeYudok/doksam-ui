"use client"

import * as React from "react"
import type { VariantProps } from "class-variance-authority"

import { Button, buttonVariants } from "@/components/ui/button"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"

type IconButtonSize = Extract<
  NonNullable<VariantProps<typeof buttonVariants>["size"]>,
  "icon" | "icon-xs" | "icon-sm" | "icon-lg"
>

export interface TooltipIconButtonProps
  extends Omit<React.ComponentProps<typeof Button>, "size" | "children"> {
  tip: string
  icon: React.ReactNode
  size?: IconButtonSize
}

function TooltipIconButton({
  tip,
  icon,
  variant = "ghost",
  size = "icon",
  ...props
}: Readonly<TooltipIconButtonProps>) {
  return (
    <TooltipTrigger>
      <Button type="button" variant={variant} size={size} aria-label={tip} {...props}>
        {icon}
      </Button>
      <Tooltip>{tip}</Tooltip>
    </TooltipTrigger>
  )
}

export { TooltipIconButton }
