
import { useEffect, useState } from 'react'

import AppLayout from './components/layout/AppLayout'
import type {
  SidebarSection,
  RecentChat,
} from './components/layout/Sidebar'

import Chat from './features/chat/Chat'
import type { ChatSession } from './features/chat/chat.types'

import Documents from './features/documents/Documents'
import { initialDocuments } from './features/documents/documents.data'
import type { ResearchDocument } from './features/documents/documents.types'

import Projects from './features/projects/Projects'
import Comparison from './features/comparison/Comparison'
import Settings from './features/settings/Settings'

const DOCUMENTS_STORAGE_KEY = 'researchmate-documents'
const CONVERSATIONS_STORAGE_KEY = 'researchmate-conversations'

function loadDocuments(): ResearchDocument[] {
  try {
    const saved = localStorage.getItem(DOCUMENTS_STORAGE_KEY)

    if (!saved) return initialDocuments

    const parsed: unknown = JSON.parse(saved)

    return Array.isArray(parsed)
      ? parsed as ResearchDocument[]
      : initialDocuments
  } catch {
    return initialDocuments
  }
}

function loadConversations(): ChatSession[] {
  try {
    const saved = localStorage.getItem(CONVERSATIONS_STORAGE_KEY)

    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)

    return Array.isArray(parsed)
      ? parsed as ChatSession[]
      : []
  } catch {
    return []
  }
}

function createConversation(): ChatSession {
  const now = new Date().toISOString()

  return {
    id: crypto.randomUUID(),
    title: 'New conversation',
    createdAt: now,
    updatedAt: now,
    selectedPapers: ['paper-1', 'paper-2'],
    messages: [],
  }
}

export default function App() {
  const [activeSection, setActiveSection] =
    useState<SidebarSection>('chat')

  const [documents, setDocuments] =
    useState<ResearchDocument[]>(loadDocuments)

  const [conversations, setConversations] =
    useState<ChatSession[]>(loadConversations)

  const [activeChatId, setActiveChatId] =
    useState<string | null>(null)

  // Persist documents
  useEffect(() => {
    try {
      localStorage.setItem(
        DOCUMENTS_STORAGE_KEY,
        JSON.stringify(documents),
      )
    } catch (error) {
      console.error('Failed to save documents:', error)
    }
  }, [documents])

  // Persist conversations
  useEffect(() => {
    try {
      localStorage.setItem(
        CONVERSATIONS_STORAGE_KEY,
        JSON.stringify(conversations),
      )
    } catch (error) {
      console.error('Failed to save conversations:', error)
    }
  }, [conversations])

  // Create a conversation and return its ID immediately
  const createChat = () => {
    const conversation = createConversation()

    setConversations((current) => [
      conversation,
      ...current,
    ])

    setActiveChatId(conversation.id)

    return conversation.id
  }

  // Start a new chat from the sidebar
  const handleNewChat = () => {
    setActiveSection('chat')
    createChat()
  }

  // Open an existing conversation from the sidebar
  const handleSelectChat = (chatId: string) => {
    setActiveSection('chat')
    setActiveChatId(chatId)
  }

  // Current conversation
  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeChatId,
  ) ?? null

  // Disable new chat while the current conversation is empty
  const disableNewChat =
    activeConversation !== null &&
    activeConversation.messages.length === 0

  // Only show the conversation title after the first message
  const activeChatTitle =
    activeSection === 'chat' &&
    activeConversation &&
    activeConversation.messages.length > 0
      ? activeConversation.title
      : undefined

  // Sidebar conversation list
  const recentChats: RecentChat[] = [...conversations]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime(),
    )
    .map((conversation) => ({
      id: conversation.id,
      title: conversation.title,
    }))

  return (
    <AppLayout
      activeSection={activeSection}
      activeChatTitle={activeChatTitle}
      disableNewChat={disableNewChat}
      onNavigate={setActiveSection}
      recentChats={recentChats}
      activeChatId={activeChatId ?? undefined}
      onNewChat={handleNewChat}
      onSelectChat={handleSelectChat}
      contentWidth="wide"
      backgroundVariant="welcome"
    >
      {activeSection === 'chat' && (
        <Chat
          key={activeChatId ?? 'no-active-chat'}
          conversations={conversations}
          setConversations={setConversations}
          activeConversationId={activeChatId}
          onCreateChat={createChat}
        />
      )}

      {activeSection === 'documents' && (
        <Documents
          documents={documents}
          setDocuments={setDocuments}
        />
      )}

      {activeSection === 'projects' && (
        <Projects documents={documents} />
      )}

      {activeSection === 'comparison' && (
        <Comparison documents={documents} />
      )}

      {activeSection === 'settings' && <Settings />}
    </AppLayout>
  )
}
