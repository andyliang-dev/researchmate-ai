
import { Filter, X } from 'lucide-react'
import type {
  DocumentFiltersState,
  DocumentType,
  DocumentStatus,
} from './documents.types'

interface DocumentFiltersProps {
  filters: DocumentFiltersState
  onChange: (filters: DocumentFiltersState) => void
}

export function DocumentFilters({
  filters,
  onChange,
}: DocumentFiltersProps) {
  const hasFilters =
    filters.type !== 'all' ||
    filters.status !== 'all' ||
    filters.year !== 'all'

  function update<K extends keyof DocumentFiltersState>(
    key: K,
    value: DocumentFiltersState[K],
  ) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className="documents-filters">
      <div className="documents-filters__label">
        <Filter size={15} />
        <span>Filters</span>
      </div>

      <select
        value={filters.type}
        onChange={(event) =>
          update('type', event.target.value as 'all' | DocumentType)
        }
        aria-label="Filter by document type"
      >
        <option value="all">All types</option>
        <option value="Research Paper">Research papers</option>
        <option value="Review">Reviews</option>
        <option value="Thesis">Theses</option>
        <option value="Other">Other</option>
      </select>

      <select
        value={filters.status}
        onChange={(event) =>
          update('status', event.target.value as 'all' | DocumentStatus)
        }
        aria-label="Filter by status"
      >
        <option value="all">All statuses</option>
        <option value="ready">Ready</option>
        <option value="processing">Processing</option>
        <option value="local">Local only</option>
        <option value="failed">Failed</option>
      </select>

      <select
        value={filters.year}
        onChange={(event) =>
          update('year', event.target.value as DocumentFiltersState['year'])
        }
        aria-label="Filter by publication year"
      >
        <option value="all">All publication years</option>
        <option value="recent">2020 onwards</option>
        <option value="older">Before 2020</option>
      </select>

      {hasFilters && (
        <button
          className="documents-clear-filters"
          onClick={() =>
            onChange({ type: 'all', status: 'all', year: 'all' })
          }
        >
          <X size={14} />
          Clear filters
        </button>
      )}
    </div>
  )
}
