
import { useMemo, useState } from 'react'
import {
  Check,
  FileText,
  Search,
  X,
  LockKeyhole,
} from 'lucide-react'

import type { ResearchDocument } from '../documents/documents.types'

interface ComparisonPaperSelectorProps {
  documents: ResearchDocument[]
  selectedIds: string[]
  onToggle: (id: string) => void
}

export default function ComparisonPaperSelector({
  documents,
  selectedIds,
  onToggle,
}: ComparisonPaperSelectorProps) {
  const [search, setSearch] = useState('')

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase()

    return documents.filter((document) => {
      return (
        !query ||
        document.title.toLowerCase().includes(query) ||
        document.authors.some((author) =>
          author.toLowerCase().includes(query),
        ) ||
        document.keywords.some((keyword) =>
          keyword.toLowerCase().includes(query),
        )
      )
    })
  }, [documents, search])

  const selectedDocuments = selectedIds
    .map((id) => documents.find((document) => document.id === id))
    .filter((document): document is ResearchDocument => Boolean(document))

  const readyCount = documents.filter(
    (document) => document.status === 'ready',
  ).length

  function handleToggle(document: ResearchDocument) {
    if (document.status !== 'ready') return

    const isSelected = selectedIds.includes(document.id)

    if (!isSelected && selectedIds.length >= 5) return

    onToggle(document.id)
  }

  return (
    <div className="comparison-selector">
      <section className="comparison-selector__selected">
        <div className="comparison-section-heading">
          <div>
            <h2>Selected papers</h2>
            <p>
              Choose between 2 and 5 papers to compare.
            </p>
          </div>

          <span className="comparison-selection-count">
            {selectedIds.length} / 5
          </span>
        </div>

        {selectedDocuments.length > 0 ? (
          <div className="comparison-selected-list">
            {selectedDocuments.map((document) => (
              <div
                key={document.id}
                className="comparison-selected-paper"
              >
                <div className="comparison-paper-icon">
                  <FileText size={17} />
                </div>

                <div className="comparison-selected-paper__info">
                  <strong>{document.title}</strong>
                  <span>
                    {document.year}
                    {document.authors.length > 0 &&
                      ` · ${document.authors[0]}`}
                  </span>
                </div>

                <button
                  type="button"
                  className="comparison-remove-button"
                  aria-label={`Remove ${document.title}`}
                  onClick={() => onToggle(document.id)}
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="comparison-selector__empty">
            <FileText size={21} />
            <span>
              No papers selected yet. Choose papers from your library below.
            </span>
          </div>
        )}
      </section>

      <section className="comparison-selector__library">
        <div className="comparison-section-heading">
          <div>
            <h2>Your document library</h2>
            <p>
              {readyCount} papers available for comparison
            </p>
          </div>
        </div>

        <div className="comparison-search">
          <Search size={17} />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search papers by title, author or keyword..."
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch('')}
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="comparison-paper-list">
          {filteredDocuments.length > 0 ? (
            filteredDocuments.map((document) => {
              const isSelected = selectedIds.includes(document.id)
              const isReady = document.status === 'ready'
              const isAtLimit = selectedIds.length >= 5

              return (
                <button
                  key={document.id}
                  type="button"
                  className={`comparison-paper-option ${
                    isSelected ? 'is-selected' : ''
                  } ${!isReady ? 'is-disabled' : ''}`}
                  onClick={() => handleToggle(document)}
                  disabled={!isReady || (!isSelected && isAtLimit)}
                >
                  <div className="comparison-paper-icon">
                    <FileText size={19} />
                  </div>

                  <div className="comparison-paper-option__info">
                    <strong>{document.title}</strong>

                    <span>
                      {document.authors.length > 0
                        ? document.authors.slice(0, 2).join(', ') +
                          (document.authors.length > 2 ? ' et al.' : '')
                        : 'Unknown author'}
                      {' · '}
                      {document.year}
                    </span>

                    {!isReady && (
                      <span className="comparison-paper-option__status">
                        <LockKeyhole size={12} />
                        {document.status === 'processing'
                          ? 'Still processing'
                          : document.status === 'local'
                            ? 'Content not extracted'
                            : 'Unavailable for comparison'}
                      </span>
                    )}
                  </div>

                  <div
                    className={`comparison-paper-checkbox ${
                      isSelected ? 'is-checked' : ''
                    }`}
                  >
                    {isSelected && <Check size={14} />}
                  </div>
                </button>
              )
            })
          ) : (
            <div className="comparison-selector__no-results">
              <Search size={22} />
              <strong>No papers found</strong>
              <span>Try a different search term.</span>
            </div>
          )}
        </div>

        {selectedIds.length >= 5 && (
          <p className="comparison-selector__hint">
            You've reached the maximum of 5 papers.
            Remove a paper to select another.
          </p>
        )}
      </section>
    </div>
  )
}
