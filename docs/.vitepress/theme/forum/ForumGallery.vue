<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, ref, useId, useTemplateRef } from 'vue'
import { formatForumDate } from './format-date'
import type { ForumImage } from './types'

const props = defineProps<{ images: ForumImage[] }>()
const viewer = useTemplateRef<HTMLDialogElement>('viewer')
const selected = ref(0)
const dialogTitle = useId()
const selectedImage = computed(() => props.images[selected.value])

function titleFor(image: ForumImage) {
  return image.title || image.caption || image.alt || '帖子图片'
}

function openImage(index: number) {
  selected.value = index
  viewer.value?.showModal()
}

function turnImage(offset: number) {
  const next = selected.value + offset
  if (next >= 0 && next < props.images.length) selected.value = next
}
</script>

<template>
  <div v-if="images.length" class="forum-gallery">
    <ul class="forum-gallery-grid" role="list">
      <li v-for="(image, index) in images" :key="index" class="forum-gallery-card">
        <button type="button" class="forum-gallery-preview" :aria-label="'查看图片：' + titleFor(image)" @click="openImage(index)">
          <img :src="withBase(image.src)" :alt="image.alt" loading="lazy" decoding="async" />
        </button>
        <div class="forum-gallery-caption">
          <h2>{{ titleFor(image) }}</h2>
          <p v-if="image.caption && image.caption !== titleFor(image)">{{ image.caption }}</p>
          <time v-if="image.published" :datetime="image.published">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
              <rect x="2" y="3" width="12" height="11" rx="2" /><path d="M2 6.5h12M5 1.5v3M11 1.5v3" />
            </svg>
            {{ formatForumDate(image.published) }}
          </time>
        </div>
      </li>
    </ul>

    <dialog ref="viewer" class="forum-gallery-dialog" :aria-labelledby="dialogTitle" @click.self="viewer?.close()" @keydown.left.prevent="turnImage(-1)" @keydown.right.prevent="turnImage(1)">
      <div v-if="selectedImage" class="forum-gallery-viewer">
        <div class="forum-gallery-toolbar">
          <h2 :id="dialogTitle">{{ titleFor(selectedImage) }}</h2>
          <button type="button" class="forum-gallery-control" aria-label="关闭图片预览" autofocus @click="viewer?.close()">关闭</button>
        </div>
        <img :src="withBase(selectedImage.src)" :alt="selectedImage.alt" loading="lazy" decoding="async" />
        <div class="forum-gallery-toolbar forum-gallery-navigation">
          <button type="button" class="forum-gallery-control" :disabled="selected === 0" @click="turnImage(-1)">上一张</button>
          <span aria-live="polite">{{ selected + 1 }} / {{ images.length }}</span>
          <button type="button" class="forum-gallery-control" :disabled="selected === images.length - 1" @click="turnImage(1)">下一张</button>
        </div>
      </div>
    </dialog>
  </div>
  <p v-else class="forum-gallery-empty">此帖暂未添加图库图片。</p>
</template>

<style scoped>
.forum-gallery { container-type: inline-size; }
.forum-gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.8rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.forum-gallery-card, .forum-gallery-empty {
  overflow: hidden;
  border: 1px solid var(--thread-edge);
  border-radius: var(--thread-radius);
  background: var(--thread-surface);
}
.forum-gallery-preview {
  display: block;
  inline-size: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
  cursor: zoom-in;
}
.forum-gallery-preview img { inline-size: 100%; block-size: 100%; object-fit: cover; }
.forum-gallery-preview:focus-visible { outline-offset: -3px; }
.forum-gallery-caption { padding: 0.65rem 0.8rem 0.8rem; }
.forum-gallery-caption h2, .forum-gallery-toolbar h2 {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.4;
  font-weight: 680;
  overflow-wrap: anywhere;
}
.forum-gallery-caption p, .forum-gallery-caption time {
  margin-block: 0.35rem 0;
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
}
.forum-gallery-caption time { display: flex; align-items: center; gap: 0.3rem; }
.forum-gallery-caption p { overflow-wrap: anywhere; }
.forum-gallery-empty { padding: 1rem; color: var(--vp-c-text-2); }
.forum-gallery-dialog {
  position: fixed;
  inset: 0;
  inline-size: min(68rem, calc(100% - 1.5rem));
  max-block-size: calc(100% - 1.5rem);
  margin: auto;
  padding: 0;
  border: 1px solid var(--thread-edge);
  border-radius: var(--thread-radius);
  background: var(--thread-surface);
  color: var(--vp-c-text-1);
}
.forum-gallery-dialog::backdrop { background: rgb(0 0 0 / 72%); }
.forum-gallery-viewer { padding: 0.75rem; }
.forum-gallery-viewer img {
  display: block;
  inline-size: 100%;
  max-block-size: 72vh;
  margin: 0.6rem auto;
  border-radius: 0.45rem;
  object-fit: contain;
}
.forum-gallery-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.forum-gallery-control {
  min-block-size: 2.25rem;
  padding: 0.35rem 0.7rem;
  border-radius: 0.5rem;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.875rem;
  cursor: pointer;
}
.forum-gallery-control:disabled { opacity: 0.45; cursor: default; }
.forum-gallery-navigation { justify-content: center; font-size: 0.875rem; }
.forum-gallery button:focus-visible { outline: 2px solid var(--thread-accent); }

@container (max-width: 42rem) {
  .forum-gallery-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (max-width: 25rem) {
  .forum-gallery-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>
