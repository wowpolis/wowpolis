import { database } from '#lib/server/data.ts'
import { metrics } from '#lib/server/metrics.ts'
import { revisionPattern } from '#lib/server/validation.ts'
import type { RequestHandler } from './$types'

const assets = new Set(['stats', 'examples', 'changes', 'sprite.png', 'thumb.png'])
const revisionHeaders = {
  'cache-control': 'public, max-age=86400, immutable',
  'vercel-cdn-cache-control': 'public, max-age=86400'
}

function unavailable(status: 400 | 404 | 503) {
  return new Response(null, { status, headers: { 'cache-control': 'no-store' } })
}

export const GET: RequestHandler = async ({ params, url }) => {
  const { revision, asset } = params
  if (!revisionPattern.test(revision) || !assets.has(asset)) return unavailable(404)
  const args = { version_id: revision }
  try {
    const rpc = database()
    if (asset === 'stats') {
      const links = await rpc('wowpolis_links', args)
      if (!links) return unavailable(404)
      return Response.json(await metrics(links), {
        headers: {
          'cache-control': 'public, max-age=900',
          'vercel-cdn-cache-control': 'public, max-age=900, stale-while-revalidate=300'
        }
      })
    }
    if (asset === 'examples') {
      const snippets = await rpc('wowpolis_examples', args)
      return snippets ? Response.json(snippets, { headers: revisionHeaders }) : unavailable(404)
    }
    if (asset === 'changes') {
      const offsets = url.searchParams.getAll('offset')
      const offset = Number(offsets[0])
      if (
        offsets.length !== 1 ||
        !/^[1-9]\d{0,3}$/.test(offsets[0]) ||
        offset < 3 ||
        (offset - 3) % 5 !== 0
      )
        return unavailable(400)
      const page = await rpc('wowpolis_changes', { ...args, start_at: offset })
      return page.length ? Response.json(page, { headers: revisionHeaders }) : unavailable(404)
    }
    const content = await rpc('wowpolis_image', { ...args, small: asset === 'thumb.png' })
    if (!content) return unavailable(404)
    return new Response(Buffer.from(content, 'base64'), {
      headers: {
        ...revisionHeaders,
        'content-type': 'image/png',
        'x-content-type-options': 'nosniff'
      }
    })
  } catch (error) {
    console.error('Wowpolis', error instanceof Error ? error.message : 'Project asset unavailable')
    return unavailable(503)
  }
}
