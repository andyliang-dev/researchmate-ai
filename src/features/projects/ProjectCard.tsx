
import {
  ArrowUpRight,
  FileText,
  MessageSquare,
  NotebookPen,
  MoreHorizontal,
  Trash2,
} from 'lucide-react'

import type { ResearchProject } from './projects.types'

interface ProjectCardProps {
  project: ResearchProject
  documentCount: number
  onClick: () => void
  onEdit: () => void
  onDelete: () => void
  deleting?: boolean
}

export default function ProjectCard({
  project,
  documentCount,
  onClick,
  onEdit,
  onDelete,
  deleting = false,
}: ProjectCardProps) {
  return (
    <article
      className="project-card"
      data-color={project.color}
    >
      <div className="project-card__top">
        <div className="project-card__icon">
          <FileText size={21} strokeWidth={1.7} />
        </div>

        <div className="project-card__actions">
          <button
            type="button"
            className="project-card__menu"
            aria-label={`Edit ${project.name}`}
            title="Edit project"
            onClick={(event) => {
              event.stopPropagation()
              onEdit()
            }}
          >
            <MoreHorizontal size={19} />
          </button>

          <button
            type="button"
            className="project-card__menu project-card__delete"
            aria-label={`Delete ${project.name}`}
            title="Delete project"
            disabled={deleting}
            onClick={(event) => {
              event.stopPropagation()
              onDelete()
            }}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      <button
        type="button"
        className="project-card__main"
        onClick={onClick}
      >
        <div className="project-card__title-row">
          <h3 className="project-card__title">
            {project.name}
          </h3>

          <ArrowUpRight
            size={17}
            className="project-card__arrow"
          />
        </div>

        <p className="project-card__description">
          {project.description || 'No description provided.'}
        </p>
      </button>

      <div className="project-card__stats">
        <span>
          <FileText size={14} />
          {documentCount} documents
        </span>

        <span>
          <MessageSquare size={14} />
          {project.conversations.length} chats
        </span>

        <span>
          <NotebookPen size={14} />
          {project.notes.length} notes
        </span>
      </div>

      <div className="project-card__footer">
        <span>
          Updated{' '}
          {new Date(project.updatedAt).toLocaleDateString(
            'en-AU',
            {
              day: 'numeric',
              month: 'short',
            },
          )}
        </span>

        <span className="project-card__open">
          Open project
          <ArrowUpRight size={14} />
        </span>
      </div>
    </article>
  )
}


