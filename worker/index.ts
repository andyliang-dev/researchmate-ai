
import { healthRoute } from './routes/health'
import {
  createSupabaseClient,
  createSupabaseAdminClient,
  type Env,
  type IngestionJob,
} from './lib/supabase'
import { ingestDocument } from './document-pipeline/ingest-document'

const DEAD_LETTER_QUEUE = 'researchmate-document-ingestion-dlq'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    // Health check.
    if (url.pathname === '/api/health' && request.method === 'GET') {
      const supabase = createSupabaseClient(env)

      const { error } = await supabase
        .from('health_check')
        .select('*')
        .limit(1)

      return healthRoute(!error)
    }

    // Queue document ingestion.
    const ingestMatch = url.pathname.match(
      /^\/api\/documents\/([0-9a-f-]+)\/ingest$/i,
    )

    if (ingestMatch && request.method === 'POST') {
      const documentId = ingestMatch[1]
      const authorization = request.headers.get('Authorization')

      if (!authorization?.startsWith('Bearer ')) {
        return Response.json(
          { error: 'Authentication required.' },
          { status: 401 },
        )
      }

      const accessToken = authorization.slice(7).trim()

      if (!accessToken) {
        return Response.json(
          { error: 'Authentication required.' },
          { status: 401 },
        )
      }

      try {
        const supabase = createSupabaseClient(env, accessToken)

        // Authenticate user.
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser(accessToken)

        if (authError || !user) {
          return Response.json(
            { error: 'Authentication failed.' },
            { status: 401 },
          )
        }

        // Verify document ownership through RLS.
        const { data: document, error: documentError } = await supabase
          .from('documents')
          .select('id, user_id, storage_path')
          .eq('id', documentId)
          .single()

        if (documentError || !document) {
          return Response.json(
            { error: 'Document not found or access denied.' },
            { status: 404 },
          )
        }

        if (!document.storage_path) {
          return Response.json(
            { error: 'Document has no uploaded PDF.' },
            { status: 400 },
          )
        }

        // Mark document as processing.
        const { error: statusError } = await supabase
          .from('documents')
          .update({ status: 'processing' })
          .eq('id', documentId)

        if (statusError) throw statusError

        // Enqueue background job.
        try {
          await env.DOCUMENT_QUEUE.send({
            documentId,
            userId: user.id,
          })
        } catch (queueError) {
          await supabase
            .from('documents')
            .update({ status: 'failed' })
            .eq('id', documentId)

          throw queueError
        }

        return Response.json(
          {
            success: true,
            message: 'Document ingestion queued successfully.',
            documentId,
            status: 'processing',
          },
          { status: 202 },
        )
      } catch (error) {
        console.error('Failed to queue ingestion:', error)

        return Response.json(
          { error: 'Failed to queue document ingestion.' },
          { status: 500 },
        )
      }
    }

    return Response.json(
      { error: 'Not found' },
      { status: 404 },
    )
  },

  // Background queue consumer.
  async queue(
    batch: MessageBatch<IngestionJob>,
    env: Env,
  ): Promise<void> {
    const isDeadLetterQueue = batch.queue === DEAD_LETTER_QUEUE

    for (const message of batch.messages) {
      const job = message.body

      // Handle permanently failed ingestion jobs.
      if (isDeadLetterQueue) {
        try {
          const supabase = createSupabaseAdminClient(env)

          const { error } = await supabase
            .from('documents')
            .update({ status: 'failed' })
            .eq('id', job.documentId)
            .eq('user_id', job.userId)

          if (error) throw error

          console.log('Document marked as failed:', job.documentId)

          message.ack()
        } catch (error) {
          console.error(
            'Failed to update document status from DLQ:',
            job.documentId,
            error,
          )

          message.retry()
        }

        continue
      }

      // Process normal ingestion jobs.
      try {
        console.log('Processing document:', job.documentId)

        const result = await ingestDocument(env, job)

        console.log('Document ingestion completed:', result)

        message.ack()
      } catch (error) {
        console.error(
          'Document ingestion failed:',
          job.documentId,
          error,
        )

        message.retry()
      }
    }
  },
}
