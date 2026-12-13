<script lang="ts">
  import type { PageProps } from './$types'
  import Brand from '#lib/Brand.svelte'
  import Directory from '#lib/Directory.svelte'
  import Project from '#lib/Project.svelte'
  import Icon from '#lib/Icon.svelte'
  let { data }: PageProps = $props()
</script>

<svelte:head>
  <title>Wowpolis</title>
  <meta name="description" content="We build stuff." />
  <meta name="theme-color" content={data.projects.length ? '#faf9f6' : '#0c0b18'} />
</svelte:head>

{#if data.projects.length}
  <main>
    <header class="banner">
      <img src="/Banner.png" fetchpriority="high" width="2048" height="768" alt="Wowland" />
      <h1 class="sr-only">Wowpolis</h1>
      <p>We build stuff.</p>
    </header>
    <Directory projects={data.projects} email={data.email} />
    <div class="projects">
      {#each data.projects as project (project.revision)}
        <Project {project} />
      {/each}
    </div>
  </main>
{:else}
  <main class="fallback">
    <h1 class="sr-only">Wowpolis</h1>
    <picture>
      <source media="(orientation: portrait)" srcset="/Nallback.jpeg" width="756" height="1344" />
      <img
        src="/Willback.jpeg"
        width="1344"
        height="756"
        fetchpriority="high"
        alt="A flowing copper circuit board"
      />
    </picture>
    <div class="overlay">
      <Brand projects={data.projects} email={data.email} />
      {#if data.unavailable}
        <button class="retry" onclick={() => location.reload()}>
          <Icon name="reload" /> Retry
        </button>
      {/if}
    </div>
  </main>
{/if}

<style>
  :global(*) {
    box-sizing: border-box;
  }
  :global(:root) {
    --page: #faf9f6;
    --surface: #fff;
    --glass: #fffffff5;
    --soft: #f4f3ef;
    --border: #e8e6df;
    --border-strong: #d6d3ca;
    --text: #292a25;
    --secondary: #5d5f57;
    --code: #272932;
    --mint: #9aeccc;
    --ring: #84d5b3;
    --accent: #17694e;
    --warning: #775010;
    --shadow: 0 5px 16px #2c302412, 0 1px 3px #2c302406;
    --ease: cubic-bezier(0.2, 0.75, 0.25, 1);
    --button: 60px;
    color-scheme: light;
    scroll-behavior: smooth;
  }
  @media (prefers-color-scheme: dark) {
    :global(:root) {
      --page: #171815;
      --surface: #22231f;
      --glass: #22231ff5;
      --soft: #2b2c27;
      --border: #393a33;
      --border-strong: #505147;
      --text: #efeee7;
      --secondary: #d2d0c7;
      --code: #24262c;
      --accent: #94e7c4;
      --warning: #f9d58a;
      color-scheme: dark;
    }
  }
  :global(body) {
    margin: 0;
    background: var(--page);
    color: var(--text);
    font:
      13px 'SFMono-Regular',
      Consolas,
      'Liberation Mono',
      Menlo,
      monospace;
    -webkit-font-smoothing: antialiased;
  }
  :global(svg) {
    flex: none;
  }
  :global(button),
  :global(a) {
    font: inherit;
    color: inherit;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  :global(button) {
    cursor: pointer;
    border: 0;
    padding: 0;
    background: none;
  }
  :global(:focus-visible) {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
  :global(::selection) {
    background: #b3f2d8;
    color: #242521;
  }
  :global(.sr-only) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  :global(html:has(dialog[open])) {
    overflow: hidden;
  }
  :global(html:has(.fallback)) {
    scrollbar-width: none;
    overscroll-behavior: none;
    background: #0c0b18;
  }
  :global(html:has(.fallback)::-webkit-scrollbar) {
    display: none;
  }
  .fallback,
  .fallback picture,
  .fallback img {
    display: block;
    width: 100%;
  }
  .fallback img {
    height: auto;
    min-height: 106vh;
    min-height: 106lvh;
    object-fit: cover;
    object-position: center;
    background: #0c0b18;
  }
  .overlay {
    position: fixed;
    z-index: 2;
    left: max(clamp(16px, 3vw, 42px), env(safe-area-inset-left));
    top: max(clamp(16px, 3vw, 42px), env(safe-area-inset-top));
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .retry {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: bold;
    background: var(--surface);
    padding: 14px;
    border-radius: 40px;
  }
  main:not(.fallback) {
    max-width: 1192px;
    padding: max(24px, env(safe-area-inset-top)) max(4vw, env(safe-area-inset-right)) 80px
      max(4vw, env(safe-area-inset-left));
    margin: auto;
  }
  .banner {
    isolation: isolate;
    overflow: hidden;
    background: #aed4bb;
    position: relative;
    border-radius: 24px;
    aspect-ratio: 8/3;
    box-shadow: 0 1px 2px #2538270c;
  }
  .banner img {
    display: block;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
  }
  .banner p {
    position: absolute;
    bottom: 9%;
    left: 4%;
    color: #203b30;
    letter-spacing: -0.5px;
    font-weight: 600;
    font-size: clamp(12px, 1.3vw, 16px);
    margin: 0;
  }
  .projects {
    padding: 0 2.2%;
  }
  @media (min-width: 1200px) {
    main:not(.fallback) {
      padding-inline: 48px;
    }
  }
  @media (max-width: 640px) {
    :global(:root) {
      --button: 48px;
    }
    main:not(.fallback) {
      padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) 48px
        max(12px, env(safe-area-inset-left));
    }
    .projects {
      padding: 0 3px;
    }
    .banner {
      border-radius: 17px;
      aspect-ratio: 2.05;
    }
    .banner p {
      font-size: clamp(10px, 2.4vw, 12px);
      line-height: 1.35;
      bottom: 10%;
    }
  }
  @media (max-width: 355px) {
    :global(:root) {
      --button: 44px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :global(*) {
      scroll-behavior: auto !important;
      transition: none !important;
      animation: none !important;
    }
  }
</style>
