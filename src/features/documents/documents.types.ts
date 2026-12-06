
export type DocumentStatus = 'ready' | 'processing' | 'local' | 'failed'
export type DocumentType = 'Research Paper' | 'Review' | 'Thesis' | 'Other'
export type DocumentSort = 'recent' | 'oldest' | 'name' | 'author' | 'size'
export type DocumentView = 'grid' | 'list'

export interface ResearchDocument {
  id: string
  title: string
  authors: string[]
  year: number
  abstract: string
  keywords: string[]
  fileName: string
  fileSize: number
  type: DocumentType
  status: DocumentStatus
  addedAt: string
  pages: number
  file?: File
}

export interface DocumentFiltersState {
  type: 'all' | DocumentType
  status: 'all' | DocumentStatus
  year: 'all' | 'recent' | 'older'
}
