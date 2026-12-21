export async function healthRoute(databaseConnected: boolean): Promise<Response> {
  return Response.json({
    status: 'ok',
    service: 'researchmate-ai',
    database: databaseConnected ? 'connected' : 'unavailable',
    timestamp: new Date().toISOString(),
  })
}