<script lang="ts">
  type Props = {
    src?: string
    alt?: string
    minimum?: number
    mark?: boolean
    loading?: 'eager' | 'lazy'
    fetchpriority?: 'high' | 'auto'
  }

  let {
    src,
    alt = '',
    minimum = 0,
    mark = false,
    loading = 'eager',
    fetchpriority = 'auto'
  }: Props = $props()
  const wide = '/Willback.jpeg'
  const narrow = '/Nallback.jpeg'
  let rejected = $state<string>()
  let alternative = $state<string | null>()

  function checkSize({ currentTarget: image }: Event) {
    if (!(image instanceof HTMLImageElement)) return
    if (Math.min(image.naturalWidth, image.naturalHeight) < minimum) rejected = src
  }

  function tryAlternative({ currentTarget: image }: Event) {
    alternative =
      image instanceof HTMLImageElement && image.currentSrc.endsWith(narrow) ? wide : narrow
  }
</script>

{#if src && src !== rejected}
  <img
    {src}
    {alt}
    {loading}
    {fetchpriority}
    class:mark
    onload={checkSize}
    onerror={() => (rejected = src)}
  />
{:else if alternative === undefined}
  <picture>
    <source media="(max-width: 640px), (orientation: portrait)" srcset={narrow} />
    <img
      class="fallback-image"
      src={wide}
      alt={src ? '' : alt}
      {loading}
      {fetchpriority}
      onerror={tryAlternative}
    />
  </picture>
{:else if alternative}
  <img
    class="fallback-image"
    src={alternative}
    alt={src ? '' : alt}
    {loading}
    {fetchpriority}
    onerror={() => (alternative = null)}
  />
{:else}
  <span aria-hidden="true"></span>
{/if}

<style>
  img,
  span {
    display: block;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    pointer-events: none;
  }
  picture {
    border-radius: inherit;
  }
  img {
    scale: var(--artwork-scale, 1);
    object-fit: cover;
    object-position: center;
    color: transparent;
  }
  .mark {
    width: 57%;
    height: auto;
    margin: auto;
    border-radius: 0;
    transform: translateY(1px);
  }
  span {
    background:
      radial-gradient(ellipse at 18% 12%, #defded 0%, transparent 62%),
      linear-gradient(138deg, #abf2d6, #76d6b3 58%, #46ad8d);
  }
</style>
