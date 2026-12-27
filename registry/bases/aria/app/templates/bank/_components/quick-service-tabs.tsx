"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DEFAULT_QUICK_SERVICE_KEY, QUICK_SERVICE_TABS } from "@/app/templates/bank/_data/quick-services"

export function QuickServiceTabs() {
  return (
    <Tabs defaultSelectedKey={DEFAULT_QUICK_SERVICE_KEY} className="w-full">
      <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto bg-muted/60 p-1">
        {QUICK_SERVICE_TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <TabsTrigger key={tab.key} id={tab.key} className="flex-none gap-1.5 px-3 py-1.5">
              <Icon size={16} />
              {tab.label}
            </TabsTrigger>
          )
        })}
      </TabsList>
      {QUICK_SERVICE_TABS.map((tab) => (
        <TabsContent key={tab.key} id={tab.key} className="px-1 py-2 text-sm text-muted-foreground">
          {tab.description}
        </TabsContent>
      ))}
    </Tabs>
  )
}
