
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

/* -------------------------------------------------------------------------- */
/* Message content                                                            */
/* -------------------------------------------------------------------------- */

export type ChatTextSegment =
  | {
      type: 'text'
      text: string
    }
  | {
      type: 'citation'
      citationId: string
    }

export type ChatContentBlock =
  | {
      type: 'paragraph'
      segments: ChatTextSegment[]
    }
  | {
      type: 'heading'
      level: 2 | 3
      segments: ChatTextSegment[]
    }

export type SerializableMessageContent =
  | string
  | ChatContentBlock[]

/* -------------------------------------------------------------------------- */
/* Existing UI message                                                        */
/* -------------------------------------------------------------------------- */

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: ReactNode
  timestamp: string
  citations?: Citation[]
}

/* -------------------------------------------------------------------------- */
/* Persistable message                                                        */
/* -------------------------------------------------------------------------- */

export interface SerializableChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: SerializableMessageContent
  timestamp: string
  citations?: Citation[]
}

/* -------------------------------------------------------------------------- */
/* Conversation                                                               */
/* -------------------------------------------------------------------------- */

export interface Conversation {
  id: string
  title: string
  updatedAt: string
}

export interface ChatSession extends Conversation {
  createdAt: string
  selectedPapers: string[]
  messages: SerializableChatMessage[]
  projectId?: string | null
}

/* -------------------------------------------------------------------------- */
/* Research actions                                                           */
/* -------------------------------------------------------------------------- */

export interface ResearchAction {
  id: string
  label: string
  description: string
  icon: string
  prompt: string
}
