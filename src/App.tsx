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

import { useAuth } from './features/auth/AuthContext'

import {
  createConversation as createCloudConversation,
  listConversations,
} from './services'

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

function loadLocalConversations(): ChatSession[] {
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

export default function App() {
  const { user, loading: authLoading } = useAuth()

  const [activeSection, setActiveSection] =
    useState<SidebarSection>('chat')

  const [documents, setDocuments] =
    useState<ResearchDocument[]>(loadDocuments)

  const [conversations, setConversations] =
    useState<ChatSession[]>([])

  const [activeChatId, setActiveChatId] =
    useState<string | null>(null)

  const [selectedProjectId, setSelectedProjectId] =
    useState<string | null>(null)

  const [openCreateProjectRequest, setOpenCreateProjectRequest] =
    useState(0)

  const [dataReady, setDataReady] = useState(false)

  // Load conversations when authentication changes.
  useEffect(() => {
    if (authLoading) return

    let cancelled = false

    async function loadData() {
      setDataReady(false)
      setActiveChatId(null)

      if (user) {
        try {
          const cloudConversations = await listConversations()

          if (cancelled) return

          setConversations(cloudConversations)
        } catch (error) {
          console.error('Failed to load conversations:', error)

          alert(
            'Could not load your conversations. Please refresh and try again.',
          )

          if (!cancelled) {
            setConversations([])
          }
        }
      } else {
        setConversations(loadLocalConversations())
      }

      if (!cancelled) {
        setDataReady(true)
      }
    }

    void loadData()

    return () => {
      cancelled = true
    }
  }, [user?.id, authLoading])

  // Persist documents locally.
  useEffect(() => {
    if (authLoading) return

    try {
      localStorage.setItem(
        DOCUMENTS_STORAGE_KEY,
        JSON.stringify(documents),
      )
    } catch (error) {
      console.error('Failed to save documents:', error)
    }
  }, [documents, authLoading])

  // Persist conversations locally when signed out.
  useEffect(() => {
    if (authLoading || !dataReady || user) return

    try {
      localStorage.setItem(
        CONVERSATIONS_STORAGE_KEY,
        JSON.stringify(conversations),
      )
    } catch (error) {
      console.error('Failed to save conversations:', error)
    }
  }, [conversations, authLoading, dataReady, user])

  // Create a conversation, optionally associated with a project.
  const createChat = async (
    projectId?: string | null,
  ): Promise<string> => {
    let conversation: ChatSession

    if (user) {
      conversation = await createCloudConversation(
        'New conversation',
        projectId ?? null,
      )
    } else {
      const now = new Date().toISOString()

      conversation = {
        id: crypto.randomUUID(),
        title: 'New conversation',
        createdAt: now,
        updatedAt: now,
        selectedPapers: [],
        messages: [],
        projectId: projectId ?? null,
      }
    }

    setConversations((current) => [
      conversation,
      ...current,
    ])

    setActiveChatId(conversation.id)
    setActiveSection('chat')

    return conversation.id
  }

  const handleNewChat = async () => {
    try {
      await createChat()
    } catch (error) {
      console.error('Failed to create conversation:', error)

      alert(
        'Could not create a new conversation. Please try again.',
      )
    }
  }

  const handleCreateProjectChat = async (projectId: string) => {
    try {
      await createChat(projectId)
    } catch (error) {
      console.error('Failed to create project conversation:', error)

      alert(
        'Could not create a conversation in this project. Please try again.',
      )
    }
  }

  const handleSelectChat = (chatId: string) => {
    setActiveSection('chat')
    setActiveChatId(chatId)
  }

  // Navigate between workspace sections.
  const handleNavigate = (section: SidebarSection) => {
    setActiveSection(section)

    // Clicking the main Projects heading should show the overview,
    // rather than reopening the previously selected project.
    if (section === 'projects') {
      setSelectedProjectId(null)
    }
  }

  // Open a specific project from the sidebar.
  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId)
    setActiveSection('projects')
  }

  // Open the create-project modal.
  const handleOpenCreateProject = () => {
    setActiveSection('projects')
    setSelectedProjectId(null)

    setOpenCreateProjectRequest(
      (current) => current + 1,
    )
  }

  // Clear the selected project when returning to the overview.
  const handleClearSelectedProject = () => {
    setSelectedProjectId(null)
  }

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeChatId,
  ) ?? null

  // Identify the project associated with the active conversation.
  // This allows the sidebar to automatically expand the correct project.
  const activeProjectIdForChat =
    activeConversation?.projectId ?? null

  const disableNewChat =
    activeConversation !== null &&
    activeConversation.messages.length === 0

  const activeChatTitle =
    activeSection === 'chat' &&
    activeConversation &&
    activeConversation.messages.length > 0
      ? activeConversation.title
      : undefined

  // Include ALL conversations, including project conversations.
  // Project chats appear both under their project and in Recent Chats.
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

  if (authLoading || !dataReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading ResearchMate...
      </div>
    )
  }

  return (
    <AppLayout
      activeSection={activeSection}
      activeChatTitle={activeChatTitle}
      activeProjectIdForChat={activeProjectIdForChat}
      disableNewChat={disableNewChat}
      onNavigate={handleNavigate}
      recentChats={recentChats}
      activeChatId={activeChatId ?? undefined}
      onNewChat={handleNewChat}
      onSelectChat={handleSelectChat}
      onSelectProject={handleSelectProject}
      onCreateProject={handleOpenCreateProject}
      onCreateProjectChat={handleCreateProjectChat}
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
          isAuthenticated={!!user}
        />
      )}

      {activeSection === 'documents' && (
        <Documents
          documents={documents}
          setDocuments={setDocuments}
        />
      )}

      {activeSection === 'projects' && (
        <Projects
          documents={documents}
          selectedProjectId={selectedProjectId}
          openCreateRequest={openCreateProjectRequest}
          onCreateChat={handleCreateProjectChat}
          onSelectChat={handleSelectChat}
          onClearSelectedProject={handleClearSelectedProject}
        />
      )}

      {activeSection === 'comparison' && (
        <Comparison documents={documents} />
      )}

      {activeSection === 'settings' && <Settings />}
    </AppLayout>
  )
}