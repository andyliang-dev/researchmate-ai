import {
  ArrowRight,
  FileText,
  FlaskConical,
  GitCompareArrows,
  Search,
} from 'lucide-react'
import type { ResearchAction } from './chat.types'

interface ResearchActionsProps {
  actions: ResearchAction[]
  onSelect: (prompt: string) => void
}

const iconMap = {
  'file-text': FileText,
  'flask-conical': FlaskConical,
  search: Search,
  'git-compare-arrows': GitCompareArrows,
}

export function ResearchActions({
  actions,
  onSelect,
}: ResearchActionsProps) {
  return (
    <section className="chat-research-actions">
      <div className="chat-section-heading">
        <span>Research tools</span>
        <span className="chat-section-heading__muted">
          Explore your papers
        </span>
      </div>

      <div className="chat-research-actions__grid">
        {actions.map((action) => {
          const Icon =
            iconMap[action.icon as keyof typeof iconMap] ?? FileText

          return (
            <button
              key={action.id}
              className="chat-action-card"
              onClick={() => onSelect(action.prompt)}
            >
              <div className="chat-action-card__icon">
                <Icon size={18} />
              </div>

              <div className="chat-action-card__content">
                <span>{action.label}</span>
                <small>{action.description}</small>
              </div>

              <ArrowRight
                size={15}
                className="chat-action-card__arrow"
              />
            </button>
          )
        })}
      </div>
    </section>
  )
}