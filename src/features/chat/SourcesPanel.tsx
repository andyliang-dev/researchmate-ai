
import {
  BookOpen,
  ExternalLink,
  FileText,
  X,
} from 'lucide-react'
import type {
  Citation,
  ResearchPaper,
} from './chat.types'

interface SourcesPanelProps {
  papers: ResearchPaper[]
  citations: Citation[]
  activeCitation: Citation | null
  onCitationClick: (citation: Citation) => void
  onClose: () => void
}

export function SourcesPanel({
  papers,
  citations,
  activeCitation,
  onCitationClick,
  onClose,
}: SourcesPanelProps) {
  const activePaper = papers.find(
    (paper) => paper.id === activeCitation?.paperId,
  )

  return (
    <aside className="chat-sources-panel">
      <header className="chat-sources-panel__header">
        <div>
          <span>SOURCE VERIFICATION</span>
          <h3>Sources</h3>
        </div>

        <button onClick={onClose} aria-label="Close sources panel">
          <X size={18} />
        </button>
      </header>

      {activeCitation && activePaper ? (
        <div className="chat-source-detail">
          <div className="chat-source-detail__icon">
            <FileText size={20} />
          </div>

          <div className="chat-source-detail__title">
            <h4>{activePaper.title}</h4>
            <p>{activePaper.authors} · {activePaper.year}</p>
          </div>

          <div className="chat-source-detail__page">
            <BookOpen size={15} />
            Page {activeCitation.page} of {activePaper.pages}
          </div>

          <section className="chat-source-detail__excerpt">
            <span>SUPPORTING EXCERPT</span>
            <blockquote>
              {activeCitation.excerpt}
            </blockquote>
          </section>

          <button className="chat-source-open">
            <ExternalLink size={15} />
            Open original PDF
          </button>
        </div>
      ) : (
        <div className="chat-sources-empty">
          <BookOpen size={28} />
          <p>Select a citation to inspect its supporting evidence.</p>
        </div>
      )}

      <div className="chat-sources-panel__all">
        <span>ALL CITATIONS ({citations.length})</span>

        {citations.map((citation, index) => {
          const paper = papers.find(
            (item) => item.id === citation.paperId,
          )

          return (
            <button
              key={citation.id}
              className={`chat-source-row ${
                activeCitation?.id === citation.id
                  ? 'chat-source-row--active'
                  : ''
              }`}
              onClick={() => onCitationClick(citation)}
            >
              <span className="chat-source-row__number">
                {index + 1}
              </span>
              <span>
                <strong>{paper?.title}</strong>
                <small>Page {citation.page}</small>
              </span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
