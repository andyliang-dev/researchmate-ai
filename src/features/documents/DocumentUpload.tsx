
import { useRef, useState } from 'react'
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

interface DocumentUploadProps {
  open: boolean
  onClose: () => void
  onFilesSelected: (files: File[]) => void
}

export function DocumentUpload({
  open,
  onClose,
  onFilesSelected,
}: DocumentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState('')

  if (!open) return null

  function addFiles(fileList: FileList | File[]) {
    const incoming = Array.from(fileList)
    const valid = incoming.filter(
      (file) => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'),
    )

    if (valid.length !== incoming.length) {
      setError('Only PDF files are supported.')
    } else {
      setError('')
    }

    setFiles((current) => {
      const combined = [...current, ...valid]
      return combined.filter(
        (file, index) =>
          combined.findIndex(
            (candidate) =>
              candidate.name === file.name &&
              candidate.size === file.size,
          ) === index,
      )
    })
  }

  function handleSubmit() {
    if (!files.length) return
    onFilesSelected(files)
    setFiles([])
    setError('')
    onClose()
  }

  function handleClose() {
    setFiles([])
    setError('')
    onClose()
  }

  return (
    <div className="documents-modal-backdrop" onMouseDown={handleClose}>
      <section
        className="documents-upload-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="documents-upload-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="documents-modal__header">
          <div>
            <span className="documents-modal__eyebrow">DOCUMENT LIBRARY</span>
            <h2 id="documents-upload-title">Add documents</h2>
            <p>Select research papers from your device.</p>
          </div>
          <button onClick={handleClose} aria-label="Close upload dialog">
            <X size={19} />
          </button>
        </div>

        <button
          type="button"
          className={`documents-dropzone ${dragging ? 'is-dragging' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            addFiles(event.dataTransfer.files)
          }}
        >
          <span className="documents-dropzone__icon">
            <UploadCloud size={26} />
          </span>
          <strong>Drop your PDF files here</strong>
          <span>or <span className="documents-dropzone__browse">browse files</span></span>
          <small>PDF files only</small>
        </button>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          hidden
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files)
            event.target.value = ''
          }}
        />

        {error && (
          <div className="documents-upload-error">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {files.length > 0 && (
          <div className="documents-upload-files">
            <div className="documents-upload-files__heading">
              <span>Selected files ({files.length})</span>
              <button onClick={() => setFiles([])}>Clear all</button>
            </div>

            {files.map((file, index) => (
              <div className="documents-upload-file" key={`${file.name}-${index}`}>
                <FileText size={18} />
                <div>
                  <strong>{file.name}</strong>
                  <small>{(file.size / (1024 * 1024)).toFixed(2)} MB</small>
                </div>
                <button
                  onClick={() =>
                    setFiles((current) => current.filter((_, i) => i !== index))
                  }
                  aria-label={`Remove ${file.name}`}
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="documents-upload-notice">
          <AlertCircle size={15} />
          Files will be added to this browser session only. Cloud upload will be connected later.
        </div>

        <div className="documents-modal__footer">
          <button className="documents-secondary-button" onClick={handleClose}>
            Cancel
          </button>
          <button
            className="documents-primary-button"
            onClick={handleSubmit}
            disabled={!files.length}
          >
            <CheckCircle2 size={16} />
            Add {files.length > 0 ? `${files.length} ` : ''}documents
          </button>
        </div>
      </section>
    </div>
  )
}