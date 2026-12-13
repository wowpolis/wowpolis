<script lang="ts">
  import { tick } from 'svelte'
  import { MediaQuery } from 'svelte/reactivity'
  import Copy from './Copy.svelte'
  import Icon from './Icon.svelte'
  import {
    columns,
    desktop,
    header,
    mobile,
    rail,
    stackedColumn,
    type Expansion
  } from './example-layout.ts'

  let { values }: { values: string[] } = $props()
  const id = $props.id()
  const stacked = new MediaQuery('(max-width: 800px)')
  const snippets = $derived(
    values.map((value) => value.replace(/\r\n?/g, '\n').replace(/\n+$/, ''))
  )
  const layout = $derived(stacked.current ? mobile : desktop)
  let bounds = $state<DOMRectReadOnly>()
  const width = $derived(bounds?.width ?? 0)
  const blocks: HTMLDivElement[] = []
  const sizes = $state<DOMRectReadOnly[]>([])
  let expanded = $state<Expansion | null>(null)
  let tall = $state(false)
  const open = $state<boolean[]>([])
  const wrapped = $state<(number | undefined)[]>([])
  let gesture: { x: number; y: number; index: number } | undefined

  const panels = $derived.by(() => {
    const { line, limit, foot } = layout
    const widths = snippets.map((_, i) => sizes[i]?.width ?? 0)
    const tracks = stacked.current
      ? widths.map((size, i) => stackedColumn(width, size, wrapped[i]))
      : columns(width, widths, expanded)
    return tracks.map((track, i) => {
      const height = sizes[i]?.height ?? snippets[i].split('\n', limit + 1).length * line
      const long = height > limit * line + 0.5
      const full = stacked.current ? Boolean(open[i]) : tall
      const visible = long && !full ? limit * line : height
      const bottom = long ? rail : foot
      return {
        ...track,
        long,
        full,
        height: track.folded
          ? 0
          : header + Math.max(track.side ? 60 : 0, Math.ceil(visible)) + bottom
      }
    })
  })
  const rowHeight = $derived(Math.max(...panels.map((panel) => panel.height)))

  async function resize(index: number) {
    const panel = panels[index]
    const size = sizes[index]?.width
    if (stacked.current) wrapped[index] = panel.wide ? undefined : size
    else expanded = panel.wide || panel.restore || !size ? null : { index, width: size }
    await tick()
    const block = blocks[index]
    const top = block.getBoundingClientRect().top
    const height = stacked.current ? panels[index].height : rowHeight
    if (top + height < 96) block.scrollIntoView({ block: 'start' })
  }

  async function toggle(index: number) {
    const block = blocks[index]
    const collapse = panels[index].full
    if (stacked.current) open[index] = !collapse
    else tall = !collapse
    await tick()
    if (collapse && block.getBoundingClientRect().top < 96) block.scrollIntoView({ block: 'start' })
  }

  function start(event: TouchEvent, index: number) {
    gesture = undefined
    if (event.target instanceof Element && event.target.closest('header, button.side')) return
    const touch = event.touches[0]
    gesture =
      stacked.current && panels[index].long && event.touches.length === 1
        ? { x: touch.clientX, y: touch.clientY, index }
        : undefined
  }

  function finish(event: TouchEvent) {
    if (!gesture) return
    const { x, y, index } = gesture
    gesture = undefined
    const touch = event.changedTouches[0]
    const dx = touch.clientX - x
    const dy = touch.clientY - y
    if (Math.abs(dy) < 32 || Math.abs(dy) < 1.6 * Math.abs(dx)) return
    const handle = event.target instanceof Element && event.target.closest('.bottom')
    const { full, long } = panels[index]
    if (!long || (!handle && full && blocks[index].getBoundingClientRect().bottom > innerHeight))
      return
    if ((full && dy < 0) || (!full && dy > 0)) toggle(index)
  }
</script>

<div
  class="row"
  bind:contentRect={bounds}
  style:--gap={layout.gap + 'px'}
  style:--rail={rail + 'px'}
  style:--pad={layout.padding + 'px'}
  style:--foot={layout.foot + 'px'}
  style:--head={header + 'px'}
  style:--line={layout.line + 'px'}
>
  {#each snippets as code, i (i)}
    {@const panel = panels[i]}
    {@const label = `example ${i + 1}`}
    {@const target = `${id}-code-${i}`}
    {@const sideLabel = stacked.current
      ? panel.wide
        ? 'Unwrap lines in'
        : 'Wrap lines in'
      : panel.wide
        ? 'Narrow'
        : panel.restore
          ? 'Restore'
          : 'Widen'}
    <div
      bind:this={blocks[i]}
      class="block"
      class:folded={panel.folded}
      class:side={panel.side}
      class:bottom={panel.long && !panel.folded}
      class:wide={panel.wide}
      class:short={panel.long && !panel.full}
      style:--weight={panel.weight}
      style:height={(stacked.current ? panel.height : rowHeight) + 'px'}
      role="group"
      aria-label={`Python ${label}`}
      ontouchstart={(event) => start(event, i)}
      ontouchend={finish}
      ontouchcancel={() => (gesture = undefined)}
    >
      <div class="content" inert={panel.folded}>
        <header>
          <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <Copy value={values[i]} {label} />
        </header>
        <div class="window">
          <pre
            id={target}
            bind:contentRect={sizes[i]}
            style:max-width={panel.wrapAt === undefined ? undefined : panel.wrapAt + 'px'}
          ><code>{code}</code></pre>
        </div>
      </div>
      {#if panel.side || panel.long}
        <span class="line" aria-hidden="true"></span>
      {/if}
      {#if panel.side}
        <button
          type="button"
          class="side"
          aria-label={`${sideLabel} ${label}`}
          title={`${sideLabel} ${label}`}
          aria-controls={target}
          aria-expanded={panel.wide}
          onclick={() => resize(i)}
        >
          <span><Icon name="right" size={18} /></span>
        </button>
      {/if}
      {#if panel.long && !panel.folded}
        <button
          type="button"
          class="bottom"
          aria-label={`Show ${panel.full ? 'less' : 'more'} ${label}`}
          title={panel.full ? 'Show less' : 'Show more'}
          aria-controls={target}
          aria-expanded={panel.full}
          onclick={() => toggle(i)}
        >
          <span><Icon name="down" size={18} /></span>
        </button>
      {/if}
    </div>
  {/each}
</div>

<style>
  .row {
    grid-column: 1 / -1;
    display: flex;
    gap: var(--gap);
    min-width: 0;
    --inset: calc((var(--rail) - 1px) / 2);
    --motion: 0.42s var(--ease);
  }
  .block {
    flex: var(--weight) 1 0;
    position: relative;
    min-width: 0;
    overflow: clip;
    border-radius: 16px;
    scroll-margin-top: 106px;
    color: #f1f3f2;
    background: var(--code);
    box-shadow: 0 6px 16px #23261f07;
    transition:
      flex-grow var(--motion),
      height var(--motion);
  }
  .content {
    position: absolute;
    inset: 0;
    transition: opacity 0.2s ease 0.08s;
  }
  .folded .content {
    opacity: 0;
    transition-delay: 0s;
    pointer-events: none;
  }
  header,
  .dots {
    display: flex;
    align-items: center;
  }
  header {
    height: var(--head);
    justify-content: space-between;
    padding: 0 7px 0 var(--pad);
  }
  .dots {
    gap: 5px;
  }
  i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #c9d6d1;
    opacity: 0.85;
  }
  i:nth-child(2) {
    opacity: 0.56;
  }
  i:nth-child(3) {
    opacity: 0.28;
  }
  .window {
    position: absolute;
    inset: var(--head) var(--pad) var(--foot) var(--pad);
    overflow: clip;
  }
  .side .window {
    right: var(--rail);
  }
  .bottom .window {
    bottom: var(--rail);
  }
  .block.side:not(.wide) .window {
    mask-image: linear-gradient(to left, transparent, black 24px);
  }
  pre,
  code {
    font-family: inherit;
  }
  pre {
    margin: 0;
    width: max-content;
    font-size: 12px;
    line-height: var(--line);
    tab-size: 4;
  }
  .wide pre {
    white-space: break-spaces;
    overflow-wrap: anywhere;
  }
  .short .content {
    mask-image: linear-gradient(
      black calc(100% - var(--rail) - 28px),
      #0006 calc(100% - var(--rail))
    );
  }
  .line {
    position: absolute;
    inset: var(--head) var(--inset) var(--inset) var(--pad);
    pointer-events: none;
    color: #bfd4cf61;
    transition:
      color 0.25s,
      top var(--motion),
      bottom var(--motion);
  }
  .block.side .line {
    border-right: 1px solid;
  }
  .block.bottom .line {
    border-bottom: 1px solid;
  }
  .block.side.bottom .line {
    border-bottom-right-radius: 13px;
  }
  .block:has(> button[aria-expanded='true']) .line {
    color: #9aeccc80;
  }
  .block:has(> button:is(:hover, :focus-visible)) .line {
    color: #9aeccca6;
  }
  button {
    position: absolute;
    display: grid;
    place-items: center;
    color: #c2d9d2;
    outline-color: var(--mint);
    outline-offset: -5px;
    border-radius: 12px;
    transition:
      color 0.24s,
      top var(--motion),
      bottom var(--motion);
  }
  button.side {
    inset: var(--head) 0 var(--foot) auto;
    width: var(--rail);
  }
  .bottom button.side {
    bottom: var(--rail);
  }
  button.bottom {
    inset: auto var(--pad) 0;
    height: var(--rail);
    touch-action: pan-x pinch-zoom;
  }
  .side button.bottom {
    right: var(--rail);
  }
  button span {
    display: grid;
    place-items: center;
    background: var(--code);
    width: 31px;
    height: 31px;
    border-radius: 50%;
    transition:
      transform 0.25s var(--ease),
      rotate var(--motion),
      scale 0.18s;
  }
  button[aria-expanded='true'] span {
    rotate: 180deg;
  }
  button:is(:hover, :focus-visible),
  button[aria-expanded='true'] {
    color: var(--mint);
  }
  @media (hover: hover) {
    button.side:hover span {
      transform: translateX(2px);
    }
    button.bottom:hover span {
      transform: translateY(2px);
    }
  }
  button:active span {
    scale: 0.9;
  }
  .folded button.side {
    top: 0;
    bottom: 0;
  }
  .folded .line {
    inset: 14px var(--inset) 14px auto;
  }
  @media (max-width: 800px) {
    .row {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }
    .short .window {
      touch-action: pan-x pan-up pinch-zoom;
    }
  }
</style>
