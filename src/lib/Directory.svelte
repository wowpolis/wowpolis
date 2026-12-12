<script lang="ts">
  import { onMount, tick } from 'svelte'
  import Icon from './Icon.svelte'
  import Brand from './Brand.svelte'
  import { anchor, asset, type Project } from './model.ts'
  let { projects, email }: { projects: Project[]; email: string | null } = $props()
  let rail: HTMLDivElement
  let bar: HTMLElement
  let current = $state(0)
  let previous = $state(false)
  let next = $state(false)
  let slots = $state<number>()
  let arrows = $state(false)
  let frame = 0
  let missing = $state<Record<string, boolean>>({})

  function measure() {
    if (!rail) return
    previous = rail.scrollLeft > 1
    next = rail.scrollWidth - rail.clientWidth - rail.scrollLeft > 1
  }

  function reveal(index: number, instant = false) {
    const item = rail.children[index]
    if (!(item instanceof HTMLAnchorElement)) return
    const left = item.offsetLeft
    const right = left + item.offsetWidth - rail.clientWidth
    if (left < rail.scrollLeft || right > rail.scrollLeft) {
      rail.scrollTo({
        left: Math.max(right, Math.min(left, rail.scrollLeft)),
        behavior: instant ? 'instant' : 'auto'
      })
    }
  }

  function page(direction: number) {
    if (slots === projects.length) {
      const target = rail.children[current + direction]
      if (target instanceof HTMLAnchorElement) target.click()
    } else rail.scrollBy({ left: direction * rail.clientWidth })
  }

  function key(event: KeyboardEvent, index: number) {
    const target = (
      { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: projects.length - 1 } as Record<
        string,
        number
      >
    )[event.key]
    if (target === undefined) return
    event.preventDefault()
    const to = Math.max(0, Math.min(target, projects.length - 1))
    const targetLink = rail.children[to]
    if (!(targetLink instanceof HTMLAnchorElement)) return
    targetLink.focus({ preventScroll: true })
    reveal(to)
  }

  function track() {
    frame = 0
    const boundary = Math.max(bar.getBoundingClientRect().bottom + 40, innerHeight * 0.32)
    let low = 0,
      high = projects.length
    while (low + 1 < high) {
      const mid = Math.floor((low + high) / 2)
      const project = projects[mid]
      if (!project) return
      const node = document.getElementById(anchor(project))
      if (node && node.getBoundingClientRect().top <= boundary) low = mid
      else high = mid
    }
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
      low = projects.length - 1
    if (current !== low) {
      current = low
      reveal(low)
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(track)
  }

  onMount(() => {
    const touch = matchMedia('(pointer:coarse), (hover:none), (max-width:640px)')
    async function layout() {
      const css = getComputedStyle(bar)
      const unit = parseFloat(css.getPropertyValue('--unit'))
      const button = parseFloat(css.getPropertyValue('--button'))
      const available = bar.clientWidth - button - parseFloat(css.columnGap) - 18
      arrows = !touch.matches && projects.length > 1
      slots = Math.min(
        projects.length,
        Math.max(1, Math.floor((available - (arrows ? 88 : 0)) / unit))
      )
      await tick()
      if (!rail) return
      reveal(current, true)
      measure()
      schedule()
    }
    const size = new ResizeObserver(layout)
    size.observe(bar)
    const changes = new ResizeObserver(schedule)
    changes.observe(document.body)
    touch.addEventListener('change', layout)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', layout)
    layout()
    return () => {
      changes.disconnect()
      size.disconnect()
      touch.removeEventListener('change', layout)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', layout)
      cancelAnimationFrame(frame)
    }
  })
</script>

<nav bind:this={bar} aria-label="Wowland projects">
  <Brand {projects} {email} />
  <div class="capsule" style:--slots={slots ?? projects.length}>
    {#if arrows}
      <button
        onclick={() => page(-1)}
        disabled={slots === projects.length ? current === 0 : !previous}
        aria-label="Previous projects"
      >
        <Icon name="left" />
      </button>
    {/if}
    <div class="rail" bind:this={rail} onscroll={measure}>
      {#each projects as item, index (item.revision)}
        <a
          href={`#${anchor(item)}`}
          title={item.name}
          aria-label={item.name}
          aria-current={current === index ? 'location' : undefined}
          onkeydown={(e) => key(e, index)}
        >
          <span>
            {#if missing[item.revision]}
              {item.name.slice(0, 1)}
            {:else}
              <img
                src={asset(item, 'thumb.png')}
                loading="lazy"
                alt=""
                onerror={() => (missing[item.revision] = true)}
              />
            {/if}
          </span>
        </a>
      {/each}
    </div>
    {#if arrows}
      <button
        onclick={() => page(1)}
        disabled={slots === projects.length ? current === projects.length - 1 : !next}
        aria-label="Next projects"
      >
        <Icon name="right" />
      </button>
    {/if}
  </div>
</nav>

<style>
  nav,
  .capsule,
  .rail {
    display: flex;
    align-items: center;
  }
  nav {
    position: sticky;
    top: max(8px, env(safe-area-inset-top));
    z-index: 5;
    width: 100%;
    justify-content: center;
    gap: 14px;
    margin: 20px auto 42px;
    --unit: 66px;
  }
  .capsule {
    max-width: calc(100% - var(--button) - 14px);
    padding: 5px 8px;
    border-radius: 100px;
    border: 1px solid var(--border);
    background: var(--glass);
    backdrop-filter: blur(18px);
    box-shadow: var(--shadow);
  }
  .rail {
    position: relative;
    width: calc(var(--slots) * var(--unit));
    overflow: auto hidden;
    scrollbar-width: none;
    scroll-behavior: smooth;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
  }
  .rail::-webkit-scrollbar {
    display: none;
  }
  .rail a {
    flex: none;
    width: var(--unit);
    height: var(--button);
    display: grid;
    place-items: center;
    scroll-snap-align: start;
    outline-offset: -3px;
    border-radius: 50%;
  }
  .rail span,
  button {
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--soft);
    border: 1px solid var(--border);
    transition:
      transform 0.26s var(--ease),
      border-color 0.23s,
      background 0.23s,
      box-shadow 0.23s;
  }
  .rail span {
    width: calc(var(--button) - 10px);
    aspect-ratio: 1;
    position: relative;
    overflow: hidden;
    font-weight: 700;
  }
  .rail img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
  }
  [aria-current] span {
    border-color: var(--text);
    background: var(--surface);
    box-shadow:
      0 0 0 2px var(--surface),
      0 0 0 4px var(--ring);
  }
  button {
    height: 36px;
    width: 36px;
    flex: none;
    margin: 0 4px;
  }
  button:disabled {
    opacity: 0.42;
    cursor: default;
  }
  @media (hover: hover) {
    a:hover span,
    button:enabled:hover {
      transform: translateY(-2px);
      background: var(--surface);
      border-color: var(--secondary);
    }
    a:hover img {
      transform: scale(1.055);
    }
  }
  a:active span,
  button:enabled:active {
    transform: scale(0.87);
  }
  img {
    transition: transform 0.24s var(--ease);
  }
  @media (max-width: 640px) {
    nav {
      --unit: 52px;
      gap: 10px;
      margin: 12px auto 27px;
    }
    .capsule {
      padding-block: 3px;
      max-width: calc(100% - var(--button) - 10px);
    }
  }
  @media (max-width: 355px) {
    nav {
      --unit: 48px;
    }
  }
</style>
