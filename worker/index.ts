
import { healthRoute } from './routes/health'
import { createSupabaseClient, type Env } from './lib/supabase'
import { CloudflareEmbeddingProvider } from './document-pipeline/embedding/providers/cloudflare'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/health' && request.method === 'GET') {
      const supabase = createSupabaseClient(env)

      const { error } = await supabase
        .from('health_check')
        .select('*')
        .limit(1)

      return healthRoute(!error)
    }

    // Temporary endpoint for testing Cloudflare embeddings.
    if (
      url.pathname === '/api/test-embedding' &&
      request.method === 'GET'
    ) {
      try {
        const provider = new CloudflareEmbeddingProvider(env.AI)

        const embeddings = await provider.embed(
          [
            'This is a research paper about machine learning.',
            'Neural networks are used in deep learning.',
          ],
          'search_document',
        )

        return Response.json({
          success: true,
          totalEmbeddings: embeddings.length,
          dimensions: embeddings[0]?.length ?? 0,
          firstEmbeddingPreview: embeddings[0]?.slice(0, 10),
        })
      } catch (error) {
        return Response.json(
          {
            success: false,
            error: error instanceof Error
              ? error.message
              : 'Unknown error',
          },
          { status: 500 },
        )
      }
    }

    return Response.json(
      { error: 'Not found' },
      { status: 404 },
    )
  },
}
