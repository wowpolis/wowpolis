import type { Change, Links, Project } from '../model.ts'
import { changes, examples, links, projects } from './validation.ts'

type Version = { version_id: string }
type Read = {
  wowpolis_index: [[], Project[]]
  wowpolis_changes: [[Version & { start_at: number }], Change[]]
  wowpolis_image: [[Version & { small: boolean }], string | null]
  wowpolis_examples: [[Version], string[] | null]
  wowpolis_links: [[Version], Links | null]
}

const validators: { [K in keyof Read]: (value: unknown) => value is Read[K][1] } = {
  wowpolis_index: projects,
  wowpolis_changes: changes,
  wowpolis_image: (value): value is string | null =>
    value === null || (typeof value === 'string' && value.startsWith('iVBORw0KGgo')),
  wowpolis_examples: (value) => value === null || examples(value),
  wowpolis_links: (value) => value === null || links(value)
}

function originOf(url: string) {
  const origin = URL.parse(url)
  const local = origin && ['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)
  if (
    !origin ||
    (origin.protocol !== 'https:' && !(local && origin.protocol === 'http:')) ||
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    !/^https?:\/\/[^/\\?#\s@]+\/?$/i.test(url)
  )
    throw new Error('Invalid Supabase origin.')
  return origin.origin
}

export function client(url: string, key: string) {
  const origin = originOf(url)
  if (key.length > 8192 || !/^sb_publishable_[\w.-]+$/.test(key))
    throw new Error('Set SUPABASE_PUBLISHABLE_KEY to a Supabase publishable key.')
  const headers = new Headers({
    apikey: key,
    'Content-Type': 'application/json',
    'Content-Profile': 'public',
    Accept: 'application/json'
  })
  return async function rpc<K extends keyof Read>(
    name: K,
    ...params: Read[K][0]
  ): Promise<Read[K][1]> {
    const response = await fetch(`${origin}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(params[0] ?? {}),
      redirect: 'error',
      signal: AbortSignal.timeout(10000)
    })
    if (!response.ok) {
      const problem = await response.json().catch(() => null)
      const code =
        typeof problem?.code === 'string' && /^(?:PGRST\d{3}|[A-Z0-9]{5})$/.test(problem.code)
          ? ` · ${problem.code}`
          : ''
      throw new Error(`public.${name} · HTTP ${response.status}${code}`)
    }
    const value: unknown = await response.json().catch(() => undefined)
    if (!validators[name](value)) throw new Error(`Invalid response from public.${name}.`)
    return value
  }
}
