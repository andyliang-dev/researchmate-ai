export async function healthRoute(): Promise<Response> {
  return Response.json({
    status: 'NOT ok',
    service: 'researchmate-ai',
    timestamp: new Date().toISOString(),
  })
}