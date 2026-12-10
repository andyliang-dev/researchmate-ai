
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

function AppLayout({
  children,
  activeSection = 'chat',
  breadcrumbs = [{ label: 'Workspace' }, { label: 'New Chat' }],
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
  const { user } = useAuth()

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)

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
        isMobileOpen={isMobileSidebarOpen}
        accountEmail={user?.email ?? null}
        onAccountClick={() => setIsAuthModalOpen(true)}
        onNavigate={onNavigate}
        onNewChat={onNewChat}
        onSelectChat={onSelectChat}
        onClose={closeMobileSidebar}
      />

      <div className="app-layout__main">
        <TopBar
          breadcrumbs={breadcrumbs}
          onMenuClick={openMobileSidebar}
          onSearchClick={onSearchClick}
          onHelpClick={onHelpClick}
          onUploadClick={onUploadClick}
        />

        <main className="app-layout__content">
          <div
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
