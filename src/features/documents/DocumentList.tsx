
import { FileText, MoreHorizontal, Eye, Pencil, Trash2 } from 'lucide-react'
import type { ResearchDocument } from './documents.types'

interface DocumentListProps {
  documents: ResearchDocument[]
  selectedIds: string[]
  onSelect: (id: string) => void
  onOpen: (document: ResearchDocument) => void
  onRename: (document: ResearchDocument) => void
  onDelete: (document: ResearchDocument) => void
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentList({
  documents,
  selectedIds,
  onSelect,
  onOpen,
  onRename,
  onDelete,
}: DocumentListProps) {
  return (
    <div className="documents-table-wrap">
      <table className="documents-table">
        <thead>
          <tr>
            <th className="documents-table__check-heading">
              <span className="sr-only">Select</span>
            </th>
            <th>Document</th>
            <th>Type</th>
            <th>Year</th>
            <th>File size</th>
            <th>Status</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>

        <tbody>
          {documents.map((document) => (
            <tr key={document.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(document.id)}
                  onChange={() => onSelect(document.id)}
                  aria-label={`Select ${document.title}`}
                />
              </td>
              <td>
                <button
                  className="documents-table__document"
                  onClick={() => onOpen(document)}
                >
                  <span className="documents-table__icon"><FileText size={19} /></span>
                  <span>
                    <strong>{document.title}</strong>
                    <small>{document.authors.slice(0, 2).join(', ')}</small>
                  </span>
                </button>
              </td>
              <td>{document.type}</td>
              <td>{document.year}</td>
              <td>{formatSize(document.fileSize)}</td>
              <td>
                <span className={`document-status document-status--${document.status}`}>
                  <span />
                  {document.status === 'local'
                    ? 'Local only'
                    : document.status.charAt(0).toUpperCase() + document.status.slice(1)}
                </span>
              </td>
              <td>
                <div className="documents-table__actions">
                  <button onClick={() => onOpen(document)} aria-label="View details">
                    <Eye size={15} />
                  </button>
                  <button onClick={() => onRename(document)} aria-label="Rename">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => onDelete(document)} aria-label="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}