<script setup lang="ts">
import { onMounted } from 'vue'

onMounted(async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { default: confetti } = await import('canvas-confetti')
  confetti({ particleCount: 100, spread: 170, origin: { y: 0.6 } })
})
</script>
