import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'

import type {
  ProjectColor,
  ProjectFormData,
  ResearchProject,
} from './projects.types'

interface ProjectModalProps {
  isOpen: boolean
  project?: ResearchProject | null
  onClose: () => void
  onSave: (data: ProjectFormData) => void
}

const colors: {
  id: ProjectColor
  label: string
}[] = [
  { id: 'violet', label: 'Violet' },
  { id: 'blue', label: 'Blue' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'amber', label: 'Amber' },
]

export default function ProjectModal({
  isOpen,
  project,
  onClose,
  onSave,
}: ProjectModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [objective, setObjective] = useState('')
  const [color, setColor] =
    useState<ProjectColor>('violet')

  useEffect(() => {
    if (!isOpen) return

    setName(project?.name ?? '')
    setDescription(project?.description ?? '')
    setObjective(project?.objective ?? '')
    setColor(project?.color ?? 'violet')
  }, [isOpen, project])

  if (!isOpen) return null

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim()) return

    onSave({
      name: name.trim(),
      description: description.trim(),
      objective: objective.trim(),
      color,
    })
  }

  return (
    <div
      className="project-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
      >
        <div className="project-modal__header">
          <div>
            <h2 id="project-modal-title">
              {project ? 'Edit project' : 'Create project'}
            </h2>

            <p>
              {project
                ? 'Update your research workspace.'
                : 'Create a workspace for your research.'}
            </p>
          </div>

          <button
            type="button"
            className="project-icon-button"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <form
          className="project-modal__form"
          onSubmit={handleSubmit}
        >
          <div className="project-field">
            <label htmlFor="project-name">
              Project name
            </label>

            <input
              id="project-name"
              type="text"
              placeholder="e.g. Retrieval-Augmented Generation"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              maxLength={80}
              required
              autoFocus
            />
          </div>

          <div className="project-field">
            <label htmlFor="project-description">
              Description
              <span>Optional</span>
            </label>

            <textarea
              id="project-description"
              placeholder="What is this research about?"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              rows={3}
              maxLength={240}
            />
          </div>

          <div className="project-field">
            <label htmlFor="project-objective">
              Research objective
              <span>Optional</span>
            </label>

            <textarea
              id="project-objective"
              placeholder="What are you trying to investigate or discover?"
              value={objective}
              onChange={(event) =>
                setObjective(event.target.value)
              }
              rows={3}
              maxLength={500}
            />
          </div>

          <div className="project-field">
            <label>Project colour</label>

            <div className="project-color-options">
              {colors.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="project-color-option"
                  data-color={item.id}
                  data-selected={color === item.id}
                  aria-label={item.label}
                  aria-pressed={color === item.id}
                  onClick={() => setColor(item.id)}
                >
                  <span />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="project-modal__footer">
            <button
              type="button"
              className="project-button project-button--secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="project-button project-button--primary"
            >
              {project ? 'Save changes' : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}