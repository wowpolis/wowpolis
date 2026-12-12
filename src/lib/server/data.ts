import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '$app/env/private'
import { client } from './rpc.ts'
export const configured = Boolean(SUPABASE_URL || SUPABASE_PUBLISHABLE_KEY)

export function database() {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY)
    throw new Error('Incomplete Supabase configuration.')
  return client(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
}
