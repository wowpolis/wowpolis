import { WOWPOLIS_EMAIL } from '$app/env/private'
import { configured, database } from '#lib/server/data.ts'
import type { Project } from '#lib/model.ts'
import type { PageServerLoad } from './$types'

export const load = (async ({ setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' })
  const email =
    WOWPOLIS_EMAIL && /^[^\s?&#@]+@[^\s?&#@]+\.[^\s?&#@]+$/.test(WOWPOLIS_EMAIL)
      ? WOWPOLIS_EMAIL
      : null
  const empty: Project[] = []
  if (!configured) return { projects: empty, email, unavailable: false }
  try {
    const projects: Project[] = await database()('wowpolis_index')
    if (
      !Array.isArray(projects) ||
      projects.some(
        (p) =>
          !p?.name ||
          !p.revision ||
          p.lines?.length !== 3 ||
          !Array.isArray(p.changes) ||
          p.changes.length !== Math.min(p.total, 3)
      )
    )
      throw new Error('Invalid project list.')
    return { projects, email, unavailable: false }
  } catch (error) {
    console.error('Wowpolis', error instanceof Error ? error.message : 'Project list unavailable')
    return { projects: empty, email, unavailable: true }
  }
}) satisfies PageServerLoad
