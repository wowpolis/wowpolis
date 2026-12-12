import { checks } from './validate.ts'

type ParametersByName = {
  wowpolis_index: []
  wowpolis_changes: [{ version_id: string; start_at: number }]
  wowpolis_image: [{ version_id: string; small: boolean }]
  wowpolis_examples: [{ version_id: string }]
  wowpolis_links: [{ version_id: string }]
}

type Result<K extends keyof ParametersByName> = (typeof checks)[K] extends (
  value: unknown
) => value is infer T
  ? T
  : never

export function client(url: string, key: string) {
  const origin = new URL(url)
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)
  if (
    (origin.protocol !== 'https:' && !(local && origin.protocol === 'http:')) ||
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash
  ) {
    throw new Error('Invalid Supabase origin.')
  }
  const headers = new Headers({
    apikey: key,
    'Content-Type': 'application/json',
    Accept: 'application/json'
  })
  if (!key.startsWith('sb_publishable_')) {
    let valid = false
    try {
      const parts = key.split('.')
      valid =
        parts.length === 3 &&
        parts[1] !== undefined &&
        JSON.parse(Buffer.from(parts[1], 'base64url').toString()).role === 'anon'
    } catch {
      valid = false
    }
    if (!valid) throw new Error('Use a publishable or anon key on the server.')
    headers.set('Authorization', `Bearer ${key}`)
  }
  return async function rpc<K extends keyof ParametersByName>(
    name: K,
    ...params: ParametersByName[K]
  ): Promise<Result<K>> {
    const response = await fetch(`${origin.origin}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(params[0] ?? {}),
      redirect: 'error',
      signal: AbortSignal.timeout(10000)
    })
    if (!response.ok) throw new Error(`${name} failed with HTTP ${response.status}.`)
    const data: unknown = await response.json()
    if (!checks[name](data)) throw new Error(`Invalid response from ${name}.`)
    return data as Result<K>
  }
}
