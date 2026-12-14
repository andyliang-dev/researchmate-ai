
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
  disableNewChat?: boolean

  recentChats?: RecentChat[]
  activeChatId?: string

  onNavigate?: (section: SidebarSection) => void
  onNewChat?: () => void
  onSelectChat?: (chatId: string) => void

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
  disableNewChat = false,
  recentChats = [],
  activeChatId,
  onNavigate,
  onNewChat,
  onSelectChat,
  onSearchClick,
  onHelpClick,
  onUploadClick,
  contentWidth = 'wide',
  backgroundVariant = 'workspace',
}: AppLayoutProps) {
  const { user, logout } = useAuth()

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(
    () => new URLSearchParams(window.location.search).get('reset-password') === '1',
  )

  const currentBreadcrumbs = breadcrumbs ?? [
    { label: 'Workspace' },
    { label: sectionLabels[activeSection] },
    ...(activeSection === 'chat' && activeChatTitle
      ? [{ label: activeChatTitle }]
      : []),
  ]

  const openMobileSidebar = () => {
    setIsMobileSidebarOpen(true)
  }

  const closeMobileSidebar = () => {
    setIsMobileSidebarOpen(false)
  }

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
        onClose={closeMobileSidebar}
      />

      <div className="app-layout__main">
        <TopBar
          breadcrumbs={currentBreadcrumbs}
          onMenuClick={openMobileSidebar}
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
