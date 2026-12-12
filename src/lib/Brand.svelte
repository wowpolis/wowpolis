<script lang="ts">
  import { github, organization, pypi, type Project } from './model.ts'
  import Icon from './Icon.svelte'
  let { projects, email }: { projects: Project[]; email: string | null } = $props()
  let modal: HTMLDialogElement
</script>

<button
  class="mark"
  aria-label="Wowpolis contact and links"
  aria-haspopup="dialog"
  title="Wowpolis"
  onclick={() => modal.showModal()}
>
  <img src="/mark.svg" alt="" width="34" height="20" />
</button>

<dialog bind:this={modal} aria-labelledby="origin" closedby="any">
  <header>
    <div>
      <h2 id="origin">Wowpolis <span>=</span> <em>Wow + Metropolis</em></h2>
      {#if !projects.length}<p>We build stuff.</p>{/if}
    </div>
    <button class="close" aria-label="Close" onclick={() => modal.close()}>
      <Icon name="close" />
    </button>
  </header>
  {#if email}
    <a href={`mailto:${email}`}><Icon name="mail" />{email}</a>
  {/if}
  <a href={organization} target="_blank" rel="noreferrer">
    <Icon name="github" /> github.com/Wowpolis <Icon name="external" size={14} />
  </a>
  {#if projects.length}
    <ul>
      {#each projects as item (item.revision)}
        <li>
          <strong>{item.name}</strong>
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
  {/if}
</dialog>

<style>
  .mark {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--button);
    aspect-ratio: 1;
    border-radius: 50%;
    background: #fff;
    border: 1px solid #22231f16;
    box-shadow: var(--shadow);
    transition:
      transform 0.24s var(--ease),
      box-shadow 0.24s;
  }
  .mark img {
    width: 57%;
    height: auto;
    transform: translateY(1px);
  }
  .mark:hover,
  .mark:focus-visible {
    box-shadow:
      0 0 0 3px #98e3c5,
      var(--shadow);
  }
  .mark:active {
    transform: scale(0.91);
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
  a {
    display: flex;
    align-items: center;
  }
  header {
    align-items: flex-start;
    justify-content: space-between;
    margin: 6px 0 16px 9px;
  }
  h2 {
    margin: 5px 0;
    font-size: 17px;
    letter-spacing: -0.7px;
  }
  h2 span,
  p,
  li a {
    color: var(--secondary);
  }
  em {
    font:
      italic 17px Georgia,
      serif;
  }
  p {
    margin: 8px 0;
    font-size: 12px;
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
  .close:hover {
    background: var(--border);
  }
  a {
    gap: 9px;
    min-height: 42px;
    padding: 8px 9px;
    border-radius: 11px;
    overflow-wrap: anywhere;
    font-size: 12px;
  }
  a:hover,
  a:focus-visible {
    background: var(--soft);
  }
  ul {
    margin: 10px 0 0;
    padding: 10px 0 0;
    border-top: 1px solid var(--border);
  }
  strong {
    margin: 0 auto 0 9px;
    overflow-wrap: anywhere;
    font-size: 12px;
  }
  @keyframes enter {
    from {
      opacity: 0;
      transform: translateY(7px) scale(0.98);
    }
  }
</style>
