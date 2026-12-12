<script lang="ts">
  import Icon from './Icon.svelte'
  let {
    up,
    down,
    label,
    controls,
    busy = false,
    expanded
  }: {
    up?: () => void
    down?: () => void
    label: string
    controls: string
    busy?: boolean
    expanded?: boolean
  } = $props()
</script>

<div class="fold">
  {#if down}
    <button
      aria-controls={controls}
      aria-expanded={expanded}
      aria-label={`Show more ${label}`}
      title="Show more"
      disabled={busy}
      onclick={down}
    >
      <Icon name="down" size={18} />
    </button>
  {/if}
  {#if up}
    <button
      aria-controls={controls}
      aria-expanded={expanded}
      aria-label={`Show less ${label}`}
      title="Show less"
      disabled={busy}
      onclick={up}
    >
      <Icon name="up" size={18} />
    </button>
  {/if}
</div>

<style>
  .fold,
  button {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  button {
    flex: 1;
    color: var(--fold-color, var(--secondary));
    min-height: 38px;
    border-radius: 10px;
    transition: color 0.18s;
    outline-offset: -2px;
  }
  button::before,
  button::after {
    content: '';
    height: 1px;
    flex: 1;
    background: currentColor;
    opacity: 0.23;
    transition: opacity 0.2s;
  }
  button:hover,
  button:focus-visible {
    color: var(--fold-active, var(--accent));
    outline-color: currentColor;
  }
  button:hover::before,
  button:hover::after {
    opacity: 0.55;
  }
  button:disabled {
    opacity: 0.5;
    cursor: progress;
  }
  button:active :global(svg) {
    transform: scale(0.82);
  }
  @media (max-width: 800px) {
    button {
      min-height: 42px;
    }
  }
</style>
