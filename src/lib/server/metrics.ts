import { packageSlug, validCount, type Links, type Counts } from '../model.ts'

type Pending = { expires: number; value: Promise<number | null> }
const cache = new Map<string, Pending>()

async function monthlyDownloads(response: Response) {
  if (!response.headers.get('content-type')?.startsWith('image/svg+xml')) return null
  const badge = await response.text()
  if (
    badge.length > 16_384 ||
    !badge.trimEnd().endsWith('</svg>') ||
    !badge.includes('>downloads/month</text>')
  )
    return null
  let count: number | null = null
  for (const match of badge.matchAll(/<text\b[^>]*>\s*([0-9]{1,16})\s*<\/text>/g)) {
    const value = Number(match[1])
    if (count !== null && value !== count) return null
    count = value
  }
  return count
}

async function githubStars(response: Response) {
  const repo: { stargazers_count?: unknown } | null = await response.json()
  return repo?.stargazers_count
}

function count(
  url: string,
  ttl: number,
  accept: string,
  read: (response: Response) => Promise<unknown>
) {
  const previous = cache.get(url)
  if (previous && previous.expires > Date.now()) return previous.value
  if (cache.size >= 1000) cache.delete(cache.keys().next().value!)
  const entry: Pending = {
    expires: Date.now() + ttl,
    value: fetch(url, {
      signal: AbortSignal.timeout(9000),
      redirect: 'error',
      headers: {
        Accept: accept,
        'User-Agent': 'Wowpolis (https://github.com/Wowpolis)'
      }
    })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const result = await read(response)
        if (!validCount(result)) throw new Error()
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
  const [stars, downloads] = await Promise.all([
    count(`https://api.github.com/repos/${links.repo}`, 3_600_000, 'application/json', githubStars),
    count(
      `https://api.pepy.tech/personalized-badge/${packageSlug(links)}?period=month&units=none`,
      43_200_000,
      'image/svg+xml',
      monthlyDownloads
    )
  ])
  return { stars, downloads }
}
