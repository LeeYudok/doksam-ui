"use client"

import { useState } from "react"

import { Sheet, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { ChatMessage, Conversation } from "../_lib/data"
import { ChatMain } from "./chat-main"
import { ConversationList } from "./conversation-list"

interface ChatShellProps {
  conversations: Conversation[]
  messages: ChatMessage[]
  defaultConversationId: string
}

export function ChatShell({ conversations, messages, defaultConversationId }: Readonly<ChatShellProps>) {
  const [selectedId, setSelectedId] = useState(defaultConversationId)
  const [sheetOpen, setSheetOpen] = useState(false)

  const conversation = conversations.find((item) => item.id === selectedId)
  const conversationMessages = messages.filter((message) => message.conversationId === selectedId)

  function selectConversation(id: string) {
    setSelectedId(id)
    setSheetOpen(false)
  }

  return (
    <div className="flex h-full min-h-0 gap-4">
      <aside className="hidden w-72 shrink-0 lg:flex">
        <ConversationList conversations={conversations} selectedId={selectedId} onSelect={selectConversation} className="w-full" />
      </aside>

      <Sheet isOpen={sheetOpen} onOpenChange={setSheetOpen} side="left" className="w-72">
        <SheetHeader>
          <SheetTitle>대화 목록</SheetTitle>
        </SheetHeader>
        <ConversationList
          conversations={conversations}
          selectedId={selectedId}
          onSelect={selectConversation}
          className="min-h-0 flex-1 px-4 pb-4"
        />
      </Sheet>

      <div className="min-h-0 min-w-0 flex-1">
        <ChatMain
          key={selectedId}
          conversation={conversation}
          initialMessages={conversationMessages}
          onOpenConversationList={() => setSheetOpen(true)}
        />
      </div>
    </div>
  )
}
