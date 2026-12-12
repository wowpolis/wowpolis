<script lang="ts">
  import { onDestroy, tick, untrack } from 'svelte'
  import Icon from './Icon.svelte'
  import Fold from './Fold.svelte'
  import { asset, type Project, type Change } from './model.ts'

  let { project }: { project: Project } = $props()
  const id = $props.id()
  let section = $state<HTMLElement>()!
  let pages = $state<Change[]>(untrack(() => [...project.changes]))
  let visible = $state(pages.length)
  let busy = $state(false)
  let problem = $state<'retry' | 'stale' | null>(null)
  const controller = new AbortController()
  onDestroy(() => controller.abort())

  async function focus(last: boolean) {
    await tick()
    if (problem === 'stale') {
      section.querySelector<HTMLButtonElement>('.refresh')?.focus({ preventScroll: true })
      return
    }
    const buttons = section.querySelectorAll<HTMLButtonElement>('button')
    buttons[last ? buttons.length - 1 : 0]?.focus({ preventScroll: true })
  }

  async function more() {
    if (busy) return
    busy = true
    problem = null
    const end = Math.min(visible + 5, project.total)
    try {
      if (pages.length < end) {
        const response = await fetch(asset(project, `changes?offset=${visible}`), {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)])
        })
        if (response.status === 404) {
          problem = 'stale'
          return
        }
        if (!response.ok) throw new Error()
        const entries: Change[] = await response.json()
        if (!Array.isArray(entries) || entries.length !== end - visible) throw new Error()
        pages.push(...entries)
      }
      visible = end
    } catch {
      problem = 'retry'
    } finally {
      busy = false
      if (!controller.signal.aborted) await focus(false)
    }
  }

  async function less() {
    problem = null
    visible = 3 + 5 * Math.floor((visible - 4) / 5)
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
            <span class="dot"></span>
          {/if}
          <span>{entry.message}</span>
        </li>
      {/each}
    </ul>
    {#if problem === 'stale'}
      <button class="refresh" onclick={() => location.reload()}>
        <Icon name="reload" /> Refresh project
      </button>
    {:else if problem}
      <p role="alert">Couldn’t load changes. Try again or refresh.</p>
    {/if}
    {#if project.total > 3 && (problem !== 'stale' || visible > 3)}
      <Fold
        label="changes"
        controls={id}
        {busy}
        up={visible > 3 ? less : undefined}
        down={visible < project.total && problem !== 'stale' ? more : undefined}
      />
    {/if}
  </section>
{/if}

<style>
  section {
    scroll-margin-block: 110px 20px;
  }
  .refresh {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 13px;
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 4px;
  }
  li {
    display: flex;
    align-items: baseline;
    white-space: pre-wrap;
    color: var(--secondary);
    overflow-wrap: anywhere;
    padding: 8px 13px;
    line-height: 1.7;
    gap: 11px;
  }
  li span:last-child {
    min-width: 0;
  }
  .dot {
    width: 4px;
    height: 4px;
    flex: none;
    border-radius: 50%;
    margin: 0 6px 3px;
    background: var(--secondary);
  }
  .warn {
    padding: 7px 12px;
    border: 1px solid #ca921d3d;
    background: #e6a51a25;
    color: var(--warning);
    border-radius: 16px;
  }
  .warn :global(svg) {
    align-self: flex-start;
    margin-top: 3px;
  }
  @media (max-width: 640px) {
    li {
      font-size: 12px;
      gap: 8px;
      padding: 7px 9px;
    }
    .warn {
      padding: 6px 8px;
      border-radius: 13px;
    }
  }
</style>
