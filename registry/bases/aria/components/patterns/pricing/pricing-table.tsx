"use client"

import { CheckIcon, SealCheckIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export type BillingPeriod = "monthly" | "yearly"

export interface PricingTier {
  name: string
  monthlyPrice: number
  description: string
  features: string[]
  highlighted?: boolean
  cta: string
}

export interface PricingTableLabels {
  monthly: string
  yearly: string
  discount: (percent: number) => string
  recommended: string
  free: string
  perUnit: string
  price: (amount: number) => string
}

export const PRICING_TABLE_DEFAULT_LABELS: PricingTableLabels = {
  monthly: "월간 결제",
  yearly: "연간 결제",
  discount: (percent) => `${percent}% 할인`,
  recommended: "추천",
  free: "무료",
  perUnit: "/ 월 · 멤버당",
  price: (amount) => `₩${amount.toLocaleString()}`,
}

export interface PricingTableProps {
  tiers: PricingTier[]
  period: BillingPeriod
  onPeriodChange: (period: BillingPeriod) => void
  yearlyDiscountRate?: number
  toggleId?: string
  labels?: Partial<PricingTableLabels>
  className?: string
}

export function pricePerMonth(tier: PricingTier, period: BillingPeriod, yearlyDiscountRate: number): number {
  if (tier.monthlyPrice === 0) return 0
  if (period === "monthly") return tier.monthlyPrice
  return Math.round((tier.monthlyPrice * 12 * (1 - yearlyDiscountRate)) / 12)
}

export function PricingTable({
  tiers,
  period,
  onPeriodChange,
  yearlyDiscountRate = 0.17,
  toggleId = "pricing-billing-toggle",
  labels,
  className,
}: Readonly<PricingTableProps>) {
  const text = { ...PRICING_TABLE_DEFAULT_LABELS, ...labels }
  const isYearly = period === "yearly"

  return (
    <div className={cn("flex w-full flex-col items-center gap-6", className)}>
      <div className="flex items-center gap-3">
        <Label htmlFor={toggleId} className={isYearly ? "text-muted-foreground" : "text-foreground"}>
          {text.monthly}
        </Label>
        <Switch
          id={toggleId}
          isSelected={isYearly}
          onChange={(checked) => onPeriodChange(checked ? "yearly" : "monthly")}
        />
        <Label htmlFor={toggleId} className={isYearly ? "text-foreground" : "text-muted-foreground"}>
          {text.yearly}
        </Label>
        <Badge variant="secondary" className="text-success">
          {text.discount(Math.round(yearlyDiscountRate * 100))}
        </Badge>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
        {tiers.map((tier) => (
          <Card key={tier.name} className={cn(tier.highlighted && "ring-2 ring-primary")}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{tier.name}</CardTitle>
                {tier.highlighted && (
                  <Badge variant="default" className="gap-1 text-[10px]">
                    <SealCheckIcon size={12} weight="fill" />
                    {text.recommended}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{tier.description}</p>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tabular-nums text-foreground">
                  {tier.monthlyPrice === 0 ? text.free : text.price(pricePerMonth(tier, period, yearlyDiscountRate))}
                </span>
                {tier.monthlyPrice > 0 && <span className="text-xs text-muted-foreground">{text.perUnit}</span>}
              </p>
              <ul className="flex flex-col gap-2">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
                    <CheckIcon size={16} weight="bold" className="mt-0.5 shrink-0 text-success" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant={tier.highlighted ? "default" : "outline"}>
                {tier.cta}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
