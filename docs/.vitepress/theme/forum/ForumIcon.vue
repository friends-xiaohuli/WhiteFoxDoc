<script setup lang="ts">
import type { DisclosureIcon } from './metadata'

type ForumIconName = DisclosureIcon | 'download' | 'external'
defineProps<{ name: ForumIconName }>()
const paths = {
  download: 'M8 1.5v8.4m-3-3 3 3 3-3M2.5 10v3.5h11V10',
  external: 'M9.8 1.5h4.7v4.7m0-4.7-7 7M6.4 3.8h-3A1.9 1.9 0 0 0 1.5 5.7v6.9a1.9 1.9 0 0 0 1.9 1.9h6.9a1.9 1.9 0 0 0 1.9-1.9v-3',
  sparkles: 'm6.3 3 1.4 4.2 4.1 1.4-4.1 1.4-1.4 4.1L4.9 10 .9 8.6l4-1.4zM12.4 1.2v4m-2-2h4',
  cpu: 'M5 3.5h6l1.5 1.5v6L11 12.5H5L3.5 11V5zM6 1.5v2m4-2v2m-4 9v2m4-2v2m2.5-8.5h2m-2 4h2m-13-4h2m-2 4h2M6 6h4v4H6z',
  megaphone: 'M2 6h4l7-3v10l-7-3H2zM4 10l1 4h2l-1-4',
  coin: 'M14.5 8a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM10 5.5H7a1.3 1.3 0 0 0 0 2.5h2a1.3 1.3 0 0 1 0 2.5H6M8 4v8',
  radio: 'M8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2ZM5 5a4.2 4.2 0 0 0 0 6m6-6a4.2 4.2 0 0 1 0 6M2.8 2.8a7.4 7.4 0 0 0 0 10.4m10.4-10.4a7.4 7.4 0 0 1 0 10.4',
  branch: 'M4 2a1.7 1.7 0 1 0 0 3.4A1.7 1.7 0 0 0 4 2ZM12 2a1.7 1.7 0 1 0 0 3.4A1.7 1.7 0 0 0 12 2ZM8 10.6a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM4 5.4c0 4 4 1.5 4 5.2m4-5.2c0 4-4 1.5-4 5.2',
  monitor: 'M2 3h12v8.5H2zM8 11.5V14m-3 0h6M7 8l2-2m-2 0h2v2',
  archive: 'M1.5 2.5h13V6h-13zM3 6v7.5h10V6M6.5 8.5h3',
} satisfies Record<Exclude<ForumIconName, 'eye'>, string>
</script>

<template>
  <svg class="forum-icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <template v-if="name === 'eye'">
      <path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8Z" />
      <circle cx="8" cy="8" r="1.75" />
    </template>
    <path v-else :d="paths[name]" />
  </svg>
</template>

<style scoped>
/* Let the surrounding link or button receive clicks across the entire SVG. */
.forum-icon { display: block; flex: none; pointer-events: none; }
</style>
