export const rail = 39
export const header = 43
export const desktop = { gap: 15, padding: 15, foot: 14, line: 21, limit: 16 }
export const mobile = { gap: 12, padding: 14, foot: 12, line: 20.4, limit: 3 }

const minPanel = 168
const clearance = 4
type Layout = typeof desktop
export type Expansion = { index: number; width: number }

export function previewHeight(lines: number, layout: Layout) {
  const { line, limit, foot } = layout
  return header + Math.ceil(Math.min(lines, limit) * line) + (lines > limit ? rail : foot)
}

export function columns(available: number, widths: number[], expanded: Expansion | null) {
  const { padding, gap } = desktop
  const space = Math.max(0, available - gap * (widths.length - 1))
  const base = space / widths.length
  const fits = (width: number) => width <= base - padding * 2
  const selected = space > 0 && expanded && !fits(expanded.width) ? expanded : null
  const requested = selected ? Math.ceil(selected.width) + padding + rail + clearance : base
  const remaining = selected ? (space - requested) / (widths.length - 1) : base
  const foldOthers = selected !== null && remaining < minPanel
  const other = foldOthers ? rail : remaining

  return widths.map((width, index) => {
    const wide = selected?.index === index
    const size = wide ? space - other * (widths.length - 1) : other
    const folded = !wide && foldOthers
    return {
      wide,
      folded,
      side: wide || folded || (space > 0 && width > size - padding * 2),
      restore: !wide && fits(width),
      weight: base > 0 ? size / base : 1,
      wrapAt: wide ? Math.floor(size - padding - rail - clearance) : undefined
    }
  })
}

export function stackedColumn(available: number, width: number, original?: number) {
  const side = available > 0 && (original ?? width) > available - mobile.padding * 2
  const wide = side && original !== undefined
  return {
    wide,
    side,
    folded: false,
    restore: false,
    weight: 1,
    wrapAt: wide ? available - mobile.padding - rail - clearance : undefined
  }
}
