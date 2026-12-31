
import type { Env, IngestionJob } from '../lib/supabase'
import { createSupabaseAdminClient } from '../lib/supabase'

import { extractPdf } from './extraction/pdf'
import { cleanExtractedPages } from './preprocessing/clean-text'
import { chunkDocument } from './chunking/chunk-text'
import { embedChunks } from './embedding/embedding'
import { CloudflareEmbeddingProvider } from './embedding/providers/cloudflare'

const BUCKET = 'research-documents'
const DATABASE_BATCH_SIZE = 50

export interface IngestionResult {
  documentId: string
  totalPages: number
  totalChunks: number
  embeddingDimensions: number
}

export async function ingestDocument(
  env: Env,
  job: IngestionJob,
): Promise<IngestionResult> {
  const { documentId, userId } = job
  const supabase = createSupabaseAdminClient(env)

  // 1. Retrieve the document and verify ownership.
  const { data: document, error: documentError } = await supabase
    .from('documents')
    .select('id, user_id, storage_path')
    .eq('id', documentId)
    .single()

  if (documentError || !document) {
    throw new Error('Document not found.')
  }

  if (document.user_id !== userId) {
    throw new Error('Document ownership verification failed.')
  }

  if (!document.storage_path) {
    throw new Error('Document has no uploaded PDF.')
  }

  // 2. Mark document as processing.
  const { error: statusError } = await supabase
    .from('documents')
    .update({ status: 'processing' })
    .eq('id', documentId)
    .eq('user_id', userId)

  if (statusError) throw statusError

  // 3. Download PDF from private Supabase Storage.
  const { data: pdfFile, error: downloadError } = await supabase.storage
    .from(BUCKET)
    .download(document.storage_path)

  if (downloadError || !pdfFile) {
    throw new Error(
      `PDF download failed: ${downloadError?.message ?? 'No file returned.'}`,
    )
  }

  // 4. Extract PDF text.
  const pdfBytes = new Uint8Array(await pdfFile.arrayBuffer())
  const extracted = await extractPdf(pdfBytes)

  // 5. Clean extracted text.
  const cleaned = cleanExtractedPages(extracted.pages)

  // 6. Split document into chunks.
  const chunks = await chunkDocument(cleaned)

  if (chunks.length === 0) {
    throw new Error('No readable text was extracted from this PDF.')
  }

  // 7. Generate embeddings.
  const provider = new CloudflareEmbeddingProvider(env.AI)
  const embeddedChunks = await embedChunks(chunks, provider)

  // 8. Delete previous chunks.
  // This makes retries safe if a previous attempt partially inserted data.
  const { error: deleteError } = await supabase
    .from('document_chunks')
    .delete()
    .eq('document_id', documentId)
    .eq('user_id', userId)

  if (deleteError) throw deleteError

  // 9. Save embedded chunks in batches.
  for (
    let i = 0;
    i < embeddedChunks.length;
    i += DATABASE_BATCH_SIZE
  ) {
    const batch = embeddedChunks.slice(
      i,
      i + DATABASE_BATCH_SIZE,
    )

    const rows = batch.map(chunk => ({
      document_id: documentId,
      user_id: userId,
      chunk_index: chunk.chunkIndex,
      content: chunk.content,
      page_start: chunk.pageStart,
      page_end: chunk.pageEnd,
      embedding: chunk.embedding,
    }))

    const { error: insertError } = await supabase
      .from('document_chunks')
      .insert(rows)

    if (insertError) throw insertError
  }

  // 10. Mark document as ready only after all chunks are saved.
  const { error: updateError } = await supabase
    .from('documents')
    .update({
      status: 'ready',
      pages: extracted.totalPages,
    })
    .eq('id', documentId)
    .eq('user_id', userId)

  if (updateError) throw updateError

  return {
    documentId,
    totalPages: extracted.totalPages,
    totalChunks: embeddedChunks.length,
    embeddingDimensions: embeddedChunks[0]?.embedding.length ?? 0,
  }
}
