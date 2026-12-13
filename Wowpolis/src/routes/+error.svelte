<script lang="ts">
  import { page } from '$app/state'
  import Artwork from '#lib/Artwork.svelte'
  import Icon from '#lib/Icon.svelte'

  const title = $derived(page.status === 404 ? 'Page not found' : 'Couldn’t load this page')
</script>

<svelte:head>
  <title>{title} · Wowpolis</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main>
  <div>
    <div class="logo"><Artwork src="/mark.svg" alt="Wowpolis" mark /></div>
    <p>Wowpolis · {page.status}</p>
    <h1>{title}</h1>
    <a href="/"><Icon name="left" /> Back to Wowpolis</a>
  </div>
</main>

<style>
  main {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    text-align: center;
  }
  .logo {
    position: relative;
    width: 60px;
    aspect-ratio: 1;
    margin-inline: auto;
    background: #fff;
    border-radius: 50%;
    box-shadow: var(--shadow);
  }
  p {
    margin: 28px 0 10px;
    color: var(--secondary);
  }
  h1 {
    margin: 0 0 30px;
    font-size: clamp(24px, 5vw, 42px);
    letter-spacing: -0.06em;
    text-wrap: balance;
  }
  a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 14px 20px;
    background: var(--surface);
    color: var(--accent);
    box-shadow: var(--shadow);
    border-radius: 100px;
    border: 1px solid var(--border);
  }
  a:hover {
    border-color: var(--ring);
  }
</style>
