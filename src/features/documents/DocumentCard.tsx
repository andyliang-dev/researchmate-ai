
import {
  FileText,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  Check,
  Clock3,
  HardDrive,
} from 'lucide-react'
import { useState } from 'react'
import type { ResearchDocument } from './documents.types'

interface DocumentCardProps {
  document: ResearchDocument
  selected: boolean
  onSelect: (id: string) => void
  onOpen: (document: ResearchDocument) => void
  onRename: (document: ResearchDocument) => void
  onDelete: (document: ResearchDocument) => void
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatStatus(status: ResearchDocument['status']) {
  const labels = {
    ready: 'Ready',
    processing: 'Processing',
    local: 'Local only',
    failed: 'Failed',
  }

  return labels[status]
}

export function DocumentCard({
  document,
  selected,
  onSelect,
  onOpen,
  onRename,
  onDelete,
}: DocumentCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <article className={`document-card ${selected ? 'is-selected' : ''}`}>
      <div className="document-card__top">
        <button
          className={`document-card__checkbox ${selected ? 'is-checked' : ''}`}
          onClick={() => onSelect(document.id)}
          aria-label={selected ? 'Deselect document' : 'Select document'}
          aria-pressed={selected}
        >
          {selected && <Check size={13} />}
        </button>

        <div className="document-card__file-icon">
          <FileText size={22} />
          <span>PDF</span>
        </div>

        <div className="document-card__menu-wrap">
          <button
            className="document-card__menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Document actions"
            aria-expanded={menuOpen}
          >
            <MoreHorizontal size={19} />
          </button>

          {menuOpen && (
            <>
              <button
                className="document-card__menu-dismiss"
                aria-label="Close actions menu"
                onClick={() => setMenuOpen(false)}
              />
              <div className="document-card__menu">
                <button onClick={() => { setMenuOpen(false); onOpen(document) }}>
                  <Eye size={15} /> View details
                </button>
                <button onClick={() => { setMenuOpen(false); onRename(document) }}>
                  <Pencil size={15} /> Rename
                </button>
                <button
                  className="is-danger"
                  onClick={() => { setMenuOpen(false); onDelete(document) }}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <button
        className="document-card__main"
        onClick={() => onOpen(document)}
      >
        <h3 className="document-card__title">{document.title}</h3>
        <p className="document-card__authors">
          {document.authors.join(', ')}
        </p>
        <p className="document-card__abstract">{document.abstract}</p>
      </button>

      <div className="document-card__keywords">
        {document.keywords.slice(0, 3).map((keyword) => (
          <span key={keyword}>{keyword}</span>
        ))}
      </div>

      <div className="document-card__footer">
        <div className="document-card__metadata">
          <span><Clock3 size={13} /> {document.year}</span>
          <span><HardDrive size={13} /> {formatSize(document.fileSize)}</span>
        </div>

        <span className={`document-status document-status--${document.status}`}>
          <span />
          {formatStatus(document.status)}
        </span>
      </div>
    </article>
  )
}