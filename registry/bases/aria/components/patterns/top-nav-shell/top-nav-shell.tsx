"use client"

import * as React from "react"
import Link from "next/link"
import { CaretDownIcon, ListIcon, MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr"
import type { Icon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import { Sheet, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

export interface TopNavItem {
  key: string
  label: string
  icon?: Icon
  href?: string
  onSelect?: () => void
}

export interface TopNavSubTab {
  key: string
  label: string
  href?: string
  onSelect?: () => void
}

export interface TopNavShellLabels {
  globalNav: string
  mobileNav: string
  openMenu: string
  menuTitle: string
  subTabNav: string
  overflow: string
}

export const TOP_NAV_SHELL_DEFAULT_LABELS: TopNavShellLabels = {
  globalNav: "글로벌 내비게이션",
  mobileNav: "모바일 글로벌 내비게이션",
  openMenu: "메뉴 열기",
  menuTitle: "메뉴",
  subTabNav: "화면 내 탭",
  overflow: "더보기",
}

export interface TopNavShellProps {
  brand: React.ReactNode
  items: readonly TopNavItem[]
  activeItem?: string
  tools?: React.ReactNode
  screenTitle?: React.ReactNode
  subTabs?: readonly TopNavSubTab[]
  activeSubTab?: string
  ask?: React.ReactNode
  maxVisibleItems?: number
  labels?: Partial<TopNavShellLabels>
  className?: string
  children: React.ReactNode
}

const DEFAULT_MAX_VISIBLE_ITEMS = 6

function itemClass(active: boolean): string {
  return cn(
    "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm transition-colors",
    active
      ? "bg-accent font-medium text-accent-foreground"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  )
}

function NavAction({
  href,
  onSelect,
  onActivate,
  active,
  className,
  children,
}: Readonly<{
  href?: string
  onSelect?: () => void
  onActivate?: () => void
  active: boolean
  className: string
  children: React.ReactNode
}>) {
  if (href) {
    return (
      <Link href={href} onClick={onActivate} aria-current={active ? "page" : undefined} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <button
      type="button"
      onClick={() => {
        onActivate?.()
        onSelect?.()
      }}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      {children}
    </button>
  )
}

export interface TopNavAskBarProps {
  label?: string
  href?: string
  onSelect?: () => void
  shortcut?: boolean
  ariaLabel?: string
  className?: string
}

export function TopNavAskBar({
  label = "메뉴·기능 사용법을 물어보세요",
  href,
  onSelect,
  shortcut = true,
  ariaLabel,
  className,
}: Readonly<TopNavAskBarProps>) {
  const ref = React.useRef<HTMLAnchorElement | HTMLButtonElement | null>(null)

  React.useEffect(() => {
    if (!shortcut) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return
      event.preventDefault()
      ref.current?.focus()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [shortcut])

  const content = (
    <>
      <MagnifyingGlassIcon size={15} weight="regular" className="shrink-0 text-muted-foreground" />
      <span className="hidden min-w-0 truncate md:inline">{label}</span>
      {shortcut ? <Kbd className="ml-auto hidden md:inline-flex">/</Kbd> : null}
    </>
  )
  const cls = cn(
    "flex h-8 shrink-0 items-center gap-2 rounded-md border border-border bg-background px-2.5 text-xs text-muted-foreground transition-colors hover:border-ring hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none md:w-64 lg:w-72",
    className,
  )
  const name = ariaLabel ?? label

  if (href) {
    return (
      <Link ref={ref as React.Ref<HTMLAnchorElement>} href={href} aria-label={name} className={cls}>
        {content}
      </Link>
    )
  }
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      onClick={onSelect}
      aria-label={name}
      className={cls}
    >
      {content}
    </button>
  )
}

export function TopNavShell({
  brand,
  items,
  activeItem,
  tools,
  screenTitle,
  subTabs,
  activeSubTab,
  ask,
  maxVisibleItems = DEFAULT_MAX_VISIBLE_ITEMS,
  labels: labelOverrides,
  className,
  children,
}: Readonly<TopNavShellProps>) {
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const labels = React.useMemo(
    () => ({ ...TOP_NAV_SHELL_DEFAULT_LABELS, ...labelOverrides }),
    [labelOverrides],
  )

  const visible = items.slice(0, maxVisibleItems)
  const overflow = items.slice(maxVisibleItems)
  const hasSubBar = Boolean(screenTitle) || (subTabs?.length ?? 0) > 0 || Boolean(ask)

  return (
    <div className={cn("flex min-h-screen flex-col", className)}>
      <header className="sticky top-0 z-40 shrink-0 border-b border-border bg-card">
        <div className="flex h-14 items-center gap-2 px-4">
          <div className="flex shrink-0 items-center gap-2">{brand}</div>

          <nav className="ml-4 hidden min-w-0 items-center gap-0.5 lg:flex" aria-label={labels.globalNav}>
            {visible.map((item) => {
              const ItemIcon = item.icon
              const active = item.key === activeItem
              return (
                <NavAction
                  key={item.key}
                  href={item.href}
                  onSelect={item.onSelect}
                  active={active}
                  className={itemClass(active)}
                >
                  {ItemIcon ? <ItemIcon size={16} weight={active ? "duotone" : "regular"} /> : null}
                  {item.label}
                </NavAction>
              )
            })}

            {overflow.length > 0 ? (
              <DropdownMenuTrigger>
                <Button
                  type="button"
                  variant="ghost"
                  className={itemClass(overflow.some((item) => item.key === activeItem))}
                >
                  {labels.overflow}
                  <CaretDownIcon size={12} weight="bold" />
                </Button>
                <DropdownMenu placement="bottom start" className="w-52">
                  {overflow.map((item) => {
                    const ItemIcon = item.icon
                    const active = item.key === activeItem
                    return (
                      <DropdownMenuItem
                        key={item.key}
                        id={item.key}
                        href={item.href}
                        onAction={() => item.onSelect?.()}
                        textValue={item.label}
                      >
                        {ItemIcon ? <ItemIcon size={16} weight={active ? "duotone" : "regular"} /> : null}
                        {item.label}
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenu>
              </DropdownMenuTrigger>
            ) : null}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {tools}
            <SheetTrigger isOpen={sheetOpen} onOpenChange={setSheetOpen}>
              <Button variant="ghost" size="icon" aria-label={labels.openMenu} className="lg:hidden">
                <ListIcon size={20} />
              </Button>
              <Sheet side="right" className="flex w-72 flex-col gap-3 overflow-y-auto px-3 py-4">
                <SheetTitle className="px-2 text-sm font-semibold tracking-tight">{labels.menuTitle}</SheetTitle>
                <nav className="flex flex-col gap-0.5" aria-label={labels.mobileNav}>
                  {items.map((item) => {
                    const ItemIcon = item.icon
                    const active = item.key === activeItem
                    return (
                      <NavAction
                        key={item.key}
                        href={item.href}
                        onSelect={item.onSelect}
                        onActivate={() => setSheetOpen(false)}
                        active={active}
                        className={cn(itemClass(active), "w-full justify-start")}
                      >
                        {ItemIcon ? <ItemIcon size={17} weight={active ? "duotone" : "regular"} /> : null}
                        {item.label}
                      </NavAction>
                    )
                  })}
                </nav>
              </Sheet>
            </SheetTrigger>
          </div>
        </div>

        {hasSubBar ? (
          <div className="flex h-11 items-center gap-3 border-t border-border bg-background px-4">
            {screenTitle ? (
              <span className="hidden shrink-0 text-sm font-semibold tracking-tight sm:inline">{screenTitle}</span>
            ) : null}
            {(subTabs?.length ?? 0) > 0 ? (
              <nav
                className="-mx-1 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-1"
                aria-label={labels.subTabNav}
              >
                {subTabs?.map((tab) => {
                  const active = tab.key === activeSubTab
                  return (
                    <NavAction
                      key={tab.key}
                      href={tab.href}
                      onSelect={tab.onSelect}
                      active={active}
                      className={cn(
                        "shrink-0 rounded-md px-2.5 py-1 text-xs transition-colors",
                        active
                          ? "bg-secondary font-medium text-secondary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {tab.label}
                    </NavAction>
                  )
                })}
              </nav>
            ) : (
              <div className="min-w-0 flex-1" />
            )}
            {ask ? <div className="shrink-0">{ask}</div> : null}
          </div>
        ) : null}
      </header>

      <main className="flex-1 px-4 py-6">
        <div className="mx-auto flex max-w-[1300px] flex-col gap-8">{children}</div>
      </main>
    </div>
  )
}
