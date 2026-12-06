
import {
  Grid2X2,
  List,
  Search,
  ArrowDownUp,
  X,
} from 'lucide-react'
import type { DocumentSort, DocumentView } from './documents.types'

interface DocumentToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  view: DocumentView
  onViewChange: (view: DocumentView) => void
  sort: DocumentSort
  onSortChange: (sort: DocumentSort) => void
}

export function DocumentToolbar({
  search,
  onSearchChange,
  view,
  onViewChange,
  sort,
  onSortChange,
}: DocumentToolbarProps) {
  return (
    <div className="documents-toolbar">
      <div className="documents-search">
        <Search size={17} />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search documents, authors, keywords..."
          aria-label="Search documents"
        />
        {search && (
          <button
            className="documents-search__clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="documents-toolbar__actions">
        <label className="documents-sort">
          <ArrowDownUp size={15} />
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value as DocumentSort)}
            aria-label="Sort documents"
          >
            <option value="recent">Recently added</option>
            <option value="oldest">Oldest added</option>
            <option value="name">Name</option>
            <option value="author">Author</option>
            <option value="size">File size</option>
          </select>
        </label>

        <div className="documents-view-toggle" aria-label="Document view">
          <button
            className={view === 'grid' ? 'is-active' : ''}
            onClick={() => onViewChange('grid')}
            aria-label="Grid view"
            aria-pressed={view === 'grid'}
          >
            <Grid2X2 size={17} />
          </button>
          <button
            className={view === 'list' ? 'is-active' : ''}
            onClick={() => onViewChange('list')}
            aria-label="List view"
            aria-pressed={view === 'list'}
          >
            <List size={17} />
          </button>
        </div>
      </div>
    </div>
  )
}
