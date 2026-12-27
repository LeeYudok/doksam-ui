"use client"

import { QuestionIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export interface ScreenHelpItem {
  title: string
  body: string
}

interface ScreenHelpDialogProps {
  title: string
  description: string
  items: ScreenHelpItem[]
}

export function ScreenHelpDialog({ title, description, items }: Readonly<ScreenHelpDialogProps>) {
  return (
    <DialogTrigger>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="화면 매뉴얼">
        <QuestionIcon className="size-5" />
      </Button>
      <Dialog>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <dl className="flex flex-col gap-3">
          {items.map((item) => (
            <div key={item.title}>
              <dt className="text-sm font-medium">{item.title}</dt>
              <dd className="text-sm text-muted-foreground">{item.body}</dd>
            </div>
          ))}
        </dl>
      </Dialog>
    </DialogTrigger>
  )
}
