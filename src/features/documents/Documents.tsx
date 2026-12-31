
import { useEffect, useMemo, useState } from 'react'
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

import { useAuth } from '../auth/AuthContext'
import {
  uploadDocument,
  updateDocument,
  deleteDocument as deleteDocumentFromDatabase,
  listDocuments,
} from '../../services'

interface DocumentsProps {
  documents: ResearchDocument[]
  setDocuments: Dispatch<SetStateAction<ResearchDocument[]>>
}

export default function Documents({
  documents,
  setDocuments,
}: DocumentsProps) {
  const { user } = useAuth()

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

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Check whether any documents still need ingestion.
  const hasProcessingDocuments = documents.some(
    document => document.status === 'processing',
  )

  // Automatically refresh document statuses from Supabase.
  useEffect(() => {
    if (!user || !hasProcessingDocuments) return

    let cancelled = false
    let inFlight = false

    async function refreshDocumentStatuses() {
      if (inFlight || cancelled) return

      inFlight = true

      try {
        const latestDocuments = await listDocuments()

        if (cancelled) return

        const latestById = new Map(
          latestDocuments.map(document => [
            document.id,
            document,
          ]),
        )

        setDocuments(current =>
          current.map(document => {
            const latest = latestById.get(document.id)

            if (
              !latest ||
              (
                latest.status === document.status &&
                latest.pages === document.pages
              )
            ) {
              return document
            }

            return {
              ...document,
              status: latest.status,
              pages: latest.pages,
            }
          }),
        )

        setActiveDocument(current => {
          if (!current) return null

          const latest = latestById.get(current.id)

          if (
            !latest ||
            (
              latest.status === current.status &&
              latest.pages === current.pages
            )
          ) {
            return current
          }

          return {
            ...current,
            status: latest.status,
            pages: latest.pages,
          }
        })
      } catch (err) {
        console.error('Failed to refresh document statuses:', err)
      } finally {
        inFlight = false
      }
    }

    // Check immediately, then every three seconds.
    void refreshDocumentStatuses()

    const interval = window.setInterval(
      refreshDocumentStatuses,
      3000,
    )

    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [user?.id, hasProcessingDocuments, setDocuments])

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

  async function addFiles(files: File[]) {
    setError('')
    setBusy(true)

    try {
      if (user) {
        const uploaded: ResearchDocument[] = []

        for (const file of files) {
          uploaded.push(await uploadDocument(file))
        }

        setDocuments((current) => [...uploaded, ...current])
      } else {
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
    } catch (err) {
      console.error('Document upload failed:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'One or more documents could not be uploaded.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function renameDocument(document: ResearchDocument) {
    const nextTitle = window.prompt(
      'Enter a new document title:',
      document.title,
    )

    if (nextTitle === null) return

    const trimmedTitle = nextTitle.trim()
    if (!trimmedTitle) return

    try {
      if (user && !document.id.startsWith('local-')) {
        await updateDocument(document.id, { title: trimmedTitle })
      }

      setDocuments((current) =>
        current.map((item) =>
          item.id === document.id
            ? { ...item, title: trimmedTitle }
            : item,
        ),
      )

      if (activeDocument?.id === document.id) {
        setActiveDocument((current) =>
          current ? { ...current, title: trimmedTitle } : null,
        )
      }
    } catch (err) {
      console.error('Document rename failed:', err)
      setError(err instanceof Error ? err.message : 'Could not rename document.')
    }
  }

  async function deleteDocument(document: ResearchDocument) {
    const confirmed = window.confirm(
      `Delete "${document.title}" from your document library?`,
    )

    if (!confirmed) return

    try {
      if (user && !document.id.startsWith('local-')) {
        await deleteDocumentFromDatabase(document.id)
      }

      setDocuments((current) =>
        current.filter((item) => item.id !== document.id),
      )

      setSelectedIds((current) =>
        current.filter((id) => id !== document.id),
      )

      if (activeDocument?.id === document.id) {
        setActiveDocument(null)
      }
    } catch (err) {
      console.error('Document deletion failed:', err)
      setError(err instanceof Error ? err.message : 'Could not delete document.')
    }
  }

  async function deleteSelected() {
    if (!selectedIds.length) return

    const confirmed = window.confirm(
      `Delete ${selectedIds.length} selected document(s)?`,
    )

    if (!confirmed) return

    setBusy(true)
    setError('')

    try {
      const selectedDocuments = documents.filter((document) =>
        selectedIds.includes(document.id),
      )

      if (user) {
        for (const document of selectedDocuments) {
          if (!document.id.startsWith('local-')) {
            await deleteDocumentFromDatabase(document.id)
          }
        }
      }

      setDocuments((current) =>
        current.filter((document) => !selectedIds.includes(document.id)),
      )

      if (activeDocument && selectedIds.includes(activeDocument.id)) {
        setActiveDocument(null)
      }

      setSelectedIds([])
    } catch (err) {
      console.error('Bulk document deletion failed:', err)
      setError(err instanceof Error ? err.message : 'Could not delete selected documents.')
    } finally {
      setBusy(false)
    }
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
              <button
                onClick={deleteSelected}
                className="documents-selection__delete"
                disabled={busy}
              >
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

        {error && (
          <div
            role="alert"
            style={{
              padding: '12px 16px',
              marginBottom: 16,
              borderRadius: 8,
              color: 'var(--color-error)',
              background: 'var(--color-error-subtle)',
            }}
          >
            {error}
          </div>
        )}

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

      {busy && (
        <div
          role="status"
          style={{ padding: '8px 0', color: 'var(--color-text-secondary)' }}
        >
          Processing documents...
        </div>
      )}
    </main>
  )
}
