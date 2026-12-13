<script lang="ts">
  import { onDestroy } from 'svelte'
  import Icon from './Icon.svelte'
  let { value, label }: { value: string; label: string } = $props()
  let message = $state('')
  let timer: ReturnType<typeof setTimeout>
  onDestroy(() => clearTimeout(timer))

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      message = 'Copied'
    } catch {
      const field = document.createElement('textarea')
      field.value = value
      field.readOnly = true
      field.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
      const previous = document.activeElement
      document.body.append(field)
      field.select()
      try {
        message = document.execCommand('copy') ? 'Copied' : 'Copy blocked'
      } catch {
        message = 'Copy blocked'
      } finally {
        field.remove()
        if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
      }
    }
    clearTimeout(timer)
    timer = setTimeout(() => (message = ''), 1800)
  }
</script>

<button type="button" aria-label={`Copy ${label}`} title={`Copy ${label}`} onclick={copy}>
  <span role="status">{message}</span>
  <Icon name={message === 'Copied' ? 'check' : 'copy'} size={16} />
</button>

<style>
  button {
    display: grid;
    place-items: center;
    position: relative;
    z-index: 1;
    flex: none;
    width: 38px;
    height: 38px;
    border-radius: 11px;
    color: #e7ebe9;
    transition:
      background 0.18s,
      transform 0.15s;
  }
  button:hover,
  button:focus-visible {
    color: var(--mint);
    background: #ffffff19;
    outline-color: var(--mint);
  }
  button:active {
    transform: scale(0.88);
  }
  span {
    position: absolute;
  }
  span:not(:empty) {
    position: absolute;
    inset: 4px 100% auto auto;
    border-radius: 8px;
    color: var(--mint);
    background: #212326;
    font-size: 11px;
    padding: 8px;
    white-space: nowrap;
  }
</style>
