"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, XIcon } from "@phosphor-icons/react/dist/ssr"
import { Popover as PopoverPrimitive } from "react-aria-components"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface CoachMarkStep {
  key: string
  targetRef: React.RefObject<HTMLElement | null>
  title: React.ReactNode
  description: React.ReactNode
  side?: "top" | "right" | "bottom" | "left"
}

export interface CoachMarkTourProps {
  steps: readonly CoachMarkStep[]
  open: boolean
  onOpenChange: (open: boolean) => void
  stepLabel?: (current: number, total: number) => string
  prevLabel?: string
  nextLabel?: string
  doneLabel?: string
  closeLabel?: string
}

const DEFAULT_STEP_LABEL = (current: number, total: number) => `${current} / ${total} 단계`
const HIGHLIGHT_PADDING = 8

function isInViewport(rect: DOMRect): boolean {
  const vw = window.innerWidth || document.documentElement.clientWidth
  const vh = window.innerHeight || document.documentElement.clientHeight
  return rect.top >= 0 && rect.left >= 0 && rect.bottom <= vh && rect.right <= vw
}

function useTargetRect(target: HTMLElement | null, active: boolean): DOMRect | null {
  const [rect, setRect] = React.useState<DOMRect | null>(null)

  React.useLayoutEffect(() => {
    const update = () => setRect(active && target ? target.getBoundingClientRect() : null)
    update()
    if (!active || !target) return
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null
    observer?.observe(target)
    return () => {
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
      observer?.disconnect()
    }
  }, [active, target])

  return rect
}

export function CoachMarkTour({
  steps,
  open,
  onOpenChange,
  stepLabel = DEFAULT_STEP_LABEL,
  prevLabel = "이전",
  nextLabel = "다음",
  doneLabel = "완료",
  closeLabel = "투어 닫기",
}: Readonly<CoachMarkTourProps>) {
  const [activeStep, setActiveStep] = React.useState(0)
  const titleId = React.useId()

  const savedFocusRef = React.useRef<HTMLElement | null>(null)
  const savedScrollRef = React.useRef<{ x: number; y: number } | null>(null)
  const wasOpenRef = React.useRef(false)

  React.useLayoutEffect(() => {
    if (open && !wasOpenRef.current) {
      setActiveStep(0)
      savedFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      savedScrollRef.current = { x: window.scrollX, y: window.scrollY }
    } else if (!open && wasOpenRef.current) {
      const scroll = savedScrollRef.current
      if (scroll) window.scrollTo(scroll.x, scroll.y)
      savedFocusRef.current?.focus()
      savedFocusRef.current = null
      savedScrollRef.current = null
    }
    wasOpenRef.current = open
  }, [open])

  const total = steps.length
  const clampedStep = Math.min(activeStep, Math.max(total - 1, 0))
  const current = steps[clampedStep] as CoachMarkStep | undefined
  const target = open ? (current?.targetRef.current ?? null) : null
  const rect = useTargetRect(target, open)

  React.useEffect(() => {
    if (!open || !target) return
    if (!isInViewport(target.getBoundingClientRect())) {
      target.scrollIntoView({ block: "center", inline: "nearest" })
    }
  }, [open, target, clampedStep])

  const goPrev = React.useCallback(() => {
    setActiveStep((value) => Math.max(0, value - 1))
  }, [])

  const goNext = React.useCallback(() => {
    if (clampedStep >= total - 1) {
      onOpenChange(false)
      return
    }
    setActiveStep(clampedStep + 1)
  }, [clampedStep, total, onOpenChange])

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      goNext()
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      goPrev()
    }
  }

  if (!open || total === 0 || !current) return null

  const isFirst = clampedStep === 0
  const isLast = clampedStep === total - 1

  return (
    <>
      {rect ? (
        <div
          aria-hidden="true"
          data-slot="coach-mark-highlight"
          className="pointer-events-none fixed z-40 rounded-lg outline outline-2 outline-offset-2 outline-primary duration-200 animate-in fade-in-0"
          style={{
            top: rect.top - HIGHLIGHT_PADDING,
            left: rect.left - HIGHLIGHT_PADDING,
            width: rect.width + HIGHLIGHT_PADDING * 2,
            height: rect.height + HIGHLIGHT_PADDING * 2,
            boxShadow: "0 0 0 9999px color-mix(in oklch, var(--foreground) 45%, transparent)",
          }}
        />
      ) : null}
      <PopoverPrimitive
        isOpen={open && Boolean(rect)}
        onOpenChange={onOpenChange}
        triggerRef={current.targetRef}
        placement={current.side ?? "bottom"}
        offset={12}
        isNonModal={false}
        className={cn(
          "z-50 flex w-80 flex-col gap-3 rounded-lg bg-popover p-4 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-200",
          "data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95 data-exiting:animate-out data-exiting:fade-out-0",
        )}
      >
        <div
          role="dialog"
          aria-labelledby={titleId}
          data-slot="coach-mark-content"
          onKeyDown={handleKeyDown}
          className="flex flex-col gap-3 outline-none"
        >
          <div className="flex items-start justify-between gap-2">
            <p id={titleId} className="font-medium leading-none">
              {current.title}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={closeLabel}
              className="-mt-1 -mr-1"
              onPress={() => onOpenChange(false)}
            >
              <XIcon />
            </Button>
          </div>
          <div className="text-muted-foreground">{current.description}</div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-muted-foreground" aria-live="polite">
              {stepLabel(clampedStep + 1, total)}
            </span>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onPress={goPrev} isDisabled={isFirst}>
                <ArrowLeftIcon />
                {prevLabel}
              </Button>
              <Button type="button" variant="default" size="sm" onPress={goNext}>
                {isLast ? doneLabel : nextLabel}
                {isLast ? null : <ArrowRightIcon />}
              </Button>
            </div>
          </div>
        </div>
      </PopoverPrimitive>
    </>
  )
}
