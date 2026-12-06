
import { FileText, X, CalendarDays, HardDrive, File, Tag, Download } from 'lucide-react'
import type { ResearchDocument } from './documents.types'

interface DocumentDetailsProps {
  document: ResearchDocument | null
  onClose: () => void
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentDetails({
  document,
  onClose,
}: DocumentDetailsProps) {
  if (!document) return null

  function downloadLocalFile() {
    if (!document?.file) return

    const url = URL.createObjectURL(document.file)
    const anchor = window.document.createElement('a')
    anchor.href = url
    anchor.download = document.fileName
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="documents-modal-backdrop" onMouseDown={onClose}>
      <section
        className="documents-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="document-details-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="documents-modal__header">
          <div>
            <span className="documents-modal__eyebrow">DOCUMENT DETAILS</span>
            <h2 id="document-details-title">Paper information</h2>
          </div>
          <button onClick={onClose} aria-label="Close details">
            <X size={19} />
          </button>
        </div>

        <div className="documents-details__identity">
          <div className="documents-details__icon">
            <FileText size={27} />
            <span>PDF</span>
          </div>
          <div>
            <h3>{document.title}</h3>
            <p>{document.authors.join(', ')}</p>
          </div>
        </div>

        <div className="documents-details__metadata">
          <div>
            <CalendarDays size={16} />
            <span>Publication year</span>
            <strong>{document.year}</strong>
          </div>
          <div>
            <HardDrive size={16} />
            <span>File size</span>
            <strong>{formatSize(document.fileSize)}</strong>
          </div>
          <div>
            <File size={16} />
            <span>Pages</span>
            <strong>{document.pages || 'Unknown'}</strong>
          </div>
        </div>

        <div className="documents-details__section">
          <h4>Abstract</h4>
          <p>{document.abstract || 'No abstract available for this document.'}</p>
        </div>

        <div className="documents-details__section">
          <h4><Tag size={14} /> Keywords</h4>
          <div className="documents-details__keywords">
            {document.keywords.length ? (
              document.keywords.map((keyword) => (
                <span key={keyword}>{keyword}</span>
              ))
            ) : (
              <p>No keywords available.</p>
            )}
          </div>
        </div>

        <div className="documents-details__file">
          <FileText size={19} />
          <div>
            <strong>{document.fileName}</strong>
            <small>{document.status === 'local' ? 'Stored in this browser session' : 'Example document metadata'}</small>
          </div>
          {document.file && (
            <button onClick={downloadLocalFile} aria-label="Download local file">
              <Download size={17} />
            </button>
          )}
        </div>

        <div className="documents-modal__footer">
          <button className="documents-secondary-button" onClick={onClose}>
            Close
          </button>
        </div>
      </section>
    </div>
  )
}