<script lang="ts">
  import { onDestroy, tick, untrack } from 'svelte'
  import Icon from './Icon.svelte'
  import Fold from './Fold.svelte'
  import { changePage, pageSize, StaleProject } from './changelog.ts'
  import type { Project, Change } from './model.ts'

  let { project }: { project: Project } = $props()
  const id = $props.id()
  let section = $state<HTMLElement>()!
  let pages = $state<Change[]>(untrack(() => [...project.changes]))
  let visible = $state(pages.length)
  let busy = $state(false)
  let problem = $state<'stale' | 'retry' | null>(null)
  const controller = new AbortController()
  onDestroy(() => controller.abort())

  async function focus(last: boolean) {
    await tick()
    const buttons = section.querySelectorAll<HTMLButtonElement>('button')
    buttons[last ? buttons.length - 1 : 0]?.focus({ preventScroll: true })
  }

  async function more() {
    if (busy) return
    busy = true
    problem = null
    const end = Math.min(visible + pageSize, project.total)
    try {
      if (pages.length < end) {
        pages.push(...(await changePage(project, visible, controller.signal)))
      }
      visible = end
    } catch (error) {
      if (!controller.signal.aborted) problem = error instanceof StaleProject ? 'stale' : 'retry'
    } finally {
      busy = false
      if (!controller.signal.aborted) await focus(false)
    }
  }

  async function less() {
    problem = null
    const initial = project.changes.length
    visible = initial + pageSize * Math.floor((visible - initial - 1) / pageSize)
    await focus(true)
    if (section.getBoundingClientRect().bottom < 148) section.scrollIntoView({ block: 'end' })
  }
</script>

{#if project.total > 0}
  <section bind:this={section} aria-label={`${project.name} changelog`}>
    <ul {id} aria-busy={busy} aria-live="polite">
      {#each pages.slice(0, visible) as entry, i (i)}
        <li class:warn={entry.kind === 'warn'}>
          {#if entry.kind === 'warn'}
            <Icon name="warn" size={16} /><span class="sr-only">Warning.</span>
          {:else}
            <Icon name="info" size={16} /><span class="sr-only">Information.</span>
          {/if}
          <span>{entry.message}</span>
        </li>
      {/each}
    </ul>
    {#if problem === 'retry'}
      <p role="alert">Couldn’t load changes. Try again.</p>
    {/if}
    {#if problem === 'stale'}
      <button class="refresh" onclick={() => location.reload()}>
        <Icon name="reload" /> Refresh project
      </button>
    {:else if project.total > project.changes.length}
      <Fold
        label="changes"
        controls={id}
        {busy}
        up={visible > project.changes.length ? less : undefined}
        down={visible < project.total ? more : undefined}
      />
    {/if}
  </section>
{/if}

<style>
  section {
    scroll-margin-block: 110px 20px;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 6px;
  }
  li {
    display: flex;
    align-items: baseline;
    white-space: pre-wrap;
    color: var(--secondary);
    overflow-wrap: anywhere;
    padding: 8px 12px;
    background: var(--soft);
    border: 1px solid var(--border);
    border-radius: 16px;
    line-height: 1.7;
    gap: 11px;
  }
  li span:last-child {
    min-width: 0;
  }
  .refresh {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    margin-top: 8px;
    min-height: 44px;
    gap: 8px;
    border-radius: 12px;
    background: var(--soft);
    color: var(--accent);
  }
  .warn {
    border-color: #ca921d3d;
    background: #e6a51a25;
    color: var(--warning);
  }
  li :global(svg) {
    align-self: flex-start;
    margin-top: calc(0.85em - 8px);
  }
  @media (max-width: 640px) {
    li {
      font-size: 12px;
      gap: 8px;
      padding: 7px 9px;
      border-radius: 13px;
    }
  }
</style>
