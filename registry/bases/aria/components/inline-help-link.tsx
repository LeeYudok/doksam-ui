"use client"

import Link from "next/link"
import { InfoIcon } from "@phosphor-icons/react/dist/ssr"

import { Button, buttonVariants } from "@/components/ui/button"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

interface InlineHelpLinkBaseProps {
  label: string
  className?: string
}

interface InlineHelpLinkOpenProps extends InlineHelpLinkBaseProps {
  onOpen: () => void
  href?: never
}

interface InlineHelpLinkNavigateProps extends InlineHelpLinkBaseProps {
  href: string
  onOpen?: never
}

export type InlineHelpLinkProps = InlineHelpLinkOpenProps | InlineHelpLinkNavigateProps

function InlineHelpLink({ label, className, ...props }: Readonly<InlineHelpLinkProps>) {
  const icon = <InfoIcon className="size-3.5" weight="bold" aria-hidden />

  const trigger = props.href ? (
    <Link href={props.href} aria-label={label} title={label} className={cn(buttonVariants({ variant: "ghost", size: "icon-xs" }), className)}>
      {icon}
    </Link>
  ) : (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      className={className}
      aria-label={label}
      onPress={props.onOpen}
    >
      {icon}
    </Button>
  )

  return (
    <TooltipTrigger>
      {trigger}
      <Tooltip>{label}</Tooltip>
    </TooltipTrigger>
  )
}

export { InlineHelpLink }
