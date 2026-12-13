export type Change = { kind: 'info' | 'warn'; message: string }
export type Links = { repo: string; package: string }
export type Project = Links & {
  name: string
  revision: string
  summary: string
  lines: number[]
  total: number
  changes: Change[]
}
export type Counts = { stars: number | null; downloads: number | null }

export function validCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

export const organization = 'https://github.com/Wowpolis'
export const github = (p: Links) => `https://github.com/${p.repo}`
export const pypi = (p: Links) => `https://pypi.org/project/${p.package}/`
export const packageSlug = (p: Links) => p.package.toLowerCase().replace(/[-_.]+/g, '-')
export const pepy = (p: Links) => `https://pepy.tech/projects/${packageSlug(p)}`
export const anchor = (p: Project) => `project-${p.name.toLowerCase().replaceAll(' ', '+')}`
export const asset = (p: Project, path: string) => `/project/${p.revision}/${path}`

export function compact(value: number) {
  if (value < 1000) return String(value)
  const units = ['k', 'm', 'b', 't', 'q']
  const unit = units.findIndex((_, i) => value < 1000 ** (i + 2))
  const size = 1000 ** (unit + 1)
  const scale = value < 10 * size ? 10 : 1
  const digits = Math.floor((value * scale) / size) / scale
  return `${digits}${units[unit]}+`
}
