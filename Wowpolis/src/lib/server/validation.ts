import type { Change, Links, Project } from '../model.ts'

export const revisionPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function links(value: unknown): value is Links {
  return (
    record(value) &&
    typeof value.repo === 'string' &&
    /^[a-z\d][a-z\d-]{0,38}\/[a-z\d._-]{1,100}$/i.test(value.repo) &&
    !/\/\.{1,2}$/.test(value.repo) &&
    typeof value.package === 'string' &&
    /^[a-z\d](?:[a-z\d._-]{0,198}[a-z\d])?$/i.test(value.package)
  )
}

export function changes(value: unknown): value is Change[] {
  return (
    Array.isArray(value) &&
    value.length <= 5 &&
    value.every(
      (item) =>
        record(item) &&
        (item.kind === 'info' || item.kind === 'warn') &&
        typeof item.message === 'string' &&
        item.message.trim().length > 0 &&
        item.message.length <= 4000
    )
  )
}

function project(value: unknown): value is Project {
  return (
    record(value) &&
    typeof value.name === 'string' &&
    /^[a-z\d][a-z\d._ -]{0,79}$/i.test(value.name) &&
    !/[. ]$/.test(value.name) &&
    typeof value.revision === 'string' &&
    revisionPattern.test(value.revision) &&
    typeof value.summary === 'string' &&
    value.summary.trim().length > 0 &&
    value.summary.length <= 40000 &&
    Array.isArray(value.lines) &&
    value.lines.length === 3 &&
    value.lines.every((count) => Number.isSafeInteger(count) && count > 0) &&
    typeof value.total === 'number' &&
    Number.isInteger(value.total) &&
    value.total >= 0 &&
    value.total <= 10000 &&
    changes(value.changes) &&
    value.changes.length === Math.min(3, value.total) &&
    links(value)
  )
}

export function projects(value: unknown): value is Project[] {
  if (!Array.isArray(value) || !value.every(project)) return false
  return new Set(value.map((item) => item.revision)).size === value.length
}

export function examples(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((item) => typeof item === 'string' && item.trim().length > 0)
  )
}
