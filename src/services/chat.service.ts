
import { supabase } from '../lib/supabase'

import type {
  ChatSession,
  SerializableChatMessage,
} from '../features/chat/chat.types'

type ConversationRow = {
  id: string
  title: string
  created_at: string
  updated_at: string
  project_id: string | null

  conversation_documents: {
    document_id: string
  }[] | null

  messages: {
    id: string
    role: 'user' | 'assistant'
    content: unknown
    citations: unknown
    created_at: string
  }[] | null
}

function displayTime(value: string): string {
  return new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  )
}

function mapConversation(row: ConversationRow): ChatSession {
  const messages: SerializableChatMessage[] = (
    row.messages ?? []
  )
    .sort((a, b) =>
      a.created_at.localeCompare(b.created_at),
    )
    .map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content as SerializableChatMessage['content'],
      citations: Array.isArray(message.citations)
        ? message.citations as SerializableChatMessage['citations']
        : [],
      timestamp: displayTime(message.created_at),
    }))

  return {
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    projectId: row.project_id,

    selectedPapers: (
      row.conversation_documents ?? []
    ).map((item) => item.document_id),

    messages,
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

// Retrieve conversations, selected documents and messages.
export async function listConversations(): Promise<ChatSession[]> {
  const { data, error } = await supabase
    .from('conversations')
    .select(`
      *,
      conversation_documents(document_id),
      messages(id,role,content,citations,created_at)
    `)
    .order('updated_at', { ascending: false })

  if (error) throw error

  return (data as unknown as ConversationRow[]).map(
    mapConversation,
  )
}

// Create a conversation, optionally inside a project.
export async function createConversation(
  title = 'New conversation',
  projectId?: string | null,
): Promise<ChatSession> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('conversations')
    .insert({
      user_id: userId,
      title,
      project_id: projectId ?? null,
    })
    .select('id,title,project_id,created_at,updated_at')
    .single()

  if (error) throw error

  return {
    id: data.id,
    title: data.title,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    selectedPapers: [],
    messages: [],
    projectId: data.project_id,
  }
}

// Update conversation metadata and selected documents.
export async function updateConversation(
  id: string,
  values: {
    title?: string
    selectedPapers?: string[]
    projectId?: string | null
  },
): Promise<void> {
  const userId = await getCurrentUserId()

  const conversationUpdates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }

  if (values.title !== undefined) {
    conversationUpdates.title = values.title
  }

  if (values.projectId !== undefined) {
    conversationUpdates.project_id = values.projectId
  }

  if (
    values.title !== undefined ||
    values.projectId !== undefined
  ) {
    const { error } = await supabase
      .from('conversations')
      .update(conversationUpdates)
      .eq('id', id)

    if (error) throw error
  }

  if (values.selectedPapers !== undefined) {
    const documentIds = [...new Set(values.selectedPapers)]

    // Prevent mock IDs such as "paper-1" from reaching the database.
    const invalidIds = documentIds.filter(
      (documentId) => !isUuid(documentId),
    )

    if (invalidIds.length > 0) {
      throw new Error(
        'Some selected documents do not have valid database IDs. Refresh your document library and try again.',
      )
    }

    const { error: deleteError } = await supabase
      .from('conversation_documents')
      .delete()
      .eq('conversation_id', id)

    if (deleteError) throw deleteError

    if (documentIds.length > 0) {
      const rows = documentIds.map((documentId) => ({
        conversation_id: id,
        document_id: documentId,
        user_id: userId,
      }))

      const { error } = await supabase
        .from('conversation_documents')
        .insert(rows)

      if (error) throw error
    }
  }
}

// Insert a user or assistant message.
export async function insertMessage(
  conversationId: string,
  message: SerializableChatMessage,
): Promise<void> {
  const userId = await getCurrentUserId()

  const messageId = isUuid(message.id)
    ? message.id
    : crypto.randomUUID()

  const { error } = await supabase
    .from('messages')
    .insert({
      id: messageId,
      conversation_id: conversationId,
      user_id: userId,
      role: message.role,
      content: message.content,
      citations: message.citations ?? [],
    })

  if (error) throw error

  const { error: updateError } = await supabase
    .from('conversations')
    .update({
      updated_at: new Date().toISOString(),
    })
    .eq('id', conversationId)

  if (updateError) throw updateError
}

// Delete a conversation.
// Its messages and document associations are removed through cascading FKs.
export async function deleteConversation(
  id: string,
): Promise<void> {
  const { error } = await supabase
    .from('conversations')
    .delete()
    .eq('id', id)

  if (error) throw error
}
