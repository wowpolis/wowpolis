<script lang="ts">
  const paths = {
    up: 'm6 15 6-6 6 6',
    down: 'm6 9 6 6 6-6',
    right: 'm9 6 6 6-6 6',
    left: 'm15 6-6 6 6 6',
    close: 'M6 6l12 12M6 18 18 6',
    copy: 'M9 10a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2ZM15 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1',
    check: 'm4 12 5 5L20 6',
    star: 'm12 2 3.08 6.24 6.9 1-5 4.86 1.18 6.9L12 17.75 5.84 21l1.18-6.9-5-4.86 6.9-1Z',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v5m0-9v.1',
    warn: 'M10.26 4a2 2 0 0 1 3.48 0l8 14a2 2 0 0 1-1.74 3H4a2 2 0 0 1-1.74-3ZM12 9v5m0 3v.1',
    terminal: 'm4 5 7 7-7 7m9-1h7',
    external: 'M6 18 18 6M7 6h11v11',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM2 6l10 7L22 6',
    github:
      'M9 22v-3.5c-4.5 1.2-4.5-2-6-2.5m15 6v-4c0-1-.3-1.7-1-2.2 3-.4 5-2 5-6 0-1.6-.6-2.7-1.5-3.5.2-1 .2-2.3-.3-3.5-1.2 0-2.4.5-3.7 1.4a14 14 0 0 0-8 0C7.2 3.3 6 2.8 4.8 2.8c-.5 1.2-.5 2.5-.3 3.5A5 5 0 0 0 3 9.8c0 4 2 5.6 6 6-.6.5-1 1.3-1 2.2',
    reload: 'M20 6v5h-5m5 0a8 8 0 1 0-2 6'
  }
  let { name, size = 17 }: { name: keyof typeof paths; size?: number } = $props()
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d={paths[name]} />
</svg>
