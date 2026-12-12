import type { Change, Links, Project } from '../model.ts'

export const revisionPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function links(value: unknown): value is Links {
  return (
    record(value) &&
    typeof value.repo === 'string' &&
    /^[a-z\d-]{1,39}\/(?!\.{1,2}$)[a-z\d._-]{1,100}$/i.test(value.repo) &&
    typeof value.package === 'string' &&
    /^[a-z\d](?:[a-z\d._-]{0,198}[a-z\d])?$/i.test(value.package)
  )
}

function changes(value: unknown): value is Change[] {
  return (
    Array.isArray(value) &&
    value.length <= 5 &&
    value.every(
      (entry: unknown) =>
        record(entry) &&
        (entry.kind === 'info' || entry.kind === 'warn') &&
        typeof entry.message === 'string' &&
        entry.message.trim().length > 0
    )
  )
}

function project(value: unknown): value is Project {
  return (
    record(value) &&
    typeof value.name === 'string' &&
    /^[a-z\d][a-z\d._ -]{0,79}$/i.test(value.name) &&
    typeof value.revision === 'string' &&
    revisionPattern.test(value.revision) &&
    typeof value.summary === 'string' &&
    value.summary.trim().length > 0 &&
    Array.isArray(value.lines) &&
    value.lines.length === 3 &&
    value.lines.every((n) => Number.isSafeInteger(n) && n > 0) &&
    typeof value.total === 'number' &&
    Number.isInteger(value.total) &&
    value.total >= 0 &&
    value.total <= 10000 &&
    changes(value.changes) &&
    value.changes.length === Math.min(3, value.total) &&
    links(value)
  )
}

export const checks = {
  wowpolis_index(value: unknown): value is Project[] {
    return (
      Array.isArray(value) &&
      value.every(project) &&
      new Set(value.map((item) => item.revision)).size === value.length &&
      new Set(value.map((item) => item.name.toLowerCase())).size === value.length
    )
  },
  wowpolis_changes: changes,
  wowpolis_image(value: unknown): value is string | null {
    return value === null || (typeof value === 'string' && value.startsWith('iVBORw0KGgo'))
  },
  wowpolis_examples(value: unknown): value is [string, string, string] | null {
    return (
      value === null ||
      (Array.isArray(value) &&
        value.length === 3 &&
        value.every((item) => typeof item === 'string' && item.length > 0))
    )
  },
  wowpolis_links(value: unknown): value is Links | null {
    return value === null || links(value)
  }
}
