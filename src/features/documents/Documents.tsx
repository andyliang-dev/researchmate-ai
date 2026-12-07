
import { useMemo, useState } from 'react'
import {
  Check,
  FileText,
  SearchX,
  Trash2,
  X,
} from 'lucide-react'

import './documents.css'

import { DocumentHeader } from './DocumentHeader'
import { DocumentToolbar } from './DocumentToolbar'
import { DocumentFilters } from './DocumentFilters'
import { DocumentGrid } from './DocumentGrid'
import { DocumentList } from './DocumentList'
import { DocumentUpload } from './DocumentUpload'
import { DocumentDetails } from './DocumentDetails'

import type {
  Dispatch,
  SetStateAction,
} from 'react'

import type {
  ResearchDocument,
  DocumentFiltersState,
  DocumentSort,
  DocumentView,
} from './documents.types'

interface DocumentsProps {
  documents: ResearchDocument[]
  setDocuments: Dispatch<SetStateAction<ResearchDocument[]>>
}

export default function Documents({
  documents,
  setDocuments,
}: DocumentsProps) {

  const [search, setSearch] = useState('')
  const [view, setView] = useState<DocumentView>('grid')
  const [sort, setSort] = useState<DocumentSort>('recent')

  const [filters, setFilters] = useState<DocumentFiltersState>({
    type: 'all',
    status: 'all',
    year: 'all',
  })

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [uploadOpen, setUploadOpen] = useState(false)
  const [activeDocument, setActiveDocument] =
    useState<ResearchDocument | null>(null)

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase()

    const result = documents.filter((document) => {
      const matchesSearch =
        !query ||
        document.title.toLowerCase().includes(query) ||
        document.authors.some((author) => author.toLowerCase().includes(query)) ||
        document.keywords.some((keyword) => keyword.toLowerCase().includes(query)) ||
        document.fileName.toLowerCase().includes(query)

      const matchesType =
        filters.type === 'all' || document.type === filters.type

      const matchesStatus =
        filters.status === 'all' || document.status === filters.status

      const matchesYear =
        filters.year === 'all' ||
        (filters.year === 'recent' && document.year >= 2020) ||
        (filters.year === 'older' && document.year < 2020)

      return matchesSearch && matchesType && matchesStatus && matchesYear
    })

    result.sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime()
        case 'name':
          return a.title.localeCompare(b.title)
        case 'author':
          return (a.authors[0] || '').localeCompare(b.authors[0] || '')
        case 'size':
          return b.fileSize - a.fileSize
        case 'recent':
        default:
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
      }
    })

    return result
  }, [documents, search, filters, sort])

  function toggleSelection(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    )
  }

  function toggleSelectAll() {
    const visibleIds = filteredDocuments.map((document) => document.id)
    const allSelected = visibleIds.every((id) => selectedIds.includes(id))

    setSelectedIds((current) =>
      allSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])],
    )
  }

  function addFiles(files: File[]) {
    const newDocuments: ResearchDocument[] = files.map((file) => ({
      id: `local-${crypto.randomUUID()}`,
      title: file.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' '),
      authors: [],
      year: new Date().getFullYear(),
      abstract: 'This document has been selected locally. Its contents have not been extracted yet.',
      keywords: [],
      fileName: file.name,
      fileSize: file.size,
      type: 'Other',
      status: 'local',
      addedAt: new Date().toISOString(),
      pages: 0,
      file,
    }))

    setDocuments((current) => [...newDocuments, ...current])
  }

  function renameDocument(document: ResearchDocument) {
    const nextTitle = window.prompt(
      'Enter a new document title:',
      document.title,
    )

    if (nextTitle === null) return

    const trimmedTitle = nextTitle.trim()
    if (!trimmedTitle) return

    setDocuments((current) =>
      current.map((item) =>
        item.id === document.id
          ? { ...item, title: trimmedTitle }
          : item,
      ),
    )
  }

  function deleteDocument(document: ResearchDocument) {
    const confirmed = window.confirm(
      `Delete "${document.title}" from your document library?`,
    )

    if (!confirmed) return

    setDocuments((current) =>
      current.filter((item) => item.id !== document.id),
    )

    setSelectedIds((current) =>
      current.filter((id) => id !== document.id),
    )

    if (activeDocument?.id === document.id) {
      setActiveDocument(null)
    }
  }

  function deleteSelected() {
    if (!selectedIds.length) return

    const confirmed = window.confirm(
      `Delete ${selectedIds.length} selected document(s)?`,
    )

    if (!confirmed) return

    setDocuments((current) =>
      current.filter((document) => !selectedIds.includes(document.id)),
    )
    setSelectedIds([])
  }

  const allVisibleSelected =
    filteredDocuments.length > 0 &&
    filteredDocuments.every((document) => selectedIds.includes(document.id))

  return (
    <main className="documents-page">
      <DocumentHeader
        totalDocuments={documents.length}
        onUpload={() => setUploadOpen(true)}
      />

      <section className="documents-library">
        <div className="documents-library__heading">
          <div>
            <h2>Your library</h2>
            <p>
              {filteredDocuments.length} of {documents.length} documents
            </p>
          </div>

          {selectedIds.length > 0 && (
            <div className="documents-selection">
              <span>{selectedIds.length} selected</span>
              <button onClick={deleteSelected} className="documents-selection__delete">
                <Trash2 size={15} />
                Delete
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="documents-selection__clear"
                aria-label="Clear selection"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        <DocumentToolbar
          search={search}
          onSearchChange={setSearch}
          view={view}
          onViewChange={setView}
          sort={sort}
          onSortChange={setSort}
        />

        <DocumentFilters
          filters={filters}
          onChange={setFilters}
        />

        {view === 'list' && filteredDocuments.length > 0 && (
          <div className="documents-select-all">
            <button onClick={toggleSelectAll}>
              <span className={`documents-select-all__box ${allVisibleSelected ? 'is-checked' : ''}`}>
                {allVisibleSelected && <Check size={12} />}
              </span>
              Select all visible documents
            </button>
          </div>
        )}

        {filteredDocuments.length > 0 ? (
          view === 'grid' ? (
            <DocumentGrid
              documents={filteredDocuments}
              selectedIds={selectedIds}
              onSelect={toggleSelection}
              onOpen={setActiveDocument}
              onRename={renameDocument}
              onDelete={deleteDocument}
            />
          ) : (
            <DocumentList
              documents={filteredDocuments}
              selectedIds={selectedIds}
              onSelect={toggleSelection}
              onOpen={setActiveDocument}
              onRename={renameDocument}
              onDelete={deleteDocument}
            />
          )
        ) : (
          <div className="documents-empty">
            <div className="documents-empty__icon">
              {search || filters.type !== 'all' || filters.status !== 'all' || filters.year !== 'all'
                ? <SearchX size={25} />
                : <FileText size={25} />}
            </div>
            <h3>
              {documents.length === 0
                ? 'Your library is empty'
                : 'No documents found'}
            </h3>
            <p>
              {documents.length === 0
                ? 'Upload your first research paper to get started.'
                : 'Try adjusting your search or filters.'}
            </p>
            {documents.length === 0 ? (
              <button
                className="documents-primary-button"
                onClick={() => setUploadOpen(true)}
              >
                Upload papers
              </button>
            ) : (
              <button
                className="documents-secondary-button"
                onClick={() => {
                  setSearch('')
                  setFilters({ type: 'all', status: 'all', year: 'all' })
                }}
              >
                Clear search and filters
              </button>
            )}
          </div>
        )}
      </section>

      <DocumentUpload
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onFilesSelected={addFiles}
      />

      <DocumentDetails
        document={activeDocument}
        onClose={() => setActiveDocument(null)}
      />
    </main>
  )
}