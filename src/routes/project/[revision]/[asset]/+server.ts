import { database } from '#lib/server/data.ts'
import { revisionPattern } from '#lib/server/validation.ts'
import { metrics } from '#lib/server/metrics.ts'
import type { RequestHandler } from './$types'

const missing = () => new Response(null, { status: 404 })

export const GET: RequestHandler = async ({ params, url }) => {
  const { revision, asset } = params
  if (!revisionPattern.test(revision)) return missing()
  const args = { version_id: revision }
  try {
    const rpc = database()
    if (asset === 'stats') {
      const links = await rpc('wowpolis_links', args)
      if (!links) return missing()
      return Response.json(await metrics(links), {
        headers: { 'cache-control': 'public, max-age=900' }
      })
    }
    const headers = { 'cache-control': 'public, max-age=86400, immutable' }
    if (asset === 'examples') {
      const snippets = await rpc('wowpolis_examples', args)
      return snippets ? Response.json(snippets, { headers }) : missing()
    }
    if (asset === 'changes') {
      const raw = url.searchParams.get('offset')
      const offset = Number(raw)
      if (!raw || !/^[1-9]\d{0,3}$/.test(raw) || offset < 3 || (offset - 3) % 5 !== 0)
        return new Response(null, { status: 400 })
      const page = await rpc('wowpolis_changes', { ...args, start_at: offset })
      return page.length ? Response.json(page, { headers }) : missing()
    }
    if (asset === 'sprite.png' || asset === 'thumb.png') {
      const content = await rpc('wowpolis_image', { ...args, small: asset === 'thumb.png' })
      if (!content) return missing()
      return new Response(Buffer.from(content, 'base64'), {
        headers: { ...headers, 'content-type': 'image/png', 'x-content-type-options': 'nosniff' }
      })
    }
    return missing()
  } catch (error) {
    console.error('Wowpolis', error instanceof Error ? error.message : 'Project asset unavailable')
    return new Response(null, { status: 503, headers: { 'cache-control': 'no-store' } })
  }
}
