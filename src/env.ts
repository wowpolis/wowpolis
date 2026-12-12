import { defineEnvVars } from '@sveltejs/kit/env'
const optional = { schema: (value: string | undefined) => value?.trim() || undefined }
export const variables = defineEnvVars({
  SUPABASE_URL: optional,
  SUPABASE_PUBLISHABLE_KEY: optional,
  WOWPOLIS_EMAIL: optional
})
