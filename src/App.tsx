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
  deleteProject as deleteCloudProject,
} from './services'

const DOCUMENTS_STORAGE_KEY = 'researchmate-documents'
const CONVERSATIONS_STORAGE_KEY = 'researchmate-conversations'
const PROJECTS_STORAGE_KEY = 'researchmate-projects'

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

// Keep one version of each conversation, preferring the most recently
// updated version when duplicate IDs are encountered.
function deduplicateConversations(
  conversations: ChatSession[],
): ChatSession[] {
  const conversationMap = new Map<string, ChatSession>()

  for (const conversation of conversations) {
    const existing = conversationMap.get(conversation.id)

    if (!existing) {
      conversationMap.set(conversation.id, conversation)
      continue
    }

    const existingTime = new Date(
      existing.updatedAt || existing.createdAt,
    ).getTime()

    const incomingTime = new Date(
      conversation.updatedAt || conversation.createdAt,
    ).getTime()

    if (
      !Number.isFinite(existingTime) ||
      incomingTime >= existingTime
    ) {
      conversationMap.set(conversation.id, conversation)
    }
  }

  return Array.from(conversationMap.values())
}

// Sort conversations by most recent activity.
function sortConversations(
  conversations: ChatSession[],
): ChatSession[] {
  return [...conversations].sort((a, b) => {
    const aTime = new Date(
      a.updatedAt || a.createdAt,
    ).getTime()

    const bTime = new Date(
      b.updatedAt || b.createdAt,
    ).getTime()

    return (
      (Number.isFinite(bTime) ? bTime : 0) -
      (Number.isFinite(aTime) ? aTime : 0)
    )
  })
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

  // Tracks explicit conversation-opening events.
  const [conversationOpenVersion, setConversationOpenVersion] =
    useState(0)

  const [selectedProjectId, setSelectedProjectId] =
    useState<string | null>(null)

  const [pendingProjectId, setPendingProjectId] =
    useState<string | null>(null)

  const [openCreateProjectRequest, setOpenCreateProjectRequest] =
    useState(0)

  const [projectNavigationVersion, setProjectNavigationVersion] =
    useState(0)

  const [dataReady, setDataReady] = useState(false)

  // Refresh the sidebar and Projects page project lists.
  const refreshProjectNavigation = () => {
    setProjectNavigationVersion((current) => current + 1)
  }

  // Keep locally stored project conversations synchronized.
  const updateLocalProjectConversation = (
    projectId: string | null | undefined,
    conversation: ChatSession,
  ) => {
    if (!projectId || user) return

    try {
      const saved = localStorage.getItem(PROJECTS_STORAGE_KEY)

      if (!saved) return

      const projects = JSON.parse(saved)

      if (!Array.isArray(projects)) return

      const updatedProjects = projects.map((project) => {
        if (project.id !== projectId) return project

        const existingConversations = Array.isArray(project.conversations)
          ? project.conversations
          : []

        const updatedConversations = [
          conversation,
          ...existingConversations.filter(
            (item: ChatSession) => item.id !== conversation.id,
          ),
        ]

        return {
          ...project,
          conversations: updatedConversations,
          updatedAt: new Date().toISOString(),
        }
      })

      localStorage.setItem(
        PROJECTS_STORAGE_KEY,
        JSON.stringify(updatedProjects),
      )
    } catch (error) {
      console.error('Failed to update local project conversation:', error)
    }
  }

  // Load conversations when authentication changes.
  useEffect(() => {
    if (authLoading) return

    let cancelled = false

    async function loadData() {
      setDataReady(false)
      setActiveChatId(null)
      setPendingProjectId(null)

      if (user) {
        try {
          const cloudConversations = await listConversations()

          if (cancelled) return

          setConversations(
            deduplicateConversations(cloudConversations),
          )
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
        setConversations(
          deduplicateConversations(loadLocalConversations()),
        )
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
        JSON.stringify(
          deduplicateConversations(conversations),
        ),
      )
    } catch (error) {
      console.error('Failed to save conversations:', error)
    }
  }, [conversations, authLoading, dataReady, user])

  // Create a conversation only when the user sends their first message.
  const createChat = async (
    projectId?: string | null,
  ): Promise<ChatSession> => {
    const targetProjectId = projectId ?? pendingProjectId

    let conversation: ChatSession

    if (user) {
      conversation = await createCloudConversation(
        'New conversation',
        targetProjectId,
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
        projectId: targetProjectId,
      }
    }

    setConversations((current) =>
      deduplicateConversations([
        conversation,
        ...current,
      ]),
    )

    setActiveChatId(conversation.id)
    setActiveSection('chat')
    setPendingProjectId(null)

    return conversation
  }

  // Called whenever a conversation receives a new message.
  const handleConversationUpdated = (
    conversation: ChatSession,
  ) => {
    setConversations((current) =>
      deduplicateConversations([
        conversation,
        ...current,
      ]),
    )

    // Keep signed-out project conversations synchronized.
    if (conversation.projectId && !user) {
      updateLocalProjectConversation(
        conversation.projectId,
        conversation,
      )
    }

    refreshProjectNavigation()
  }

  // Start a normal empty chat without creating a database record.
  const handleNewChat = () => {
    setPendingProjectId(null)
    setActiveChatId(null)
    setActiveSection('chat')
  }

  // Start an empty chat associated with a project.
  const handleCreateProjectChat = (projectId: string) => {
    setPendingProjectId(projectId)
    setActiveChatId(null)
    setActiveSection('chat')
  }

  // Open a conversation and record the navigation event.
  const handleSelectChat = (chatId: string) => {
    setPendingProjectId(null)
    setActiveSection('chat')
    setActiveChatId(chatId)

    setConversationOpenVersion((version) => version + 1)
  }

  // Navigate between workspace sections.
  const handleNavigate = (section: SidebarSection) => {
    setActiveSection(section)

    if (section === 'projects') {
      setSelectedProjectId(null)
    }
  }

  // Open a specific project from the sidebar.
  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId)
    setActiveSection('projects')
  }

  // Delete a project and refresh project navigation everywhere.
  const handleDeleteProject = async (projectId: string) => {
    if (user) {
      await deleteCloudProject(projectId)
    } else {
      try {
        const saved = localStorage.getItem(PROJECTS_STORAGE_KEY)
        const projects = saved ? JSON.parse(saved) : []

        if (Array.isArray(projects)) {
          localStorage.setItem(
            PROJECTS_STORAGE_KEY,
            JSON.stringify(
              projects.filter((project) => project.id !== projectId),
            ),
          )
        }
      } catch (error) {
        console.error('Failed to delete local project:', error)
        throw error
      }
    }

    if (selectedProjectId === projectId) {
      setSelectedProjectId(null)
      setActiveSection('projects')
    }

    setPendingProjectId((current) =>
      current === projectId ? null : current,
    )

    refreshProjectNavigation()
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

  // Reset the create-project request after Projects handles it.
  const handleCreateProjectRequestHandled = () => {
    setOpenCreateProjectRequest(0)
  }

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeChatId,
  ) ?? null

  const activeProjectIdForChat =
    activeConversation?.projectId ?? pendingProjectId

  const disableNewChat =
    activeConversation !== null &&
    activeConversation.messages.length === 0

  const activeChatTitle =
    activeSection === 'chat' &&
    activeConversation &&
    activeConversation.messages.length > 0
      ? activeConversation.title
      : undefined

  // Show all conversations, including project conversations.
  // Each conversation appears once, sorted by latest activity.
  const recentChats: RecentChat[] = sortConversations(
    deduplicateConversations(conversations),
  )
    .filter((conversation) => conversation.messages.length > 0)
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
      activeChatProjectTitle={undefined}
      activeChatId={activeChatId ?? undefined}
      activeProjectIdForChat={activeProjectIdForChat}
      projectNavigationVersion={projectNavigationVersion}
      disableNewChat={disableNewChat}
      onNavigate={handleNavigate}
      recentChats={recentChats}
      onNewChat={handleNewChat}
      onSelectChat={handleSelectChat}
      onSelectProject={handleSelectProject}
      onCreateProject={handleOpenCreateProject}
      onCreateProjectChat={handleCreateProjectChat}
      onDeleteProject={handleDeleteProject}
      contentWidth="wide"
      backgroundVariant="welcome"
    >
      {activeSection === 'chat' && (
        <Chat
          conversations={conversations}
          setConversations={setConversations}
          activeConversationId={activeChatId}
          conversationOpenVersion={conversationOpenVersion}
          onCreateChat={() => createChat(pendingProjectId)}
          onConversationUpdated={handleConversationUpdated}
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
          projectNavigationVersion={projectNavigationVersion}
          openCreateRequest={openCreateProjectRequest}
          onCreateChat={handleCreateProjectChat}
          onSelectChat={handleSelectChat}
          onClearSelectedProject={handleClearSelectedProject}
          onCreateRequestHandled={handleCreateProjectRequestHandled}
          onProjectCreated={refreshProjectNavigation}
          onDeleteProject={handleDeleteProject}
        />
      )}

      {activeSection === 'comparison' && (
        <Comparison documents={documents} />
      )}

      {activeSection === 'settings' && <Settings />}
    </AppLayout>
  )
}