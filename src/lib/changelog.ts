import { asset, type Change, type Project } from './model.ts'

export const pageSize = 5
export class StaleProject extends Error {}

export async function changePage(project: Project, offset: number, signal: AbortSignal) {
  const response = await fetch(asset(project, `changes?offset=${offset}`), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)])
  })
  if (response.status === 404) throw new StaleProject()
  if (!response.ok) throw new Error('Changelog unavailable')
  const entries: Change[] = await response.json()
  if (
    !Array.isArray(entries) ||
    entries.length !== Math.min(pageSize, project.total - offset) ||
    !entries.every(
      (item) => (item?.kind === 'info' || item?.kind === 'warn') && typeof item.message === 'string'
    )
  )
    throw new Error('Invalid changelog page')
  return entries
}

export function countWarnings(entries: Change[]) {
  return entries.filter((entry) => entry.kind === 'warn').length
}

export async function projectWarnings(project: Project, signal: AbortSignal) {
  let total = countWarnings(project.changes)
  for (let offset = project.changes.length; offset < project.total; offset += pageSize) {
    signal.throwIfAborted()
    total += countWarnings(await changePage(project, offset, signal))
  }
  return total
}
