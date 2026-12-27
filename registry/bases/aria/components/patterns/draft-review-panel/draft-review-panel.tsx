"use client"

import * as React from "react"
import { CheckIcon, PencilSimpleIcon, RobotIcon, UserIcon } from "@phosphor-icons/react/dist/ssr"
import type { Icon } from "@phosphor-icons/react"

import { BadgeExtended } from "@/components/badge-extended"
import { SectionPanelHeader } from "@/components/section-panel-header"
import { StickyActionbar, type StickyActionbarAction } from "@/components/sticky-actionbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export type DraftReviewSectionStatus = "draft" | "in_review" | "final"

export interface DraftReviewSection {
  key: string
  title: React.ReactNode
  icon?: Icon
  status: DraftReviewSectionStatus
  statusLabel: string
  content: string
}

export interface DraftReviewDocument {
  key: string
  label: string
  sections: DraftReviewSection[]
}

interface SectionState {
  value: string
  editing: boolean
  edited: boolean
}

type SectionStateMap = Record<string, SectionState>

function compoundKey(documentKey: string, sectionKey: string): string {
  return `${documentKey}::${sectionKey}`
}

function buildInitialState(documents: readonly DraftReviewDocument[]): SectionStateMap {
  const map: SectionStateMap = {}
  for (const doc of documents) {
    for (const section of doc.sections) {
      map[compoundKey(doc.key, section.key)] = { value: section.content, editing: false, edited: false }
    }
  }
  return map
}

const STATUS_BADGE: Record<DraftReviewSectionStatus, (label: string) => React.ReactNode> = {
  draft: (label) => <Badge variant="outline">{label}</Badge>,
  in_review: (label) => <BadgeExtended variant="warning">{label}</BadgeExtended>,
  final: (label) => <BadgeExtended variant="success">{label}</BadgeExtended>,
}

export interface DraftReviewPanelProps {
  documents: readonly DraftReviewDocument[]
  activeDocument?: string
  onDocumentChange?: (key: string) => void
  primaryAction: StickyActionbarAction
  secondaryAction?: StickyActionbarAction
  editLabel?: string
  doneLabel?: string
  aiSourceLabel?: string
  humanEditedLabel?: string
  onSectionChange?: (documentKey: string, sectionKey: string, value: string) => void
  className?: string
}

function DraftReviewPanel({
  documents,
  activeDocument,
  onDocumentChange,
  primaryAction,
  secondaryAction,
  editLabel = "편집",
  doneLabel = "완료",
  aiSourceLabel = "AI 초안",
  humanEditedLabel = "사람 수정",
  onSectionChange,
  className,
}: Readonly<DraftReviewPanelProps>) {
  const [sectionState, setSectionState] = React.useState<SectionStateMap>(() => buildInitialState(documents))
  const [internalActiveDocument, setInternalActiveDocument] = React.useState<string | undefined>(
    () => documents[0]?.key,
  )

  const currentDocumentKey = activeDocument ?? internalActiveDocument

  function handleDocumentChange(key: string) {
    setInternalActiveDocument(key)
    onDocumentChange?.(key)
  }

  function updateSection(documentKey: string, sectionKey: string, patch: Partial<SectionState>) {
    setSectionState((prev) => {
      const key = compoundKey(documentKey, sectionKey)
      const base = prev[key] ?? { value: "", editing: false, edited: false }
      return { ...prev, [key]: { ...base, ...patch } }
    })
  }

  function renderSection(documentKey: string, section: DraftReviewSection) {
    const key = compoundKey(documentKey, section.key)
    const state: SectionState = sectionState[key] ?? {
      value: section.content,
      editing: false,
      edited: false,
    }
    const SectionIcon = section.icon ?? PencilSimpleIcon

    return (
      <div
        key={section.key}
        data-slot="draft-review-section"
        data-status={section.status}
        className="rounded-lg border border-border bg-card"
      >
        <SectionPanelHeader
          icon={SectionIcon}
          title={section.title}
          meta={
            <div className="flex items-center gap-1.5">
              {STATUS_BADGE[section.status](section.statusLabel)}
              <Badge variant="ghost" className="gap-1">
                {state.edited ? <UserIcon size={12} weight="regular" /> : <RobotIcon size={12} weight="regular" />}
                {state.edited ? humanEditedLabel : aiSourceLabel}
              </Badge>
            </div>
          }
          actions={
            <Button
              type="button"
              size="sm"
              variant={state.editing ? "default" : "outline"}
              onPress={() => updateSection(documentKey, section.key, { editing: !state.editing })}
            >
              {state.editing ? (
                <>
                  <CheckIcon size={14} weight="bold" /> {doneLabel}
                </>
              ) : (
                <>
                  <PencilSimpleIcon size={14} weight="regular" /> {editLabel}
                </>
              )}
            </Button>
          }
        />
        <div className="px-4 pb-4">
          {state.editing ? (
            <Textarea
              aria-label={typeof section.title === "string" ? section.title : section.key}
              value={state.value}
              onChange={(event) => {
                const value = event.target.value
                updateSection(documentKey, section.key, {
                  value,
                  edited: state.edited || value !== section.content,
                })
                onSectionChange?.(documentKey, section.key, value)
              }}
              rows={4}
            />
          ) : (
            <p className="whitespace-pre-wrap text-sm text-foreground">{state.value}</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div data-slot="draft-review-panel" className={cn("flex flex-col gap-4", className)}>
      <Tabs selectedKey={currentDocumentKey} onSelectionChange={(key) => handleDocumentChange(String(key))}>
        <TabsList>
          {documents.map((doc) => (
            <TabsTrigger key={doc.key} id={doc.key}>
              {doc.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {documents.map((doc) => (
          <TabsContent key={doc.key} id={doc.key} className="flex flex-col gap-4">
            {doc.sections.map((section) => renderSection(doc.key, section))}
          </TabsContent>
        ))}
      </Tabs>

      <StickyActionbar primaryAction={primaryAction} secondaryAction={secondaryAction} />
    </div>
  )
}

export { DraftReviewPanel }
