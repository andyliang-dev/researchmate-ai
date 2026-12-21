import { healthRoute } from './routes/health'
import { createSupabaseClient, type Env } from './lib/supabase'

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

    return Response.json(
      { error: 'Not found' },
      { status: 404 },
    )
  },
}