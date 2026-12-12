import type { Links, Counts } from '../model.ts'

type Pending = { expires: number; value: Promise<number | null> }
const cache = new Map<string, Pending>()

function count(
  url: string,
  ttl: number,
  field: (data: { stargazers_count?: unknown; data?: { last_month?: unknown } }) => unknown
) {
  const previous = cache.get(url)
  if (previous && previous.expires > Date.now()) return previous.value
  if (cache.size >= 1000) cache.delete(cache.keys().next().value!)
  const entry: Pending = {
    expires: Date.now() + ttl,
    value: fetch(url, {
      signal: AbortSignal.timeout(4500),
      redirect: 'error',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Wowpolis (https://github.com/Wowpolis)'
      }
    })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const result = field(await response.json())
        if (typeof result !== 'number' || !Number.isSafeInteger(result) || result < 0)
          throw new Error()
        return result
      })
      .catch(() => {
        entry.expires = Date.now() + 15 * 60_000
        return null
      })
  }
  cache.set(url, entry)
  return entry.value
}

export async function metrics(links: Links): Promise<Counts> {
  const project = links.package.toLowerCase().replace(/[-_.]+/g, '-')
  const [stars, downloads] = await Promise.all([
    count(`https://api.github.com/repos/${links.repo}`, 3_600_000, (data) => data.stargazers_count),
    count(
      `https://pypistats.org/api/packages/${project}/recent`,
      86_400_000,
      (data) => data.data?.last_month
    )
  ])
  return { stars, downloads }
}
