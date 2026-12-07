
import { useEffect, useMemo, useState } from 'react'
import {
  FolderOpen,
  FolderPlus,
  Search,
  X,
} from 'lucide-react'

import type { ResearchDocument } from '../documents/documents.types'

import { initialProjects } from './projects.data'
import type {
  ProjectFormData,
  ResearchProject,
} from './projects.types'

import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import ProjectWorkspace from './ProjectWorkspace'

import './projects.css'

const STORAGE_KEY = 'researchmate-projects'

interface ProjectsProps {
  documents: ResearchDocument[]
}

function loadProjects(): ResearchProject[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return initialProjects

    const parsed: unknown = JSON.parse(saved)

    return Array.isArray(parsed)
      ? parsed as ResearchProject[]
      : initialProjects
  } catch {
    return initialProjects
  }
}

export default function Projects({ documents }: ProjectsProps) {
  const [projects, setProjects] =
    useState<ResearchProject[]>(loadProjects)

  const [activeProjectId, setActiveProjectId] =
    useState<string | null>(null)

  const [search, setSearch] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [editingProject, setEditingProject] =
    useState<ResearchProject | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(projects),
      )
    } catch (error) {
      console.error('Failed to save projects:', error)
    }
  }, [projects])

  const activeProject = projects.find(
    (project) => project.id === activeProjectId,
  )

  const filteredProjects = useMemo(() => {
    const query = search.toLowerCase().trim()

    if (!query) return projects

    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.objective.toLowerCase().includes(query),
    )
  }, [projects, search])

  const openCreateModal = () => {
    setEditingProject(null)
    setIsModalOpen(true)
  }

  const openEditModal = (project: ResearchProject) => {
    setEditingProject(project)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProject(null)
  }

  const handleSaveProject = (data: ProjectFormData) => {
    const now = new Date().toISOString()

    if (editingProject) {
      setProjects((current) =>
        current.map((project) =>
          project.id === editingProject.id
            ? {
                ...project,
                ...data,
                updatedAt: now,
              }
            : project,
        ),
      )
    } else {
      const newProject: ResearchProject = {
        id: `project-${Date.now()}`,
        ...data,
        documentIds: [],
        conversations: [],
        notes: [],
        createdAt: now,
        updatedAt: now,
      }

      setProjects((current) => [
        newProject,
        ...current,
      ])
    }

    closeModal()
  }

  const updateProject = (
    projectId: string,
    updater: (project: ResearchProject) => ResearchProject,
  ) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === projectId
          ? {
              ...updater(project),
              updatedAt: new Date().toISOString(),
            }
          : project,
      ),
    )
  }

  const addDocument = (documentId: string) => {
    if (!activeProjectId) return

    updateProject(activeProjectId, (project) => ({
      ...project,
      documentIds: project.documentIds.includes(documentId)
        ? project.documentIds
        : [...project.documentIds, documentId],
    }))
  }

  const removeDocument = (documentId: string) => {
    if (!activeProjectId) return

    updateProject(activeProjectId, (project) => ({
      ...project,
      documentIds: project.documentIds.filter(
        (id) => id !== documentId,
      ),
    }))
  }

  const updateObjective = (objective: string) => {
    if (!activeProjectId) return

    updateProject(activeProjectId, (project) => ({
      ...project,
      objective,
    }))
  }

  const updateNotes = (
    notes: ResearchProject['notes'],
  ) => {
    if (!activeProjectId) return

    updateProject(activeProjectId, (project) => ({
      ...project,
      notes,
    }))
  }

  const handleBack = () => {
    setActiveProjectId(null)
  }

  return (
    <div className="projects-page">
      {activeProject ? (
        <ProjectWorkspace
          project={activeProject}
          documents={documents}
          onBack={handleBack}
          onEdit={() => openEditModal(activeProject)}
          onAddDocument={addDocument}
          onRemoveDocument={removeDocument}
          onUpdateObjective={updateObjective}
          onUpdateNotes={updateNotes}
        />
      ) : (
        <>
          <header className="projects-header">
            <div className="projects-header__text">
              <div className="projects-eyebrow">
                YOUR WORKSPACE
              </div>

              <h1>Research Projects</h1>

              <p>
                Organise your research, documents and ideas
                in one place.
              </p>
            </div>

            <button
              type="button"
              className="project-button project-button--primary projects-create-button"
              onClick={openCreateModal}
            >
              <FolderPlus size={17} />
              New project
            </button>
          </header>

          <div className="projects-toolbar">
            <div className="projects-toolbar__summary">
              <strong>{projects.length}</strong>
              <span>
                {projects.length === 1 ? 'project' : 'projects'}
              </span>
            </div>

            <div className="projects-search">
              <Search size={17} />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search projects..."
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {filteredProjects.length > 0 ? (
            <div className="projects-grid">
              {filteredProjects.map((project) => {
                const documentCount = documents.filter(
                  (document) =>
                    project.documentIds.includes(document.id),
                ).length

                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    documentCount={documentCount}
                    onClick={() =>
                      setActiveProjectId(project.id)
                    }
                    onEdit={() => openEditModal(project)}
                  />
                )
              })}

              <button
                type="button"
                className="projects-create-card"
                onClick={openCreateModal}
              >
                <div className="projects-create-card__icon">
                  <FolderPlus size={21} />
                </div>

                <strong>Create a project</strong>

                <span>
                  Start organising a new research topic.
                </span>
              </button>
            </div>
          ) : (
            <div className="projects-empty">
              <div className="projects-empty__icon">
                {search ? (
                  <Search size={25} />
                ) : (
                  <FolderOpen size={25} />
                )}
              </div>

              <h2>
                {search
                  ? 'No matching projects'
                  : 'No research projects yet'}
              </h2>

              <p>
                {search
                  ? 'Try searching with a different term.'
                  : 'Create a project to organise your research materials and conversations.'}
              </p>

              {search ? (
                <button
                  type="button"
                  className="project-button project-button--secondary"
                  onClick={() => setSearch('')}
                >
                  Clear search
                </button>
              ) : (
                <button
                  type="button"
                  className="project-button project-button--primary"
                  onClick={openCreateModal}
                >
                  <FolderPlus size={16} />
                  Create your first project
                </button>
              )}
            </div>
          )}
        </>
      )}

      <ProjectModal
        isOpen={isModalOpen}
        project={editingProject}
        onClose={closeModal}
        onSave={handleSaveProject}
      />
    </div>
  )
}
