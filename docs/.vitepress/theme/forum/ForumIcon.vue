<script setup lang="ts">
defineProps<{ name: 'eye' | 'download' }>()
</script>

<template>
  <svg class="forum-icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <template v-if="name === 'eye'">
      <path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8Z" />
      <circle cx="8" cy="8" r="1.75" />
    </template>
    <path v-else d="M8 1.5v8.4m-3-3 3 3 3-3M2.5 10v3.5h11V10" />
  </svg>
</template>

<style scoped>
/* Let the surrounding link or button receive clicks across the entire SVG. */
.forum-icon { display: block; flex: none; pointer-events: none; }
</style>
