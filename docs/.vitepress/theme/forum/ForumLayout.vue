<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, defineAsyncComponent } from 'vue'
import ForumThread from './ForumThread.vue'
import { resolveForumCompatibility, resolveForumTags } from './metadata'
import type { ForumReleaseView, ForumThreadDetails } from './types'
import './forum.css'

const ForumBoard = defineAsyncComponent(() => import('./ForumBoard.vue'))
const { frontmatter, page, site } = useData()
const boardPath = '/posts/'
const releaseView = computed<ForumReleaseView>(() => frontmatter.value.forumReleaseView ?? { releases: [], changelog: [] })

const thread = computed(() => {
  const details = frontmatter.value.forum as ForumThreadDetails | undefined
  return details ? { ...details, ...resolveForumCompatibility(details), tags: resolveForumTags(details) } : undefined
})

const postPath = computed(() => '/' + page.value.relativePath
  .replace(/(^|\/)index\.md$/, '$1')
  .replace(/\.md$/, site.value.cleanUrls ? '' : '.html'))
</script>

<template>
  <main class="forum-shell">
    <div class="forum-frame">
      <ForumThread
        v-if="thread"
        :key="postPath"
        :thread="thread"
        :release-view="releaseView"
        :title="page.title"
        :post-path="postPath"
        :revision="frontmatter.forumRevision"
        :board-path="boardPath"
      />
      <template v-else>
        <Content class="vp-doc forum-board-heading" />
        <ForumBoard />
      </template>
    </div>
  </main>
</template>
