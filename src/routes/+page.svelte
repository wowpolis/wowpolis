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
  {#if data.projects.length}
    <meta name="theme-color" media="(prefers-color-scheme: light)" content="#faf9f6" />
    <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#171815" />
  {:else}
    <meta name="theme-color" content="#0c0b18" />
  {/if}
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
        <button class="retry" aria-label="Retry loading projects" onclick={() => location.reload()}>
          <Icon name="reload" /> Retry
        </button>
      {/if}
    </div>
  </main>
{/if}

<style>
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
    height: 100vh;
    height: 100dvh;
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
</style>
