
import { useState } from 'react'

import {
  ArrowLeft,
  FileText,
  MessageSquare,
  NotebookPen,
  LayoutDashboard,
  Trash2,
} from 'lucide-react'

import type { ResearchDocument } from '../documents/documents.types'

import type {
  ProjectTab,
  ResearchProject,
} from './projects.types'

import ProjectOverview from './ProjectOverview'
import ProjectDocuments from './ProjectDocuments'
import ProjectChats from './ProjectChats'
import ProjectNotes from './ProjectNotes'

interface ProjectWorkspaceProps {
  project: ResearchProject
  documents: ResearchDocument[]

  onBack: () => void
  onEdit: () => void

  onAddDocument: (documentId: string) => void
  onRemoveDocument: (documentId: string) => void

  onUpdateObjective: (objective: string) => void

  onUpdateNotes: (
    notes: ResearchProject['notes'],
  ) => void

  onCreateChat: (projectId: string) => void
  onSelectChat: (chatId: string) => void
  onDelete: () => void
  deleting?: boolean
}

const tabs: {
  id: ProjectTab
  label: string
  icon: typeof LayoutDashboard
}[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: FileText,
  },
  {
    id: 'chats',
    label: 'Chats',
    icon: MessageSquare,
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: NotebookPen,
  },
]

export default function ProjectWorkspace({
  project,
  documents,
  onBack,
  onEdit,
  onAddDocument,
  onRemoveDocument,
  onUpdateObjective,
  onUpdateNotes,
  onCreateChat,
  onSelectChat,
  onDelete,
  deleting = false,
}: ProjectWorkspaceProps) {
  const [activeTab, setActiveTab] =
    useState<ProjectTab>('overview')

  const projectDocuments = documents.filter((document) =>
    project.documentIds.includes(document.id),
  )

  return (
    <div className="project-workspace">
      <button
        type="button"
        className="project-back-button"
        onClick={onBack}
      >
        <ArrowLeft size={16} />
        All projects
      </button>

      <header className="project-workspace__header">
        <div className="project-workspace__identity">
          <div
            className="project-workspace__icon"
            data-color={project.color}
          >
            <FileText size={23} />
          </div>

          <div className="project-workspace__title-group">
            <div className="project-workspace__eyebrow">
              RESEARCH PROJECT
            </div>

            <h1>{project.name}</h1>

            <p>
              {project.description ||
                'Your dedicated research workspace.'}
            </p>
          </div>
        </div>

        <div className="project-workspace__actions">
          <button
            type="button"
            className="project-button project-button--secondary"
            onClick={onEdit}
          >
            Edit project
          </button>

          <button
            type="button"
            className="project-button project-button--danger"
            onClick={onDelete}
            disabled={deleting}
          >
            <Trash2 size={16} />
            {deleting ? 'Deleting…' : 'Delete project'}
          </button>
        </div>
      </header>

      <div className="project-workspace__stats">
        <div>
          <FileText size={16} />
          <strong>{projectDocuments.length}</strong>
          <span>Documents</span>
        </div>

        <div>
          <MessageSquare size={16} />
          <strong>{project.conversations.length}</strong>
          <span>Conversations</span>
        </div>

        <div>
          <NotebookPen size={16} />
          <strong>{project.notes.length}</strong>
          <span>Notes</span>
        </div>
      </div>

      <nav
        className="project-tabs"
        aria-label="Project sections"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              className="project-tab"
              data-active={isActive}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveTab(tab.id)}
              style={
                isActive
                  ? { color: '#b5a7ff' }
                  : undefined
              }
            >
              <Icon size={16} />
              {tab.label}
            </button>
          )
        })}
      </nav>

      <div className="project-workspace__content">
        {activeTab === 'overview' && (
          <ProjectOverview
            project={project}
            documents={projectDocuments}
            onUpdateObjective={onUpdateObjective}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'documents' && (
          <ProjectDocuments
            documents={projectDocuments}
            allDocuments={documents}
            onAddDocument={onAddDocument}
            onRemoveDocument={onRemoveDocument}
          />
        )}

        {activeTab === 'chats' && (
          <ProjectChats
            projectId={project.id}
            conversations={project.conversations}
            onCreateChat={onCreateChat}
            onSelectChat={onSelectChat}
          />
        )}

        {activeTab === 'notes' && (
          <ProjectNotes
            notes={project.notes}
            onUpdate={onUpdateNotes}
          />
        )}
      </div>
    </div>
  )
}


