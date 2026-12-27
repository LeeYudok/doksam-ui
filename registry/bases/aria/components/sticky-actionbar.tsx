import * as React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface StickyActionbarAction {
  label: string
  onClick?: () => void
  variant?: React.ComponentProps<typeof Button>["variant"]
  disabled?: boolean
}

export interface StickyActionbarProps extends Omit<React.ComponentProps<"div">, "children"> {
  primaryAction: StickyActionbarAction
  secondaryAction?: StickyActionbarAction
  destructiveAction?: StickyActionbarAction
  meta?: React.ReactNode
}

function StickyActionbar({
  className,
  primaryAction,
  secondaryAction,
  destructiveAction,
  meta,
  ...props
}: Readonly<StickyActionbarProps>) {
  return (
    <div
      data-slot="sticky-actionbar"
      className={cn(
        "sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-sm",
        "pb-[calc(env(safe-area-inset-bottom)+0.75rem)]",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {destructiveAction ? (
          <Button
            variant={destructiveAction.variant ?? "outline"}
            className="text-destructive transition-colors duration-200 hover:bg-destructive/10 hover:text-destructive"
            onPress={destructiveAction.onClick}
            isDisabled={destructiveAction.disabled}
          >
            {destructiveAction.label}
          </Button>
        ) : null}
        {meta ? <span className="truncate text-xs text-muted-foreground">{meta}</span> : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {secondaryAction ? (
          <Button
            variant={secondaryAction.variant ?? "ghost"}
            onPress={secondaryAction.onClick}
            isDisabled={secondaryAction.disabled}
          >
            {secondaryAction.label}
          </Button>
        ) : null}
        <Button
          variant={primaryAction.variant ?? "default"}
          onPress={primaryAction.onClick}
          isDisabled={primaryAction.disabled}
        >
          {primaryAction.label}
        </Button>
      </div>
    </div>
  )
}

export { StickyActionbar }
