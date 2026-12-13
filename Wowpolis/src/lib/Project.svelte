<script lang="ts">
  import { onMount } from 'svelte'
  import Artwork from './Artwork.svelte'
  import Icon from './Icon.svelte'
  import Examples from './Examples.svelte'
  import Copy from './Copy.svelte'
  import { desktop, mobile, previewHeight } from './example-layout.ts'
  import Changes from './Changes.svelte'
  import {
    github,
    pypi,
    compact,
    validCount,
    anchor,
    asset,
    type Counts,
    type Project
  } from './model.ts'

  let { project }: { project: Project } = $props()
  const title = $props.id()
  const install = $derived(`pip install ${project.package}`)
  let stale = $state(false)
  let article: HTMLElement
  let examples = $state<string[]>([])
  let failed = $state(false)
  let counts = $state<Counts>({ stars: null, downloads: null })
  const controller = new AbortController()

  async function loadExamples() {
    failed = false
    try {
      const response = await fetch(asset(project, 'examples'), {
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)])
      })
      if (response.status === 404) stale = true
      if (!response.ok) throw new Error()
      const result = await response.json()
      if (
        !Array.isArray(result) ||
        result.length !== 3 ||
        result.some((v) => typeof v !== 'string')
      )
        throw new Error()
      examples = result
    } catch {
      failed = true
    }
  }

  onMount(() => {
    function load() {
      loadExamples()
      fetch(asset(project, 'stats'), { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) return
          const data: Partial<Counts> | null = await response.json()
          counts = {
            stars: validCount(data?.stars) ? data.stars : null,
            downloads: validCount(data?.downloads) ? data.downloads : null
          }
        })
        .catch(() => undefined)
    }
    if (typeof IntersectionObserver === 'undefined') {
      load()
      return () => controller.abort()
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          load()
        }
      },
      { rootMargin: '500px 0px' }
    )
    observer.observe(article)
    return () => {
      observer.disconnect()
      controller.abort()
    }
  })
</script>

<article bind:this={article} id={anchor(project)} aria-labelledby={title}>
  <header>
    <a
      class="sprite"
      href={github(project)}
      target="_blank"
      rel="noreferrer"
      title="Open on GitHub"
      aria-label={`Open ${project.name} on GitHub`}
    >
      <span class="portrait">
        <Artwork src={asset(project, 'sprite.png')} minimum={864} loading="lazy" />
      </span>
      <span class="badge"><Icon name="external" size={16} /></span>
    </a>
    <div class="detail">
      <div class="heading">
        <h2 id={title}>{project.name}</h2>
        <div class="stats">
          {#if counts.stars !== null}
            <a
              href={github(project)}
              target="_blank"
              rel="noreferrer"
              title={`${counts.stars} GitHub stars`}
              aria-label={`${compact(counts.stars)} GitHub stars`}
            >
              <Icon name="star" size={15} />{compact(counts.stars)}
            </a>
          {/if}
          {#if counts.downloads !== null}
            <a
              href={pypi(project)}
              target="_blank"
              rel="noreferrer"
              title={`${counts.downloads} downloads in the last 30 days · View on PyPI`}
              aria-label={`${compact(counts.downloads)} downloads per month · View ${project.package} on PyPI`}
            >
              <Icon name="download" size={16} />{compact(counts.downloads)}<span>/mo</span>
            </a>
          {/if}
        </div>
      </div>
      <p>{project.summary}</p>
      <div class="installation">
        <Icon name="terminal" size={18} />
        <code>{install}</code>
        <Copy value={install} label="install command" />
      </div>
    </div>
  </header>
  <section
    class="examples"
    aria-label={`${project.name} examples`}
    aria-busy={!examples.length && !failed}
  >
    {#if failed}
      {#if stale}
        <button onclick={() => location.reload()}><Icon name="reload" />Refresh project</button>
      {:else}
        <button onclick={loadExamples}><Icon name="reload" />Retry examples</button>
      {/if}
    {:else if examples.length}
      <Examples values={examples} />
    {:else}
      {#each project.lines as lines}
        <div
          class="loading"
          style:--desktop={previewHeight(lines, desktop) + 'px'}
          style:--mobile={previewHeight(lines, mobile) + 'px'}
          aria-hidden="true"
        ></div>
      {/each}
    {/if}
  </section>
  <Changes {project} />
</article>

<style>
  article {
    display: grid;
    gap: 25px;
    grid-template-columns: minmax(0, 1fr);
    scroll-margin-top: calc(116px + env(safe-area-inset-top));
  }
  article:not(:first-child) {
    margin-top: 62px;
    padding-top: 56px;
    border-top: 1px solid var(--border-strong);
  }
  header,
  .heading,
  .stats,
  .stats a {
    display: flex;
    align-items: center;
  }
  header {
    gap: clamp(28px, 4vw, 48px);
  }
  .sprite {
    position: relative;
    display: grid;
    place-items: center;
    width: clamp(164px, 18vw, 208px);
    aspect-ratio: 1;
    flex-shrink: 0;
    border-radius: 50%;
    border: 1px solid var(--border-strong);
    background: var(--mint);
    box-shadow: 0 0 0 0 transparent;
    transition:
      border-color 0.35s,
      box-shadow 0.48s var(--ease),
      transform 0.38s var(--ease);
  }
  .sprite:is(:hover, :focus-visible) {
    border-color: var(--ring);
    box-shadow:
      0 0 0 3px var(--ring),
      0 6px 24px #65d8ae36;
    transform: translateY(-3px);
  }
  .sprite:active {
    transform: scale(0.96);
  }
  .portrait {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    overflow: hidden;
    --artwork-scale: 1.3;
  }
  .badge {
    display: grid;
    place-items: center;
    position: absolute;
    bottom: 5%;
    right: 5%;
    width: 34px;
    height: 34px;
    border: 1px solid var(--border-strong);
    border-radius: 50%;
    background: var(--surface);
    transition:
      color 0.3s,
      border-color 0.3s,
      background-color 0.3s,
      transform 0.38s var(--ease);
  }
  .sprite:is(:hover, :focus-visible) .badge {
    color: var(--accent);
    background-color: var(--mint-surface);
    border-color: var(--ring);
    transform: translate(2px, -2px);
  }
  .detail {
    min-width: 0;
    flex: 1;
  }
  .heading {
    flex-wrap: wrap;
    column-gap: 22px;
    row-gap: 9px;
  }
  h2 {
    margin: 0;
    font-size: clamp(32px, 4vw, 44px);
    letter-spacing: -0.06em;
    line-height: 1.13;
    overflow-wrap: anywhere;
  }
  .stats {
    gap: 8px;
    flex-wrap: wrap;
  }
  .stats:empty {
    display: none;
  }
  .stats a {
    padding: 7px 11px;
    font-size: 12px;
    font-weight: 600;
    gap: 6px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 24px;
  }
  .stats a:hover {
    border-color: var(--border-strong);
    background: var(--soft);
  }
  .stats span {
    margin-left: -5px;
    font-size: 10px;
    font-weight: 400;
    color: var(--secondary);
  }
  p {
    margin: 13px 0 18px;
    color: var(--secondary);
    font-size: 14px;
    line-height: 1.8;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
  .installation {
    display: flex;
    align-items: center;
    min-height: 50px;
    gap: 13px;
    padding: 5px 7px 5px 16px;
    border-radius: 13px;
    background: var(--code);
    color: var(--mint);
    box-shadow: 0 6px 16px #23261f07;
  }
  .installation code {
    color: #f1f3f2;
    font: inherit;
    margin-right: auto;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  .examples {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
  }
  .loading {
    border-radius: 16px;
    background: var(--soft);
    min-height: var(--desktop);
  }
  .examples button {
    grid-column: 1/-1;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    padding: 18px;
    border-radius: 13px;
    background: var(--soft);
  }
  @media (max-width: 800px) {
    .installation {
      font-size: 12px;
      gap: 9px;
      padding-left: 13px;
    }
    .examples {
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }
    .loading {
      min-height: var(--mobile);
    }
    article {
      gap: 20px;
    }
  }
  @media (max-width: 640px) {
    article {
      scroll-margin-top: calc(88px + env(safe-area-inset-top));
    }
    article:not(:first-child) {
      margin-top: 32px;
      padding-top: 32px;
    }
    header {
      display: grid;
      grid-template-columns: clamp(86px, 26vw, 128px) minmax(0, 1fr);
      gap: 15px;
    }
    .sprite {
      width: 100%;
    }
    .badge {
      width: 26px;
      height: 26px;
      right: 0;
      bottom: 0;
    }
    .detail {
      display: contents;
    }
    .heading {
      flex-direction: column;
      align-items: flex-start;
    }
    h2 {
      font-size: clamp(25px, 7vw, 34px);
    }
    p,
    .installation {
      grid-column: 1/-1;
    }
    p {
      margin: 0;
      font-size: 13px;
      line-height: 1.75;
    }
    .stats {
      gap: 4px;
    }
    .stats a {
      font-size: 11px;
      gap: 5px;
      padding: 6px 7px;
    }
    .stats span {
      margin-left: -4px;
    }
  }
</style>
