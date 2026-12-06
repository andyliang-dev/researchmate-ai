import {
  ArrowRight,
  FileText,
  MessageSquare,
  NotebookPen,
  Target,
  Clock3,
} from 'lucide-react'

import type { ResearchDocument } from '../documents/documents.types'

import type {
  ProjectTab,
  ResearchProject,
} from './projects.types'

interface ProjectOverviewProps {
  project: ResearchProject
  documents: ResearchDocument[]
  onUpdateObjective: (objective: string) => void
  onNavigate: (tab: ProjectTab) => void
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function ProjectOverview({
  project,
  documents,
  onUpdateObjective,
  onNavigate,
}: ProjectOverviewProps) {
  return (
    <div className="project-overview">
      <section className="project-section">
        <div className="project-section__heading">
          <div>
            <h2>Research objective</h2>
            <p>The main goal of this research project.</p>
          </div>

          <Target size={19} />
        </div>

        <textarea
          className="project-objective"
          value={project.objective}
          placeholder="Describe what you want to investigate, understand or discover..."
          onChange={(event) =>
            onUpdateObjective(event.target.value)
          }
          rows={4}
        />

        <span className="project-inline-hint">
          Changes are stored in this local prototype.
        </span>
      </section>

      <section className="project-section">
        <div className="project-section__heading">
          <div>
            <h2>Research materials</h2>
            <p>Documents associated with this project.</p>
          </div>

          <button
            type="button"
            className="project-text-button"
            onClick={() => onNavigate('documents')}
          >
            View all
            <ArrowRight size={15} />
          </button>
        </div>

        {documents.length > 0 ? (
          <div className="project-overview__document-list">
            {documents.slice(0, 3).map((document) => (
              <div
                key={document.id}
                className="project-overview__document"
              >
                <div className="project-document-icon">
                  <FileText size={18} />
                </div>

                <div className="project-overview__document-info">
                  <strong>{document.title}</strong>
                  <span>
                    {document.authors.slice(0, 2).join(', ')}
                    {document.authors.length > 2 ? ' et al.' : ''}
                    {' · '}
                    {document.year}
                  </span>
                </div>

                <span
                  className="project-status"
                  data-status={document.status}
                >
                  {document.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="project-empty-state">
            <FileText size={23} />
            <strong>No documents yet</strong>
            <span>Add research papers to this project.</span>
            <button
              type="button"
              className="project-text-button"
              onClick={() => onNavigate('documents')}
            >
              Add documents
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </section>

      <section className="project-overview__bottom-grid">
        <button
          type="button"
          className="project-overview__quick-card"
          onClick={() => onNavigate('chats')}
        >
          <div className="project-overview__quick-icon">
            <MessageSquare size={19} />
          </div>

          <strong>
            {project.conversations.length} conversations
          </strong>

          <span>Continue exploring your research</span>

          <ArrowRight size={16} />
        </button>

        <button
          type="button"
          className="project-overview__quick-card"
          onClick={() => onNavigate('notes')}
        >
          <div className="project-overview__quick-icon">
            <NotebookPen size={19} />
          </div>

          <strong>{project.notes.length} research notes</strong>

          <span>Review your ideas and observations</span>

          <ArrowRight size={16} />
        </button>
      </section>

      <section className="project-section project-overview__metadata">
        <div className="project-section__heading">
          <div>
            <h2>Project information</h2>
            <p>Basic details about this workspace.</p>
          </div>
          <Clock3 size={18} />
        </div>

        <div className="project-metadata-row">
          <span>Created</span>
          <strong>{formatDate(project.createdAt)}</strong>
        </div>

        <div className="project-metadata-row">
          <span>Last updated</span>
          <strong>{formatDate(project.updatedAt)}</strong>
        </div>
      </section>
    </div>
  )
}