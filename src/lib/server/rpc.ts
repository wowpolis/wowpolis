import type { Change, Links, Project } from '../model.ts'

type Read = {
  wowpolis_index: [[], Project[]]
  wowpolis_changes: [[{ version_id: string; start_at: number }], Change[]]
  wowpolis_image: [[{ version_id: string; small: boolean }], string | null]
  wowpolis_examples: [[{ version_id: string }], string[] | null]
  wowpolis_links: [[{ version_id: string }], Links | null]
}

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
        JSON.parse(Buffer.from(parts[1], 'base64url').toString()).role === 'anon'
    } catch {
      valid = false
    }
    if (!valid) throw new Error('Use a publishable or anon key on the server.')
    headers.set('Authorization', `Bearer ${key}`)
  }
  return async function rpc<K extends keyof Read>(
    name: K,
    ...params: Read[K][0]
  ): Promise<Read[K][1]> {
    const response = await fetch(`${origin.origin}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(params[0] ?? {}),
      redirect: 'error',
      signal: AbortSignal.timeout(10000)
    })
    if (!response.ok) throw new Error(`${name} failed with HTTP ${response.status}.`)
    return await response.json()
  }
}
