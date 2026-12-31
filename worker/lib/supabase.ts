
import { createClient } from '@supabase/supabase-js'

export interface WorkersAI {
  run(
    model: string,
    inputs: {
      text: string[]
      pooling?: 'mean' | 'cls'
    },
  ): Promise<{
    shape: number[]
    data: number[][]
  }>
}

export interface IngestionJob {
  documentId: string
  userId: string
}

export interface Env {
  SUPABASE_URL: string
  SUPABASE_PUBLISHABLE_KEY: string
  SUPABASE_SECRET_KEY: string
  AI: WorkersAI
  DOCUMENT_QUEUE: Queue<IngestionJob>
}

export function createSupabaseClient(
  env: Env,
  accessToken?: string,
) {
  return createClient(
    env.SUPABASE_URL,
    env.SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: accessToken
        ? {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        : undefined,
    },
  )
}

export function createSupabaseAdminClient(env: Env) {
  return createClient(
    env.SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  )
}
