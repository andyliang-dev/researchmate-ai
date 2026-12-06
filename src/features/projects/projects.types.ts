export type ProjectColor =
  | 'violet'
  | 'blue'
  | 'emerald'
  | 'amber'

export type ProjectTab =
  | 'overview'
  | 'documents'
  | 'chats'
  | 'notes'

export interface ProjectConversation {
  id: string
  title: string
  updatedAt: string
}

export interface ProjectNote {
  id: string
  title: string
  content: string
  updatedAt: string
}

export interface ResearchProject {
  id: string
  name: string
  description: string
  objective: string
  color: ProjectColor
  documentIds: string[]
  conversations: ProjectConversation[]
  notes: ProjectNote[]
  createdAt: string
  updatedAt: string
}

export type ProjectFormData = Pick<
  ResearchProject,
  'name' | 'description' | 'objective' | 'color'
>