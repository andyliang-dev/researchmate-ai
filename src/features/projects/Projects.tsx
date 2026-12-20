import { useEffect, useMemo, useState } from 'react'

import {
  FolderOpen,
  FolderPlus,
  Search,
  Trash2,
  X,
} from 'lucide-react'

import type { ResearchDocument } from '../documents/documents.types'
import { useAuth } from '../auth/AuthContext'

import { initialProjects } from './projects.data'

import type {
  ProjectFormData,
  ResearchProject,
} from './projects.types'

import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import ProjectWorkspace from './ProjectWorkspace'

import {
  listProjects,
  createProject as createCloudProject,
  updateProject as updateCloudProject,
  addProjectDocument,
  removeProjectDocument,
  saveProjectNotes,
  deleteProject as deleteCloudProject,
} from '../../services'

import './projects.css'

const STORAGE_KEY = 'researchmate-projects'

interface ProjectsProps {
  documents: ResearchDocument[]
  selectedProjectId?: string | null
  projectNavigationVersion?: number
  openCreateRequest?: number
  onCreateRequestHandled?: () => void
  onCreateChat: (projectId: string) => void
  onSelectChat: (chatId: string) => void
  onClearSelectedProject?: () => void
  onProjectCreated?: () => void
  onDeleteProject?: (projectId: string) => Promise<void>
}

function loadLocalProjects(): ResearchProject[] {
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

export default function Projects({
  documents,
  selectedProjectId,
  projectNavigationVersion = 0,
  openCreateRequest = 0,
  onCreateRequestHandled,
  onCreateChat,
  onSelectChat,
  onClearSelectedProject,
  onProjectCreated,
  onDeleteProject,
}: ProjectsProps) {
  const { user, loading: authLoading } = useAuth()

  const [projects, setProjects] =
    useState<ResearchProject[]>([])

  const [dataLoading, setDataLoading] = useState(true)

  const [error, setError] = useState<string | null>(null)

  const [activeProjectId, setActiveProjectId] =
    useState<string | null>(null)

  const [search, setSearch] = useState('')

  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null)

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [editingProject, setEditingProject] =
    useState<ResearchProject | null>(null)

  // Keep the selected project synchronized with App.tsx.
  useEffect(() => {
    setActiveProjectId(selectedProjectId ?? null)
  }, [selectedProjectId])

  // Handle create-project requests exactly once.
  useEffect(() => {
    if (openCreateRequest <= 0) return

    setActiveProjectId(null)
    setEditingProject(null)
    setIsModalOpen(true)

    onCreateRequestHandled?.()
  }, [openCreateRequest, onCreateRequestHandled])

  // Load projects whenever authentication or project navigation changes.
  useEffect(() => {
    if (authLoading) return

    let cancelled = false

    async function loadData() {
      setDataLoading(true)
      setError(null)

      if (user) {
        try {
          const cloudProjects = await listProjects()

          if (cancelled) return

          setProjects(cloudProjects)
        } catch (err) {
          console.error('Failed to load projects:', err)

          if (!cancelled) {
            setError(
              'Could not load your projects. Please try refreshing.',
            )
          }
        }
      } else {
        if (!cancelled) {
          setProjects(loadLocalProjects())
        }
      }

      if (!cancelled) {
        setDataLoading(false)
      }
    }

    void loadData()

    return () => {
      cancelled = true
    }
  }, [user?.id, authLoading, projectNavigationVersion])

  // Save projects locally only when signed out.
  useEffect(() => {
    if (authLoading || dataLoading || user) return

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(projects),
      )
    } catch (err) {
      console.error('Failed to save projects:', err)
    }
  }, [projects, authLoading, dataLoading, user])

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

  // Create or update a project.
  const handleSaveProject = async (data: ProjectFormData) => {
    try {
      setError(null)

      if (editingProject) {
        if (user) {
          await updateCloudProject(editingProject.id, data)
        }

        setProjects((current) =>
          current.map((project) =>
            project.id === editingProject.id
              ? {
                  ...project,
                  ...data,
                  updatedAt: new Date().toISOString(),
                }
              : project,
          ),
        )
      } else {
        let newProject: ResearchProject

        if (user) {
          newProject = await createCloudProject(data)
        } else {
          const now = new Date().toISOString()

          newProject = {
            id: crypto.randomUUID(),
            ...data,
            documentIds: [],
            conversations: [],
            notes: [],
            createdAt: now,
            updatedAt: now,
          }
        }

        setProjects((current) => [
          newProject,
          ...current,
        ])

        // Persist immediately when signed out.
        if (!user) {
          try {
            const currentProjects = loadLocalProjects()

            const updatedProjects = [
              newProject,
              ...currentProjects.filter(
                (project) => project.id !== newProject.id,
              ),
            ]

            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(updatedProjects),
            )
          } catch (storageError) {
            console.error(
              'Failed to persist newly created project:',
              storageError,
            )
          }
        }

        // Refresh the sidebar's independent project list.
        onProjectCreated?.()
      }

      closeModal()
    } catch (err) {
      console.error('Failed to save project:', err)

      setError(
        'Could not save the project. Please try again.',
      )
    }
  }

  // Update a project locally after a successful database operation.
  const updateLocalProject = (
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

  // Add a document to the active project.
  const addDocument = async (documentId: string) => {
    if (!activeProjectId) return

    const project = projects.find(
      (item) => item.id === activeProjectId,
    )

    if (!project || project.documentIds.includes(documentId)) {
      return
    }

    try {
      setError(null)

      if (user) {
        await addProjectDocument(activeProjectId, documentId)
      }

      updateLocalProject(activeProjectId, (current) => ({
        ...current,
        documentIds: [
          ...current.documentIds,
          documentId,
        ],
      }))
    } catch (err) {
      console.error('Failed to add project document:', err)

      setError(
        'Could not add this document to the project.',
      )
    }
  }

  // Remove a document from the active project.
  const removeDocument = async (documentId: string) => {
    if (!activeProjectId) return

    try {
      setError(null)

      if (user) {
        await removeProjectDocument(
          activeProjectId,
          documentId,
        )
      }

      updateLocalProject(activeProjectId, (project) => ({
        ...project,
        documentIds: project.documentIds.filter(
          (id) => id !== documentId,
        ),
      }))
    } catch (err) {
      console.error('Failed to remove project document:', err)

      setError(
        'Could not remove this document from the project.',
      )
    }
  }

  // Update and persist the project objective.
  const updateObjective = async (objective: string) => {
    if (!activeProjectId) return

    try {
      setError(null)

      if (user) {
        await updateCloudProject(activeProjectId, {
          objective,
        })
      }

      updateLocalProject(activeProjectId, (project) => ({
        ...project,
        objective,
      }))
    } catch (err) {
      console.error('Failed to update objective:', err)

      setError('Could not save the project objective.')
    }
  }

  // Save project notes.
  const updateNotes = async (
    notes: ResearchProject['notes'],
  ) => {
    if (!activeProjectId) return

    try {
      setError(null)

      let updatedNotes = notes

      if (user) {
        updatedNotes = await saveProjectNotes(
          activeProjectId,
          notes,
        )
      }

      updateLocalProject(activeProjectId, (project) => ({
        ...project,
        notes: updatedNotes,
      }))
    } catch (err) {
      console.error('Failed to save project notes:', err)

      setError('Could not save your notes. Please try again.')
    }
  }

  const handleDeleteProject = async (project: ResearchProject) => {
    const confirmed = window.confirm(
      `Delete "${project.name}"? This will remove the project and its project associations. Your original documents will not be deleted.`,
    )

    if (!confirmed) return

    try {
      setError(null)
      setDeletingProjectId(project.id)

      if (onDeleteProject) {
        await onDeleteProject(project.id)
      } else if (user) {
        await deleteCloudProject(project.id)
      }

      setProjects((current) =>
        current.filter((item) => item.id !== project.id),
      )

      if (!user) {
        const remaining = projects.filter(
          (item) => item.id !== project.id,
        )
        localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining))
      }

      if (activeProjectId === project.id) {
        setActiveProjectId(null)
        onClearSelectedProject?.()
      }
    } catch (err) {
      console.error('Failed to delete project:', err)
      setError('Could not delete the project. Please try again.')
    } finally {
      setDeletingProjectId(null)
    }
  }

  const handleBack = () => {
    setActiveProjectId(null)
    onClearSelectedProject?.()
    setError(null)
  }

  if (authLoading || dataLoading) {
    return (
      <div className="projects-page">
        <div className="projects-empty">
          <p>Loading your research projects...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="projects-page">
      {error && (
        <div
          role="alert"
          style={{
            padding: '12px 16px',
            marginBottom: '20px',
            borderRadius: '10px',
            background: 'rgba(239, 68, 68, 0.1)',
            color: '#fca5a5',
          }}
        >
          {error}
        </div>
      )}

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
          onCreateChat={onCreateChat}
          onSelectChat={onSelectChat}
          onDelete={() => handleDeleteProject(activeProject)}
          deleting={deletingProjectId === activeProject.id}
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
                    onDelete={() => handleDeleteProject(project)}
                    deleting={deletingProjectId === project.id}
                  />
                )
              })}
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