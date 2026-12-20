
import { useState, type ReactNode } from 'react'

import AmbientBackground from './AmbientBackground'
import Sidebar, {
  type RecentChat,
  type SidebarSection,
} from './Sidebar'
import TopBar from './TopBar'

import AuthModal from '../../features/auth/AuthModal'
import { useAuth } from '../../features/auth/AuthContext'

import './app-layout.css'

export type BreadcrumbItem = {
  label: string
  href?: string
}

type AppLayoutProps = {
  children: ReactNode

  activeSection?: SidebarSection
  breadcrumbs?: BreadcrumbItem[]

  activeChatTitle?: string
  activeChatProjectTitle?: string
  disableNewChat?: boolean

  recentChats?: RecentChat[]
  activeChatId?: string

  projectNavigationVersion?: number
  activeProjectIdForChat?: string | null

  onNavigate?: (section: SidebarSection) => void
  onNewChat?: () => void
  onSelectChat?: (chatId: string) => void

  onSelectProject?: (projectId: string) => void
  onCreateProject?: () => void
  onCreateProjectChat?: (projectId: string) => void
  onDeleteProject?: (projectId: string) => Promise<void>

  onSearchClick?: () => void
  onHelpClick?: () => void
  onUploadClick?: () => void

  contentWidth?: 'focused' | 'wide' | 'full'
  backgroundVariant?: 'welcome' | 'workspace'
}

const sectionLabels: Record<SidebarSection, string> = {
  chat: 'Chats',
  documents: 'Documents',
  projects: 'Research Projects',
  comparison: 'Compare Papers',
  settings: 'Settings',
}

function AppLayout({
  children,
  activeSection = 'chat',
  breadcrumbs,
  activeChatTitle,
  activeChatProjectTitle,
  disableNewChat = false,
  recentChats = [],
  activeChatId,
  projectNavigationVersion = 0,
  activeProjectIdForChat = null,
  onNavigate,
  onNewChat,
  onSelectChat,
  onSelectProject,
  onCreateProject,
  onCreateProjectChat,
  onDeleteProject,
  onSearchClick,
  onHelpClick,
  onUploadClick,
  contentWidth = 'wide',
  backgroundVariant = 'workspace',
}: AppLayoutProps) {
  const { user, logout } = useAuth()

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] =
    useState(false)

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(
    () =>
      new URLSearchParams(window.location.search).get(
        'reset-password',
      ) === '1',
  )

  const currentBreadcrumbs = breadcrumbs ?? [
    { label: 'Workspace' },
    { label: sectionLabels[activeSection] },
    ...(activeSection === 'chat' && activeChatProjectTitle
      ? [{ label: activeChatProjectTitle }]
      : []),
    ...(activeSection === 'chat' && activeChatTitle
      ? [{ label: activeChatTitle }]
      : []),
  ]

  return (
    <div className="app-layout">
      <AmbientBackground variant={backgroundVariant} />

      <Sidebar
        activeSection={activeSection}
        recentChats={recentChats}
        activeChatId={activeChatId}
        disableNewChat={disableNewChat}
        isMobileOpen={isMobileSidebarOpen}
        accountEmail={user?.email ?? null}
        onAccountClick={() => setIsAuthModalOpen(true)}
        onSignOut={logout}
        onNavigate={onNavigate}
        onNewChat={onNewChat}
        onSelectChat={onSelectChat}
        onSelectProject={onSelectProject}
        onCreateProject={onCreateProject}
        onCreateProjectChat={onCreateProjectChat}
        onDeleteProject={onDeleteProject}
        onClose={() => setIsMobileSidebarOpen(false)}
        projectNavigationVersion={projectNavigationVersion}
        activeProjectIdForChat={activeProjectIdForChat}
      />

      <div className="app-layout__main">
        <TopBar
          breadcrumbs={currentBreadcrumbs}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
          onSearchClick={onSearchClick}
          onHelpClick={onHelpClick}
          onUploadClick={onUploadClick}
        />

        <main className="app-layout__content">
          <div
            key={activeSection}
            className="app-layout__content-inner"
            data-width={contentWidth}
          >
            {children}
          </div>
        </main>
      </div>

      <AuthModal
        open={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  )
}

export default AppLayout


