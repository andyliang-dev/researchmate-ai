
import { FilePlus2, Upload } from 'lucide-react'

interface DocumentHeaderProps {
  totalDocuments: number
  onUpload: () => void
}

export function DocumentHeader({
  totalDocuments,
  onUpload,
}: DocumentHeaderProps) {
  return (
    <header className="documents-header">
      <div className="documents-header__content">
        <div>
          <div className="documents-eyebrow">
            <span className="documents-eyebrow__dot" />
            RESEARCH LIBRARY
          </div>

          <h1 className="documents-header__title">Documents</h1>

          <p className="documents-header__description">
            Manage and explore your research papers in one place.
          </p>
        </div>

        <button
          className="documents-primary-button"
          onClick={onUpload}
        >
          <Upload size={17} />
          <span>Upload papers</span>
        </button>
      </div>

      <div className="documents-header__stats">
        <div className="documents-stat">
          <div className="documents-stat__icon">
            <FilePlus2 size={17} />
          </div>
          <div>
            <span className="documents-stat__value">{totalDocuments}</span>
            <span className="documents-stat__label">Documents</span>
          </div>
        </div>
      </div>
    </header>
  )
}
