
import type { ReactNode } from 'react'

export interface ResearchPaper {
  id: string
  title: string
  authors: string
  year: number
  fileName: string
  pages: number
}

export interface Citation {
  id: string
  paperId: string
  page: number
  excerpt: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: ReactNode
  timestamp: string
  citations?: Citation[]
}

export interface Conversation {
  id: string
  title: string
  updatedAt: string
}

export interface ResearchAction {
  id: string
  label: string
  description: string
  icon: string
  prompt: string
}
