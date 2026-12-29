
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

export interface Env {
  SUPABASE_URL: string
  SUPABASE_PUBLISHABLE_KEY: string
  AI: WorkersAI
}

export function createSupabaseClient(env: Env) {
  return createClient(
    env.SUPABASE_URL,
    env.SUPABASE_PUBLISHABLE_KEY,
  )
}
