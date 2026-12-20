
import { useEffect, useState } from 'react'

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
  ChevronDown,
  ChevronRight,
  Trash2,
} from 'lucide-react'

import { listProjects } from '../../services'

import type {
  ResearchProject,
} from '../../features/projects/projects.types'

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

  onSelectProject?: (projectId: string) => void
  onCreateProject?: () => void
  onCreateProjectChat?: (projectId: string) => void
  onDeleteProject?: (projectId: string) => Promise<void>

  onClose?: () => void

  projectNavigationVersion?: number
  activeProjectIdForChat?: string | null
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
    id: 'comparison',
    label: 'Compare Papers',
    icon: GitCompareArrows,
  },
] as const

function loadLocalProjects(): ResearchProject[] {
  try {
    const saved = localStorage.getItem('researchmate-projects')

    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)

    return Array.isArray(parsed)
      ? parsed as ResearchProject[]
      : []
  } catch {
    return []
  }
}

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
  onSelectProject,
  onCreateProject,
  onCreateProjectChat,
  onDeleteProject,
  onClose,
  projectNavigationVersion = 0,
  activeProjectIdForChat = null,
}: SidebarProps) {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)

  const [projects, setProjects] = useState<ResearchProject[]>([])

  const [expandedProjects, setExpandedProjects] = useState<string[]>([])

  const [isProjectsCollapsed, setIsProjectsCollapsed] = useState(false)
  const [isRecentChatsCollapsed, setIsRecentChatsCollapsed] = useState(false)

  // Load projects using the existing conversation-loading behaviour.
  useEffect(() => {
    let cancelled = false

    async function loadSidebarProjects() {
      if (accountEmail) {
        try {
          const result = await listProjects()

          if (!cancelled) {
            setProjects(result)
          }
        } catch (error) {
          console.error('Could not load sidebar projects:', error)

          if (!cancelled) {
            setProjects([])
          }
        }
      } else {
        if (!cancelled) {
          setProjects(loadLocalProjects())
        }
      }
    }

    void loadSidebarProjects()

    return () => {
      cancelled = true
    }
  }, [accountEmail, activeSection, projectNavigationVersion])

  // Automatically expand the project containing the active chat.
  useEffect(() => {
    if (!activeProjectIdForChat) return

    setExpandedProjects((current) =>
      current.includes(activeProjectIdForChat)
        ? current
        : [...current, activeProjectIdForChat],
    )
  }, [activeProjectIdForChat])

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

  const handleSelectProject = (projectId: string) => {
    onSelectProject?.(projectId)
    onClose?.()
  }

  const handleCreateProjectChat = (projectId: string) => {
    setExpandedProjects((current) =>
      current.includes(projectId)
        ? current
        : [...current, projectId],
    )

    onCreateProjectChat?.(projectId)
    onClose?.()
  }

  const toggleProject = (projectId: string) => {
    setExpandedProjects((current) =>
      current.includes(projectId)
        ? current.filter((id) => id !== projectId)
        : [...current, projectId],
    )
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
        {/* Header */}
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

        {/* Main navigation - stays stationary */}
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
                      title="New chat"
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

        {/* Scrollable middle content */}
        <div className="sidebar__content">

          {/* Projects */}
          <section className="sidebar__projects">
            <div className="sidebar__projects-header">
              <button
                type="button"
                className="sidebar__projects-heading"
                onClick={() => handleNavigate('projects')}
                data-active={activeSection === 'projects'}
              >
                <Folder size={15} />
                <span>PROJECTS</span>
              </button>

              <div className="sidebar__section-actions">
                <button
                  type="button"
                  className="sidebar__icon-button sidebar__collapse-button"
                  aria-label={
                    isProjectsCollapsed
                      ? 'Expand projects'
                      : 'Collapse projects'
                  }
                  aria-expanded={!isProjectsCollapsed}
                  title={
                    isProjectsCollapsed
                      ? 'Expand projects'
                      : 'Collapse projects'
                  }
                  onClick={() =>
                    setIsProjectsCollapsed((current) => !current)
                  }
                >
                  {isProjectsCollapsed ? (
                    <ChevronRight size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </button>

                <button
                  type="button"
                  className="sidebar__icon-button"
                  aria-label="Create a project"
                  title="Create project"
                  onClick={onCreateProject}
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>

            {!isProjectsCollapsed && (
              <div className="sidebar__project-list">
                {projects.length > 0 ? (
                  projects.map((project) => {
                    const isExpanded = expandedProjects.includes(project.id)

                    const displayedConversations = [...project.conversations]
                      .sort(
                        (a, b) =>
                          new Date(b.updatedAt).getTime() -
                          new Date(a.updatedAt).getTime(),
                      )

                    return (
                      <div
                        className="sidebar__project-group"
                        key={project.id}
                      >
                        <div className="sidebar__project-row">
                          <button
                            type="button"
                            className="sidebar__project-toggle"
                            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${project.name}`}
                            aria-expanded={isExpanded}
                            onClick={() => toggleProject(project.id)}
                          >
                            {isExpanded ? (
                              <ChevronDown size={14} />
                            ) : (
                              <ChevronUp
                                size={14}
                                className="sidebar__project-chevron-closed"
                              />
                            )}
                          </button>

                          <button
                            type="button"
                            className="sidebar__project-name"
                            title={project.name}
                            onClick={() =>
                              handleSelectProject(project.id)
                            }
                          >
                            <Folder size={15} />
                            <span>{project.name}</span>
                          </button>

                          <button
                            type="button"
                            className="sidebar__project-add-chat"
                            aria-label={`New chat in ${project.name}`}
                            title="New chat in project"
                            onClick={() =>
                              handleCreateProjectChat(project.id)
                            }
                          >
                            <Plus size={15} />
                          </button>

                          <button
                            type="button"
                            className="sidebar__project-delete"
                            aria-label={`Delete ${project.name}`}
                            title="Delete project"
                            onClick={() => {
                              const confirmed = window.confirm(
                                `Delete "${project.name}"? Your original documents will not be deleted.`,
                              )
                              if (confirmed) {
                                void onDeleteProject?.(project.id).catch((error) => {
                                  console.error('Failed to delete sidebar project:', error)
                                  window.alert('Could not delete the project. Please try again.')
                                })
                              }
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="sidebar__project-chats">
                            {displayedConversations.length > 0 ? (
                              displayedConversations.map((conversation) => (
                                <button
                                  key={conversation.id}
                                  type="button"
                                  className="sidebar__project-chat"
                                  data-active={
                                    activeChatId === conversation.id
                                  }
                                  aria-current={
                                    activeChatId === conversation.id
                                      ? 'page'
                                      : undefined
                                  }
                                  onClick={() =>
                                    handleSelectChat(conversation.id)
                                  }
                                  title={conversation.title}
                                >
                                  <MessageSquare size={14} />
                                  <span>{conversation.title}</span>
                                </button>
                              ))
                            ) : (
                              <p className="sidebar__project-empty">
                                No conversations yet
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })
                ) : (
                  <p className="sidebar__empty-state sidebar__projects-empty">
                    No projects yet.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Recent Chats */}
          <section className="sidebar__recent">
            <div className="sidebar__recent-header">
              <p className="sidebar__section-label">
                RECENT CHATS
              </p>

              <button
                type="button"
                className="sidebar__icon-button sidebar__collapse-button"
                aria-label={
                  isRecentChatsCollapsed
                    ? 'Expand recent chats'
                    : 'Collapse recent chats'
                }
                aria-expanded={!isRecentChatsCollapsed}
                title={
                  isRecentChatsCollapsed
                    ? 'Expand recent chats'
                    : 'Collapse recent chats'
                }
                onClick={() =>
                  setIsRecentChatsCollapsed((current) => !current)
                }
              >
                {isRecentChatsCollapsed ? (
                  <ChevronRight size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </button>
            </div>

            {!isRecentChatsCollapsed && (
              <div className="sidebar__recent-list">
                {recentChats.length > 0 ? (
                  recentChats.map((chat) => (
                    <button
                      key={chat.id}
                      type="button"
                      className="sidebar__chat-item"
                      data-active={activeChatId === chat.id}
                      aria-current={
                        activeChatId === chat.id ? 'page' : undefined
                      }
                      onClick={() => handleSelectChat(chat.id)}
                      title={chat.title}
                      disabled={!onSelectChat}
                    >
                      <MessageSquare size={16} strokeWidth={1.7} />
                      <span>{chat.title}</span>
                    </button>
                  ))
                ) : (
                  <p className="sidebar__empty-state">
                    Your recent conversations will appear here.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Footer - stays stationary */}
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

          {accountEmail ? (
            <div className="sidebar__account">
              <button
                type="button"
                className="sidebar__profile sidebar__profile-button"
                onClick={() =>
                  setIsAccountMenuOpen((open) => !open)
                }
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
                    isAccountMenuOpen
                      ? ''
                      : 'sidebar__account-chevron--closed'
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


