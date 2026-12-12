<script lang="ts">
  import { tick } from 'svelte'
  import Copy from './Copy.svelte'
  import Fold from './Fold.svelte'
  import Icon from './Icon.svelte'
  let { value, index }: { value: string; index?: number } = $props()
  let block: HTMLDivElement
  let pre = $state<HTMLPreElement>()
  let expanded = $state(false)
  const id = $props.id()
  const label = $derived(index === undefined ? 'install command' : `example ${index + 1}`)
  const code = $derived(value.replace(/\r\n?/g, '\n').replace(/\n+$/, ''))
  const long = $derived(code.split('\n', 4).length > 3)
  let origin: { x: number; y: number } | undefined

  $effect(() => {
    if (!pre) return
    const node = pre
    const observer = new ResizeObserver(() => {
      if (node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight)
        node.tabIndex = 0
      else node.removeAttribute('tabindex')
    })
    observer.observe(node)
    return () => observer.disconnect()
  })

  async function toggle() {
    expanded = !expanded
    await tick()
    if (!expanded && block.getBoundingClientRect().top < 96)
      block.scrollIntoView({ block: 'start' })
    block.querySelector<HTMLButtonElement>('.fold button')?.focus({ preventScroll: true })
  }

  function start(e: TouchEvent) {
    const touch = e.touches[0]
    origin =
      touch && e.touches.length === 1 && long && matchMedia('(max-width:800px)').matches
        ? { x: touch.clientX, y: touch.clientY }
        : undefined
  }
  function finish(e: TouchEvent) {
    const startPoint = origin
    origin = undefined
    const touch = e.changedTouches[0]
    if (!startPoint || !touch || e.touches.length) return
    const dx = touch.clientX - startPoint.x,
      dy = touch.clientY - startPoint.y
    if (Math.abs(dy) < 32 || Math.abs(dy) < 1.6 * Math.abs(dx)) return
    const fromHandle = e.target instanceof Element && e.target.closest('.control')
    const reading = expanded && pre && pre.getBoundingClientRect().bottom > window.innerHeight
    if (!fromHandle && reading) return
    if ((expanded && dy < 0) || (!expanded && dy > 0)) toggle()
  }
</script>

<div class="block" bind:this={block} class:install={index === undefined}>
  {#if index === undefined}
    <span class="prompt"><Icon name="terminal" size={18} /></span>
    <code>{value}</code>
    <Copy {value} {label} />
  {:else}
    <header>
      <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <Copy {value} {label} />
    </header>
    <div
      role="group"
      class="snippet"
      class:expanded
      class:long
      ontouchstart={start}
      ontouchend={finish}
      ontouchcancel={() => (origin = undefined)}
    >
      <pre {id} bind:this={pre} role="region" aria-label={`Python example ${index + 1}`}><code
          >{code}</code
        ></pre>
      {#if long}
        <div class="control">
          <Fold
            {label}
            controls={id}
            {expanded}
            up={expanded ? toggle : undefined}
            down={expanded ? undefined : toggle}
          />
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .block {
    --fold-color: #d6dedb;
    --fold-active: var(--mint);
    background: var(--code);
    color: #f1f3f2;
    border-radius: 16px;
    min-width: 0;
    padding: 0 15px 14px;
    box-shadow: 0 6px 16px #23261f07;
    scroll-margin-top: 106px;
  }
  header,
  .dots,
  .install,
  .prompt {
    display: flex;
    align-items: center;
  }
  header {
    height: 43px;
    justify-content: space-between;
    margin-right: -8px;
  }
  .dots {
    gap: 5px;
  }
  i {
    height: 6px;
    width: 6px;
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
  pre,
  code {
    font-family: inherit;
  }
  pre {
    margin: 0;
    padding: 0 0 3px;
    font-size: 12px;
    line-height: 1.75;
    max-height: 22rem;
    overflow: auto;
    tab-size: 4;
    scrollbar-width: thin;
    scrollbar-color: #717b7a transparent;
    outline-color: var(--mint);
    border-radius: 3px;
  }
  .control {
    display: none;
  }
  .install {
    min-height: 50px;
    gap: 13px;
    padding: 5px 7px 5px 16px;
    border-radius: 13px;
  }
  .install code {
    margin-right: auto;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  .prompt {
    color: var(--mint);
  }
  @media (max-width: 800px) {
    .block:not(.install) {
      padding: 0 14px 12px;
    }
    .block:has(.control) {
      padding-bottom: 0;
    }
    .control {
      display: block;
      touch-action: pan-x pinch-zoom;
    }
    pre {
      max-height: none;
      line-height: 1.7;
    }
    .long:not(.expanded) pre {
      max-height: 5.1em;
      overflow-y: hidden;
      mask-image: linear-gradient(black 58%, #0007);
      touch-action: pan-x pan-up pinch-zoom;
    }
    .long:not(.expanded) pre code {
      display: block;
      overflow: hidden;
      max-height: 5.1em;
      width: max-content;
    }
    .install {
      font-size: 12px;
      gap: 9px;
      padding-left: 13px;
    }
  }
</style>
