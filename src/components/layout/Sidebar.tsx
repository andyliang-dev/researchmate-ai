
import { useState } from 'react'

import {
  BrainCircuit,
  MessageSquare,
  Library,
  Folder,
  GitCompareArrows,
  Plus,
  Settings,
  UserRound,
  X,
  LogOut,
  ChevronUp,
} from 'lucide-react'

import './sidebar.css'

export type SidebarSection =
  | 'chat'
  | 'documents'
  | 'projects'
  | 'comparison'
  | 'settings'

export type RecentChat = {
  id: string
  title: string
}

type SidebarProps = {
  activeSection?: SidebarSection
  recentChats?: RecentChat[]
  activeChatId?: string
  disableNewChat?: boolean
  isMobileOpen?: boolean

  accountEmail?: string | null
  onAccountClick?: () => void
  onSignOut?: () => void

  onNavigate?: (section: SidebarSection) => void
  onNewChat?: () => void
  onSelectChat?: (chatId: string) => void
  onClose?: () => void
}

const navigationItems = [
  {
    id: 'chat',
    label: 'Chats',
    icon: MessageSquare,
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: Library,
  },
  {
    id: 'projects',
    label: 'Research Projects',
    icon: Folder,
  },
  {
    id: 'comparison',
    label: 'Compare Papers',
    icon: GitCompareArrows,
  },
] as const

function Sidebar({
  activeSection = 'chat',
  recentChats = [],
  activeChatId,
  disableNewChat = false,
  isMobileOpen = false,
  accountEmail,
  onAccountClick,
  onSignOut,
  onNavigate,
  onNewChat,
  onSelectChat,
  onClose,
}: SidebarProps) {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)

  const handleNavigate = (section: SidebarSection) => {
    onNavigate?.(section)
    onClose?.()
  }

  const handleNewChat = () => {
    if (disableNewChat) return

    onNewChat?.()
    handleNavigate('chat')
  }

  const handleSelectChat = (chatId: string) => {
    onSelectChat?.(chatId)
    handleNavigate('chat')
  }

  const handleSignOut = () => {
    setIsAccountMenuOpen(false)
    onSignOut?.()
  }

  return (
    <>
      <button
        className={`sidebar-backdrop ${
          isMobileOpen ? 'sidebar-backdrop--visible' : ''
        }`}
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        tabIndex={isMobileOpen ? 0 : -1}
      />

      <aside
        className="sidebar"
        data-open={isMobileOpen}
        aria-label="Main navigation"
        aria-hidden={!isMobileOpen && undefined}
      >
        {/* Brand */}
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <div className="sidebar__brand-icon">
              <BrainCircuit size={21} strokeWidth={1.8} />
            </div>

            <span className="sidebar__brand-name">
              ResearchMate
            </span>
          </div>

          <button
            className="sidebar__mobile-close"
            type="button"
            aria-label="Close sidebar"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        {/* Main navigation */}
        <nav className="sidebar__navigation">
          <p className="sidebar__section-label">
            WORKSPACE
          </p>

          <div className="sidebar__nav-items">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const isActive = activeSection === item.id

              if (item.id === 'chat') {
                return (
                  <div
                    key={item.id}
                    className="sidebar__chat-nav-row"
                  >
                    <button
                      type="button"
                      className="sidebar__nav-item"
                      data-active={isActive}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleNavigate('chat')}
                    >
                      <Icon size={18} strokeWidth={1.8} />
                      <span>{item.label}</span>
                    </button>

                    <button
                      type="button"
                      className="sidebar__new-chat-button"
                      aria-label="Start a new chat"
                      title={
                        disableNewChat
                          ? 'You are already in a new chat'
                          : 'New chat'
                      }
                      onClick={handleNewChat}
                      disabled={disableNewChat}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                )
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  className="sidebar__nav-item"
                  data-active={isActive}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavigate(item.id)}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
        </nav>

        {/* Recent conversations */}
        <section className="sidebar__recent">
          <div className="sidebar__recent-header">
            <p className="sidebar__section-label">
              RECENT CHATS
            </p>
          </div>

          <div className="sidebar__recent-list">
            {recentChats.length > 0 ? (
              recentChats.map((chat) => {
                const isActive = activeChatId === chat.id

                return (
                  <button
                    key={chat.id}
                    type="button"
                    className="sidebar__chat-item"
                    data-active={isActive}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectChat(chat.id)}
                    disabled={!onSelectChat}
                    title={chat.title}
                  >
                    <MessageSquare size={16} strokeWidth={1.7} />
                    <span>{chat.title}</span>
                  </button>
                )
              })
            ) : (
              <p className="sidebar__empty-state">
                Your recent conversations will appear here.
              </p>
            )}
          </div>
        </section>

        {/* Bottom navigation */}
        <div className="sidebar__footer">
          <button
            type="button"
            className="sidebar__nav-item"
            data-active={activeSection === 'settings'}
            aria-current={
              activeSection === 'settings' ? 'page' : undefined
            }
            onClick={() => handleNavigate('settings')}
          >
            <Settings size={18} strokeWidth={1.8} />
            <span>Settings</span>
          </button>

          {/* User profile */}
          {accountEmail ? (
            <div className="sidebar__account">
              <button
                type="button"
                className="sidebar__profile sidebar__profile-button"
                onClick={() => setIsAccountMenuOpen((open) => !open)}
                aria-expanded={isAccountMenuOpen}
                aria-haspopup="true"
              >
                <div className="sidebar__avatar">
                  <UserRound size={18} />
                </div>

                <div className="sidebar__profile-info">
                  <span className="sidebar__profile-name">
                    {accountEmail}
                  </span>

                  <span className="sidebar__profile-caption">
                    Signed in
                  </span>
                </div>

                <ChevronUp
                  className={`sidebar__account-chevron ${
                    isAccountMenuOpen ? '' : 'sidebar__account-chevron--closed'
                  }`}
                  size={16}
                />
              </button>

              {isAccountMenuOpen && (
                <div className="sidebar__account-menu">
                  <div className="sidebar__account-menu-header">
                    <span>Signed in as</span>
                    <strong>{accountEmail}</strong>
                  </div>

                  <button
                    type="button"
                    className="sidebar__sign-out-button"
                    onClick={handleSignOut}
                  >
                    <LogOut size={16} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="sidebar__profile sidebar__profile-button"
              onClick={onAccountClick}
            >
              <div className="sidebar__avatar">
                <UserRound size={18} />
              </div>

              <div className="sidebar__profile-info">
                <span className="sidebar__profile-name">
                  Your Account
                </span>

                <span className="sidebar__profile-caption">
                  Sign in to sync your research
                </span>
              </div>
            </button>
          )}
        </div>
      </aside>
    </>
  )
}

export default Sidebar
