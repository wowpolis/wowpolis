<script lang="ts">
  import Icon from './Icon.svelte'

  let { unavailable }: { unavailable: boolean } = $props()
</script>

<main class="fallback">
  <picture>
    <source media="(orientation: portrait)" srcset="/Nallback.jpeg" width="756" height="1344" />
    <img src="/Willback.jpeg" width="1344" height="756" fetchpriority="high" alt="" />
  </picture>
  <div class="overlay">
    <h1>We build stuff.</h1>
    {#if unavailable}
      <a href="/" data-sveltekit-reload aria-label="Retry loading projects">
        <Icon name="reload" /> Retry
      </a>
    {/if}
  </div>
</main>

<style>
  :global(html:has(.fallback)) {
    scrollbar-width: none;
    overscroll-behavior: none;
    background: #0c0b18;
  }
  :global(html:has(.fallback)::-webkit-scrollbar) {
    display: none;
  }
  main {
    background: #0c0b18;
  }
  picture,
  img {
    display: block;
    width: 100%;
  }
  img {
    height: auto;
    min-height: 112vh;
    min-height: 112lvh;
    object-fit: cover;
  }
  .overlay {
    position: fixed;
    inset: 0;
    height: 100vh;
    height: 100dvh;
    display: grid;
    place-items: center;
    padding-inline: max(4vw, env(safe-area-inset-left), env(safe-area-inset-right));
    background: radial-gradient(ellipse 75% 30%, #06051080, transparent);
    color: white;
    pointer-events: none;
  }
  h1 {
    font-size: min(8vw, 15vh, 8rem);
    font-weight: 700;
    line-height: 1.1;
    margin: 0;
    text-align: center;
    letter-spacing: -0.06em;
    text-shadow:
      0 2px 6px #05041070,
      0 6px 36px #05041052;
  }
  a {
    position: absolute;
    bottom: max(24px, env(safe-area-inset-bottom));
    display: flex;
    align-items: center;
    gap: 8px;
    background: #0c0b18d9;
    border: 1px solid #ffffff63;
    padding: 14px 20px;
    border-radius: 40px;
    pointer-events: auto;
    outline-color: white;
  }
  a:hover {
    background: #0c0b18;
    border-color: white;
  }
  @media (orientation: portrait) {
    h1 {
      font-size: 10vw;
    }
  }
</style>
