import { useState } from 'react'
import {
  FileText,
  Plus,
  Trash2,
  Search,
} from 'lucide-react'

import type { ResearchDocument } from '../documents/documents.types'

interface ProjectDocumentsProps {
  documents: ResearchDocument[]
  allDocuments: ResearchDocument[]

  onAddDocument: (documentId: string) => void
  onRemoveDocument: (documentId: string) => void
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function ProjectDocuments({
  documents,
  allDocuments,
  onAddDocument,
  onRemoveDocument,
}: ProjectDocumentsProps) {
  const [search, setSearch] = useState('')
  const [selectedDocument, setSelectedDocument] =
    useState('')

  const availableDocuments = allDocuments.filter(
    (document) =>
      !documents.some((item) => item.id === document.id),
  )

  const filteredDocuments = documents.filter((document) => {
    const query = search.toLowerCase()

    return (
      document.title.toLowerCase().includes(query) ||
      document.authors.join(' ').toLowerCase().includes(query)
    )
  })

  const handleAdd = () => {
    if (!selectedDocument) return

    onAddDocument(selectedDocument)
    setSelectedDocument('')
  }

  return (
    <div className="project-documents">
      <div className="project-content-heading">
        <div>
          <h2>Research documents</h2>
          <p>
            {documents.length} documents associated with this project.
          </p>
        </div>
      </div>

      <div className="project-add-document">
        <div className="project-add-document__select">
          <select
            value={selectedDocument}
            onChange={(event) =>
              setSelectedDocument(event.target.value)
            }
            aria-label="Select a document to add"
          >
            <option value="">Select an existing document...</option>

            {availableDocuments.map((document) => (
              <option
                key={document.id}
                value={document.id}
              >
                {document.title}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="project-button project-button--primary"
          onClick={handleAdd}
          disabled={!selectedDocument}
        >
          <Plus size={16} />
          Add document
        </button>
      </div>

      <div className="project-search">
        <Search size={17} />

        <input
          type="search"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search project documents..."
        />
      </div>

      {filteredDocuments.length > 0 ? (
        <div className="project-document-list">
          {filteredDocuments.map((document) => (
            <article
              key={document.id}
              className="project-document-row"
            >
              <div className="project-document-icon">
                <FileText size={19} />
              </div>

              <div className="project-document-row__info">
                <h3>{document.title}</h3>

                <p>
                  {document.authors.slice(0, 2).join(', ')}
                  {document.authors.length > 2 ? ' et al.' : ''}
                  {' · '}
                  {document.year}
                </p>

                <div className="project-document-row__metadata">
                  <span>{document.type}</span>
                  <span>{document.pages} pages</span>
                  <span>{formatFileSize(document.fileSize)}</span>
                </div>
              </div>

              <div className="project-document-row__actions">
                <span
                  className="project-status"
                  data-status={document.status}
                >
                  {document.status}
                </span>

                <button
                  type="button"
                  className="project-icon-button project-icon-button--danger"
                  title="Remove from project"
                  aria-label={`Remove ${document.title} from project`}
                  onClick={() =>
                    onRemoveDocument(document.id)
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="project-empty-state">
          <FileText size={25} />
          <strong>
            {search ? 'No matching documents' : 'No documents yet'}
          </strong>
          <span>
            {search
              ? 'Try a different search term.'
              : 'Add existing research papers to this project.'}
          </span>
        </div>
      )}

      <p className="project-inline-hint">
        Removing a document only removes its association with this
        project. The original document remains in your library.
      </p>
    </div>
  )
}