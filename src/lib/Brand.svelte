<script lang="ts">
  import { onDestroy } from 'svelte'
  import { SvelteMap } from 'svelte/reactivity'
  import { countWarnings, projectWarnings } from './changelog.ts'
  import { github, organization, pypi, type Project } from './model.ts'
  import Artwork from './Artwork.svelte'
  import Icon from './Icon.svelte'

  let { projects, email }: { projects: Project[]; email: string | null } = $props()
  let modal: HTMLDialogElement
  let controller: AbortController | undefined
  const warnings = new SvelteMap<string, number | null>()
  const total = $derived(projects.reduce((sum, item) => sum + item.total, 0))
  const allWarnings = $derived.by(() => {
    let count = 0
    for (const project of projects) {
      const value = warnings.get(project.revision)
      if (value == null) return value
      count += value
    }
    return count
  })

  function open() {
    modal.showModal()
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller
    const queue: Project[] = []
    for (const project of projects) {
      if (warnings.get(project.revision) != null) continue
      if (project.total === project.changes.length) {
        warnings.set(project.revision, countWarnings(project.changes))
      } else {
        warnings.delete(project.revision)
        queue.push(project)
      }
    }
    const pending = queue.values()

    async function load() {
      for (const project of pending) {
        if (signal.aborted) return
        const count = await projectWarnings(project, signal).catch(() => null)
        if (!signal.aborted) warnings.set(project.revision, count)
      }
    }

    for (let i = 0; i < Math.min(queue.length, 3); i++) void load()
  }

  onDestroy(() => controller?.abort())
</script>

{#snippet counts(warn: number | null | undefined, changes: number)}
  <span class="counts" aria-busy={warn === undefined}>
    {#if warn == null}
      <span>{warn === null ? 'Counts unavailable' : 'Counting…'}</span>
    {:else}
      <span class="warnings" title="Warnings">
        <Icon name="warn" size={14} />{warn}<span class="sr-only"> warnings</span>
      </span>
      <span title="Information">
        <Icon name="info" size={14} />{changes - warn}<span class="sr-only">
          information updates
        </span>
      </span>
    {/if}
  </span>
{/snippet}

<button
  class="mark"
  aria-label="Wowpolis contact and links"
  aria-haspopup="dialog"
  title="Wowpolis"
  onclick={open}
>
  <Artwork src="/mark.svg" mark />
</button>

<dialog
  bind:this={modal}
  aria-labelledby="origin"
  closedby="any"
  onclose={() => controller?.abort()}
>
  <header>
    <h2 id="origin">Wowpolis</h2>
    <button class="close" aria-label="Close" onclick={() => modal.close()}>
      <Icon name="close" />
    </button>
  </header>
  {#if email}
    <a href={`mailto:${email}`}><Icon name="mail" />{email}</a>
  {/if}
  <a href={organization} target="_blank" rel="noreferrer" aria-label="Wowpolis on GitHub">
    <Icon name="github" /> Wowpolis
  </a>
  {#if projects.length}
    <ul aria-label="Projects">
      {#each projects as item (item.revision)}
        <li>
          <div class="summary">
            <strong>{item.name}</strong>
            {@render counts(warnings.get(item.revision), item.total)}
          </div>
          <a
            href={github(item)}
            aria-label={`GitHub · ${item.name}`}
            rel="noreferrer"
            target="_blank"
          >
            GitHub
          </a>
          <a href={pypi(item)} aria-label={`PyPI · ${item.name}`} rel="noreferrer" target="_blank">
            PyPI
          </a>
        </li>
      {/each}
    </ul>
    {#if projects.length > 1}
      <div class="totals">
        All projects
        {@render counts(allWarnings, total)}
      </div>
    {/if}
  {/if}
  <footer>
    <a
      href="https://github.com/ghetea-patrick"
      aria-label="Founder · @ghetea-patrick on GitHub"
      title="Founder · @ghetea-patrick"
      target="_blank"
      rel="noreferrer"
    >
      <Artwork src="/Founder.png" loading="lazy" />
    </a>
    <a
      href="https://foews.com"
      aria-label="Sponsor · foews.com"
      title="Sponsor · foews.com"
      target="_blank"
      rel="noreferrer"
    >
      <Artwork src="/Sponsor.png" loading="lazy" />
    </a>
  </footer>
</dialog>

<style>
  .mark,
  footer a {
    flex: none;
    position: relative;
    overflow: hidden;
    width: var(--button);
    aspect-ratio: 1;
    border-radius: 50%;
    background: #fff;
    border: 1px solid #22231f16;
    box-shadow: var(--shadow);
    transition:
      transform 0.32s var(--ease),
      box-shadow 0.4s var(--ease);
  }
  .mark:is(:hover, :focus-visible),
  footer a:is(:hover, :focus-visible) {
    box-shadow:
      0 0 0 3px var(--ring),
      var(--shadow);
  }
  .mark:active,
  footer a:active {
    transform: scale(0.94);
  }
  dialog {
    margin: auto;
    width: min(440px, 93vw);
    max-height: 80dvh;
    padding: 16px;
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 22px;
    box-shadow: 0 16px 70px #17181526;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
  dialog[open] {
    animation: enter 0.22s var(--ease);
  }
  dialog::backdrop {
    background: #17181543;
    backdrop-filter: blur(5px);
  }
  header,
  li,
  .counts,
  .counts > span,
  .totals,
  a {
    display: flex;
    align-items: center;
  }
  header {
    justify-content: space-between;
    margin: 4px 0 12px 9px;
  }
  h2 {
    margin: 0;
    font-size: 19px;
    letter-spacing: -0.8px;
  }
  .close {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    flex: none;
    border-radius: 50%;
    background: var(--soft);
  }
  .close:is(:hover, :focus-visible) {
    background: var(--border);
  }
  dialog > a,
  li a {
    gap: 9px;
    min-height: 42px;
    padding: 8px 9px;
    border-radius: 11px;
    font-size: 12px;
    transition:
      background-color 0.2s,
      color 0.2s;
  }
  dialog > a {
    overflow-wrap: anywhere;
  }
  li a {
    color: var(--secondary);
  }
  dialog > a:is(:hover, :focus-visible),
  li a:is(:hover, :focus-visible) {
    background-color: var(--soft);
    color: var(--accent);
  }
  ul {
    margin: 10px 0 0;
    padding: 8px 0;
    border-top: 1px solid var(--border);
  }
  .summary {
    min-width: 0;
    margin: 8px auto 8px 9px;
    overflow-wrap: anywhere;
    font-size: 12px;
    display: grid;
    gap: 6px;
  }
  .counts {
    flex-wrap: wrap;
    gap: 4px 13px;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    color: var(--secondary);
  }
  .counts > span {
    gap: 5px;
  }
  .warnings {
    color: var(--warning);
  }
  .totals {
    border-top: 1px solid var(--border);
    padding: 14px 9px 4px;
    font-size: 12px;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: space-between;
  }
  footer {
    display: grid;
    align-items: center;
    grid-template-columns: 1fr 1px 1fr;
    justify-items: center;
    border-radius: 16px;
    background: var(--soft);
    border: 1px solid var(--border);
    padding: 16px;
    margin-top: 12px;
  }
  footer::before {
    content: '';
    grid-column: 2;
    grid-row: 1;
    height: 32px;
    width: 1px;
    background: var(--border-strong);
  }
  footer a {
    width: 56px;
  }
  @keyframes enter {
    from {
      opacity: 0;
      transform: translateY(7px) scale(0.98);
    }
  }
</style>
