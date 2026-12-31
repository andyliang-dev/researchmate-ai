
import { supabase } from '../lib/supabase'

import type {
  ResearchDocument,
  DocumentType,
  DocumentStatus,
} from '../features/documents/documents.types'

type DocumentRow = {
  id: string
  title: string
  authors: string[] | null
  publication_year: number | null
  abstract: string | null
  keywords: string[] | null
  file_name: string
  file_size: number | string
  storage_path: string | null
  document_type: DocumentType
  status: DocumentStatus
  pages: number
  added_at: string
}

const BUCKET = 'research-documents'

function toResearchDocument(row: DocumentRow): ResearchDocument {
  return {
    id: row.id,
    title: row.title,
    authors: row.authors ?? [],
    year: row.publication_year ?? new Date(row.added_at).getFullYear(),
    abstract: row.abstract ?? '',
    keywords: row.keywords ?? [],
    fileName: row.file_name,
    fileSize: Number(row.file_size),
    type: row.document_type,
    status: row.status,
    addedAt: row.added_at,
    pages: row.pages ?? 0,
  }
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()

  if (error) throw error

  if (!data.user) {
    throw new Error('You must be signed in to perform this action.')
  }

  return data.user.id
}

// Retrieve all documents belonging to the current user.
export async function listDocuments(): Promise<ResearchDocument[]> {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .order('added_at', { ascending: false })

  if (error) throw error

  return (data as DocumentRow[]).map(toResearchDocument)
}

// Upload a PDF and enqueue its background ingestion.
export async function uploadDocument(
  file: File,
): Promise<ResearchDocument> {
  const userId = await getCurrentUserId()

  if (
    file.type !== 'application/pdf' &&
    !file.name.toLowerCase().endsWith('.pdf')
  ) {
    throw new Error('Only PDF files are supported.')
  }

  const id = crypto.randomUUID()
  const safeName = file.name.replace(/[^\w.\-]+/g, '_')
  const storagePath = `${userId}/${id}/${safeName}`

  // 1. Upload PDF to private Supabase Storage.
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, {
      contentType: 'application/pdf',
      upsert: false,
    })

  if (uploadError) throw uploadError

  const title = file.name
    .replace(/\.pdf$/i, '')
    .replace(/[-_]/g, ' ')
    .trim()

  // 2. Create document record as processing.
  const { data, error } = await supabase
    .from('documents')
    .insert({
      id,
      user_id: userId,
      title,
      authors: [],
      publication_year: new Date().getFullYear(),
      abstract: '',
      keywords: [],
      file_name: file.name,
      file_size: file.size,
      storage_path: storagePath,
      document_type: 'Other',
      status: 'processing',
      pages: 0,
    })
    .select('*')
    .single()

  // Roll back Storage upload if database insertion fails.
  if (error) {
    await supabase.storage
      .from(BUCKET)
      .remove([storagePath])

    throw error
  }

  // 3. Retrieve the user's access token.
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession()

  if (sessionError || !session) {
    throw new Error('Could not retrieve your authentication session.')
  }

  // 4. Send ingestion request to Cloudflare Worker.
  const response = await fetch(
    `/api/documents/${id}/ingest`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    },
  )

  if (!response.ok) {
    const result = await response.json().catch(() => null) as
      | { error?: string }
      | null

    throw new Error(
      result?.error ?? 'Failed to queue document ingestion.',
    )
  }

  // 5. Return immediately. Background processing continues.
  return toResearchDocument(data as DocumentRow)
}

// Update document metadata.
export async function updateDocument(
  id: string,
  changes: Partial<
    Pick<
      ResearchDocument,
      | 'title'
      | 'authors'
      | 'year'
      | 'abstract'
      | 'keywords'
      | 'type'
      | 'pages'
    >
  >,
): Promise<void> {
  const payload: Record<string, unknown> = {}

  if (changes.title !== undefined) payload.title = changes.title
  if (changes.authors !== undefined) payload.authors = changes.authors
  if (changes.year !== undefined) {
    payload.publication_year = changes.year
  }
  if (changes.abstract !== undefined) payload.abstract = changes.abstract
  if (changes.keywords !== undefined) payload.keywords = changes.keywords
  if (changes.type !== undefined) {
    payload.document_type = changes.type
  }
  if (changes.pages !== undefined) payload.pages = changes.pages

  if (Object.keys(payload).length === 0) return

  const { error } = await supabase
    .from('documents')
    .update(payload)
    .eq('id', id)

  if (error) throw error
}

// Delete a document and its associated PDF.
export async function deleteDocument(id: string): Promise<void> {
  const { data, error: lookupError } = await supabase
    .from('documents')
    .select('storage_path')
    .eq('id', id)
    .maybeSingle()

  if (lookupError) throw lookupError

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', id)

  if (error) throw error

  if (data?.storage_path) {
    const { error: storageError } = await supabase.storage
      .from(BUCKET)
      .remove([data.storage_path])

    if (storageError) {
      console.error(
        'Document was deleted, but its PDF could not be removed:',
        storageError,
      )
    }
  }
}

// Generate a temporary download URL for a private PDF.
export async function getDocumentDownloadUrl(
  id: string,
): Promise<string> {
  const { data, error } = await supabase
    .from('documents')
    .select('storage_path')
    .eq('id', id)
    .single()

  if (error) throw error

  if (!data.storage_path) {
    throw new Error('This document has no uploaded PDF.')
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(data.storage_path, 60)

  if (signedError) throw signedError

  return signed.signedUrl
}
