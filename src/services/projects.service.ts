import { supabase } from '../lib/supabase'

import type {
  ResearchProject,
  ProjectNote,
  ProjectColor,
  ProjectFormData,
  ProjectConversation,
} from '../features/projects/projects.types'

type ProjectRow = {
  id: string
  name: string
  description: string
  objective: string
  color: ProjectColor
  created_at: string
  updated_at: string

  project_documents: {
    document_id: string
  }[] | null

  project_notes: {
    id: string
    title: string
    content: string
    created_at: string
    updated_at: string
  }[] | null

  conversations: {
    id: string
    title: string
    updated_at: string
  }[] | null
}

function mapProject(row: ProjectRow): ResearchProject {
  const conversations: ProjectConversation[] =
    (row.conversations ?? []).map((conversation) => ({
      id: conversation.id,
      title: conversation.title,
      updatedAt: conversation.updated_at,
    }))

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    objective: row.objective,
    color: row.color,

    documentIds: (row.project_documents ?? []).map(
      (item) => item.document_id,
    ),

    conversations,

    notes: (row.project_notes ?? []).map((note) => ({
      id: note.id,
      title: note.title,
      content: note.content,
      updatedAt: note.updated_at,
    })),

    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()

  if (error) throw error

  if (!data.user) {
    throw new Error('You must be signed in.')
  }

  return data.user.id
}

const PROJECT_SELECT = `
  *,
  project_documents(document_id),
  project_notes(id,title,content,created_at,updated_at),
  conversations(id,title,updated_at)
`

// Retrieve all projects and their associated data.
export async function listProjects(): Promise<ResearchProject[]> {
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .order('updated_at', { ascending: false })

  if (error) throw error

  return (data as unknown as ProjectRow[]).map(mapProject)
}

// Create a project.
export async function createProject(
  values: ProjectFormData,
): Promise<ResearchProject> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('projects')
    .insert({
      ...values,
      user_id: userId,
    })
    .select(PROJECT_SELECT)
    .single()

  if (error) throw error

  return mapProject(data as unknown as ProjectRow)
}

// Update a project.
export async function updateProject(
  id: string,
  values: Partial<ProjectFormData>,
): Promise<void> {
  const { error } = await supabase
    .from('projects')
    .update({
      ...values,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) throw error
}

// Delete a project.
export async function deleteProject(id: string): Promise<void> {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// Associate a document with a project.
export async function addProjectDocument(
  projectId: string,
  documentId: string,
): Promise<void> {
  const userId = await getCurrentUserId()

  const { error } = await supabase
    .from('project_documents')
    .upsert(
      {
        project_id: projectId,
        document_id: documentId,
        user_id: userId,
      },
      {
        onConflict: 'project_id,document_id',
        ignoreDuplicates: true,
      },
    )

  if (error) throw error

  await updateProject(projectId, {})
}

// Remove a document from a project without deleting the original document.
export async function removeProjectDocument(
  projectId: string,
  documentId: string,
): Promise<void> {
  const { error } = await supabase
    .from('project_documents')
    .delete()
    .eq('project_id', projectId)
    .eq('document_id', documentId)

  if (error) throw error

  await updateProject(projectId, {})
}

// Save project notes.
//
// Returns notes with valid database UUIDs.
// The frontend should replace its local notes with this returned array.
export async function saveProjectNotes(
  projectId: string,
  notes: ProjectNote[],
): Promise<ProjectNote[]> {
  const userId = await getCurrentUserId()

  const isUuid = (value: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )

  const savedNotes: ProjectNote[] = notes.map((note) => ({
    ...note,
    id: isUuid(note.id) ? note.id : crypto.randomUUID(),
  }))

  // Upsert each note.
  for (const note of savedNotes) {
    const { error } = await supabase
      .from('project_notes')
      .upsert({
        id: note.id,
        project_id: projectId,
        user_id: userId,
        title: note.title,
        content: note.content,
        updated_at: note.updatedAt,
      })

    if (error) throw error
  }

  // Remove notes that no longer exist in the frontend state.
  if (savedNotes.length > 0) {
    const keepIds = savedNotes.map((note) => note.id)

    const { error } = await supabase
      .from('project_notes')
      .delete()
      .eq('project_id', projectId)
      .not('id', 'in', `(${keepIds.join(',')})`)

    if (error) throw error
  } else {
    const { error } = await supabase
      .from('project_notes')
      .delete()
      .eq('project_id', projectId)

    if (error) throw error
  }

  await updateProject(projectId, {})

  return savedNotes
}