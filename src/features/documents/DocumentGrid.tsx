
import { DocumentCard } from './DocumentCard'
import type { ResearchDocument } from './documents.types'

interface DocumentGridProps {
  documents: ResearchDocument[]
  selectedIds: string[]
  onSelect: (id: string) => void
  onOpen: (document: ResearchDocument) => void
  onRename: (document: ResearchDocument) => void
  onDelete: (document: ResearchDocument) => void
}

export function DocumentGrid({
  documents,
  selectedIds,
  onSelect,
  onOpen,
  onRename,
  onDelete,
}: DocumentGridProps) {
  return (
    <div className="documents-grid">
      {documents.map((document) => (
        <DocumentCard
          key={document.id}
          document={document}
          selected={selectedIds.includes(document.id)}
          onSelect={onSelect}
          onOpen={onOpen}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}