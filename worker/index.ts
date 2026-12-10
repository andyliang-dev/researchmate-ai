import { healthRoute } from './routes/health'

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)

    // Health check
    if (url.pathname === '/api/health' && request.method === 'GET') {
      return healthRoute()
    }

    // Unknown API endpoint
    return Response.json(
      { error: 'Not found' },
      { status: 404 },
    )
  },
}