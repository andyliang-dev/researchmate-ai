import { useState } from 'react'
import {
  NotebookPen,
  Plus,
  Trash2,
  Save,
  X,
} from 'lucide-react'

import type { ProjectNote } from './projects.types'

interface ProjectNotesProps {
  notes: ProjectNote[]
  onUpdate: (notes: ProjectNote[]) => void
}

export default function ProjectNotes({
  notes,
  onUpdate,
}: ProjectNotesProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const resetEditor = () => {
    setEditingId(null)
    setIsCreating(false)
    setTitle('')
    setContent('')
  }

  const startCreate = () => {
    setEditingId(null)
    setTitle('')
    setContent('')
    setIsCreating(true)
  }

  const startEdit = (note: ProjectNote) => {
    setEditingId(note.id)
    setTitle(note.title)
    setContent(note.content)
    setIsCreating(false)
  }

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return

    const now = new Date().toISOString()

    if (editingId) {
      onUpdate(
        notes.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: title.trim(),
                content: content.trim(),
                updatedAt: now,
              }
            : note,
        ),
      )
    } else {
      onUpdate([
        {
          id: `note-${Date.now()}`,
          title: title.trim(),
          content: content.trim(),
          updatedAt: now,
        },
        ...notes,
      ])
    }

    resetEditor()
  }

  const handleDelete = (id: string) => {
    onUpdate(notes.filter((note) => note.id !== id))

    if (editingId === id) {
      resetEditor()
    }
  }

  return (
    <div className="project-notes">
      <div className="project-content-heading">
        <div>
          <h2>Research notes</h2>
          <p>
            Record ideas, observations and important findings.
          </p>
        </div>

        {!isCreating && !editingId && (
          <button
            type="button"
            className="project-button project-button--primary"
            onClick={startCreate}
          >
            <Plus size={16} />
            New note
          </button>
        )}
      </div>

      {(isCreating || editingId) && (
        <div className="project-note-editor">
          <div className="project-note-editor__header">
            <h3>
              {editingId ? 'Edit note' : 'New research note'}
            </h3>

            <button
              type="button"
              className="project-icon-button"
              aria-label="Cancel editing"
              onClick={resetEditor}
            >
              <X size={17} />
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            placeholder="Note title"
            maxLength={100}
          />

          <textarea
            value={content}
            onChange={(event) =>
              setContent(event.target.value)
            }
            placeholder="Write down your research ideas, observations or findings..."
            rows={6}
            maxLength={5000}
          />

          <div className="project-note-editor__footer">
            <button
              type="button"
              className="project-button project-button--secondary"
              onClick={resetEditor}
            >
              Cancel
            </button>

            <button
              type="button"
              className="project-button project-button--primary"
              onClick={handleSave}
              disabled={!title.trim() || !content.trim()}
            >
              <Save size={15} />
              Save note
            </button>
          </div>
        </div>
      )}

      {notes.length > 0 ? (
        <div className="project-note-list">
          {notes.map((note) => (
            <article
              key={note.id}
              className="project-note-card"
            >
              <div className="project-note-card__top">
                <div className="project-note-card__icon">
                  <NotebookPen size={17} />
                </div>

                <span>
                  {new Date(
                    note.updatedAt,
                  ).toLocaleDateString('en-AU', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <button
                type="button"
                className="project-note-card__body"
                onClick={() => startEdit(note)}
              >
                <h3>{note.title}</h3>
                <p>{note.content}</p>
              </button>

              <div className="project-note-card__actions">
                <button
                  type="button"
                  className="project-text-button"
                  onClick={() => startEdit(note)}
                >
                  Edit note
                </button>

                <button
                  type="button"
                  className="project-icon-button project-icon-button--danger"
                  aria-label={`Delete ${note.title}`}
                  title="Delete note"
                  onClick={() => handleDelete(note.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        !isCreating && (
          <div className="project-empty-state">
            <NotebookPen size={25} />
            <strong>No research notes yet</strong>
            <span>
              Capture important ideas and observations as you research.
            </span>

            <button
              type="button"
              className="project-text-button"
              onClick={startCreate}
            >
              Create your first note
              <Plus size={15} />
            </button>
          </div>
        )
      )}
    </div>
  )
}