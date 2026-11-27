<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, ref, useId, watch } from 'vue'
import ForumIcon from './ForumIcon.vue'
import { formatForumDate } from './format-date'
import { paginationItems, uniqueLabels } from './forum-board-state'
import type { ForumLink, ForumReleaseChannel, ForumReleaseView } from './types'

type Release = ForumReleaseView['releases'][number]

const props = defineProps<{
  mode: 'changelog' | 'versions'
  data: ForumReleaseView
  sourceHref?: string
}>()

const channels = ['Release', 'Beta', 'Alpha'] as const
const channel = ref<ForumReleaseChannel | ''>('')
const gameVersion = ref('')
const currentPage = ref(1)
const expanded = ref<string>()
const detailId = useId()
const pageSize = 20
const number = new Intl.NumberFormat('zh-CN')
const gameVersions = computed(() => uniqueLabels(props.data.releases.flatMap(release => release.gameVersions ?? []))
  .sort((a, b) => b.localeCompare(a, 'zh-CN', { numeric: true })))

function mainDownload(release: Release): ForumLink | undefined {
  const files = release.files ?? []
  if (release.download) return release.download
  if (files.length === 1) return { label: '下载', href: files[0].href }
  return undefined
}

const releases = computed(() => props.data.releases.map(release => ({
  ...release,
  mainDownload: mainDownload(release),
})))

const changelog = computed(() => [
  ...releases.value.map(release => ({
    id: 'version-' + release.version,
    title: release.name,
    version: release.version,
    published: release.published,
    channel: release.channel,
    author: release.author,
    href: release.href,
    download: release.mainDownload,
    notesHtml: release.notesHtml,
  })),
  ...props.data.changelog.map((change, index) => ({
    ...change,
    id: 'change-' + index,
    author: undefined,
    href: undefined,
    download: undefined,
  })),
].sort((a, b) => (b.published ?? '').localeCompare(a.published ?? '')))

const unfiltered = computed(() => props.mode === 'changelog' ? changelog.value : releases.value)
const filteredChanges = computed(() => changelog.value.filter(item => !channel.value || item.channel === channel.value))
const filteredVersions = computed(() => releases.value.filter(item =>
  (!channel.value || item.channel === channel.value) &&
  (!gameVersion.value || item.gameVersions?.includes(gameVersion.value)),
))
const total = computed(() => props.mode === 'changelog' ? filteredChanges.value.length : filteredVersions.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const pageItems = computed(() => paginationItems(currentPage.value, totalPages.value))
const offset = computed(() => (currentPage.value - 1) * pageSize)
const visibleChanges = computed(() => filteredChanges.value.slice(offset.value, offset.value + pageSize))
const visibleVersions = computed(() => filteredVersions.value.slice(offset.value, offset.value + pageSize))

watch([channel, gameVersion], () => goToPage(1))
watch(totalPages, pages => { if (currentPage.value > pages) goToPage(pages) })

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  expanded.value = undefined
}

function showDetails(version: string) {
  expanded.value = expanded.value === version ? undefined : version
}

function formatSize(bytes: number) {
  if (bytes < 1024) return number.format(bytes) + ' B'
  if (bytes < 1024 * 1024) return number.format(Math.round(bytes / 102.4) / 10) + ' KiB'
  return number.format(Math.round(bytes / (1024 * 102.4)) / 10) + ' MiB'
}
</script>

<template>
  <div class="forum-release-panel">
    <div v-if="unfiltered.length" class="forum-release-tools">
      <div class="forum-release-filters">
        <svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">
          <path d="M1.5 2.5h13L10 8v4.5l-4 1V8z" stroke-linejoin="round" />
        </svg>
        <label>
          <span class="forum-release-sr">版本频道</span>
          <select v-model="channel">
            <option value="">版本频道</option>
            <option v-for="option in channels" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-if="mode === 'versions' && gameVersions.length">
          <span class="forum-release-sr">游戏版本</span>
          <select v-model="gameVersion">
            <option value="">全部游戏版本</option>
            <option v-for="version in gameVersions" :key="version" :value="version">{{ version }}</option>
          </select>
        </label>
      </div>
      <nav v-if="totalPages > 1" class="forum-release-pagination" aria-label="版本分页">
        <button type="button" aria-label="上一页" :disabled="currentPage === 1" @click="goToPage(currentPage - 1)">‹</button>
        <template v-for="item in pageItems" :key="item">
          <button v-if="typeof item === 'number'" type="button" :aria-label="'第 ' + item + ' 页'" :aria-current="item === currentPage ? 'page' : undefined" @click="goToPage(item)">{{ item }}</button>
          <span v-else aria-hidden="true">…</span>
        </template>
        <button type="button" aria-label="下一页" :disabled="currentPage === totalPages" @click="goToPage(currentPage + 1)">›</button>
      </nav>
      <span class="forum-release-sr" role="status">共 {{ total }} 项，第 {{ currentPage }} 页</span>
    </div>

    <ol v-if="mode === 'changelog' && visibleChanges.length" class="forum-release-timeline" role="list">
      <li v-for="entry in visibleChanges" :key="entry.id" class="forum-release-event" :data-channel="entry.channel">
        <div class="forum-release-event-header">
          <div class="forum-release-identity">
            <h2><a v-if="entry.href" :href="withBase(entry.href)">{{ entry.title }}</a><template v-else>{{ entry.title }}</template></h2>
            <span v-if="entry.version && entry.version !== entry.title" class="forum-release-tag">{{ entry.version }}</span>
            <span v-if="entry.channel" class="forum-release-badge">{{ entry.channel }}</span>
            <span v-if="entry.author" class="forum-release-muted">
              <a v-if="entry.author.href" :href="withBase(entry.author.href)">{{ entry.author.name }}</a><template v-else>{{ entry.author.name }}</template>
            </span>
            <time v-if="entry.published" :datetime="entry.published">{{ formatForumDate(entry.published) }}</time>
          </div>
          <a v-if="entry.download" :href="withBase(entry.download.href)" class="forum-release-link forum-release-download" :aria-label="'下载 ' + entry.title">
            <ForumIcon name="download" />
            <span>{{ entry.download.label }}</span>
          </a>
        </div>
        <!-- HTML here is produced by the standalone Markdown renderer with raw HTML disabled. -->
        <div v-if="entry.notesHtml" class="vp-doc forum-release-notes" v-html="entry.notesHtml" />
        <p v-else class="forum-release-muted">未提供更新说明。</p>
      </li>
    </ol>

    <div v-else-if="mode === 'versions' && visibleVersions.length" class="forum-version-table">
      <table aria-label="版本下载列表" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">版本</th>
            <th scope="col" role="columnheader">游戏版本</th>
            <th scope="col" role="columnheader">平台</th>
            <th scope="col" role="columnheader">发布时间</th>
            <th scope="col" role="columnheader">下载量</th>
            <th scope="col" role="columnheader">操作</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <template v-for="(release, index) in visibleVersions" :key="release.version">
            <tr role="row" class="forum-version-row" :class="{ 'is-alternate': index % 2 }" :data-channel="release.channel">
              <th scope="row" role="rowheader">
                <div class="forum-version-identity">
                  <span class="forum-release-badge">{{ release.channel }}</span>
                  <div>
                    <a v-if="release.href" class="forum-version-name" :href="withBase(release.href)" :title="release.name">{{ release.version }}</a>
                    <span v-else class="forum-version-name" :title="release.name">{{ release.version }}</span>
                    <span v-if="release.name !== release.version" class="forum-version-subtitle">{{ release.name }}</span>
                  </div>
                </div>
              </th>
              <td role="cell" data-label="游戏版本"><div v-if="release.gameVersions?.length" class="forum-version-tags"><span v-for="version in release.gameVersions" :key="version" class="forum-release-tag">{{ version }}</span></div><span v-else class="forum-release-muted">—</span></td>
              <td role="cell" data-label="平台"><div v-if="release.loaders?.length" class="forum-version-tags"><span v-for="loader in release.loaders" :key="loader" class="forum-release-tag">{{ loader }}</span></div><span v-else class="forum-release-muted">—</span></td>
              <td role="cell" data-label="发布时间"><time v-if="release.published" :datetime="release.published">{{ formatForumDate(release.published) }}</time><span v-else class="forum-release-muted">—</span></td>
              <td role="cell" data-label="下载量"><span v-if="release.downloads !== undefined">{{ number.format(release.downloads) }}</span><span v-else class="forum-release-muted">—</span></td>
              <td role="cell" class="forum-version-actions">
                <div class="forum-version-controls">
                  <a v-if="release.mainDownload" class="forum-release-link forum-release-download" :href="withBase(release.mainDownload.href)" :aria-label="'下载 ' + release.version">
                    <ForumIcon name="download" />
                    <span>下载</span>
                  </a>
                  <button v-if="release.files?.length || release.notesHtml || release.href" type="button" class="forum-version-details" :aria-expanded="expanded === release.version" :aria-controls="expanded === release.version ? detailId : undefined" :aria-label="'版本详情 ' + release.version" @click="showDetails(release.version)">{{ release.files?.length && !release.mainDownload ? '选择文件' : '详情' }}</button>
                  <span v-else-if="!release.mainDownload" class="forum-release-muted">—</span>
                </div>
              </td>
            </tr>
            <tr v-if="expanded === release.version" class="forum-version-detail" role="row">
              <td :id="detailId" colspan="6" role="cell">
                <ul v-if="release.files?.length" class="forum-version-files" aria-label="本版本的发布文件">
                  <li v-for="file in release.files" :key="file.href">
                    <a class="forum-release-link" :href="withBase(file.href)">{{ file.name }}</a>
                    <span v-if="file.size !== undefined" class="forum-release-muted">{{ formatSize(file.size) }}</span>
                  </li>
                </ul>
                <a v-if="release.href" class="forum-release-link" :href="withBase(release.href)">查看原始发布 ↗</a>
                <div v-if="release.notesHtml" class="vp-doc forum-release-notes" v-html="release.notesHtml" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <p v-else class="forum-release-empty">{{ unfiltered.length ? '没有符合条件的版本。' : mode === 'changelog' ? '此帖暂未填写更新日志。' : '此帖暂未列出版本。' }}</p>
    <a v-if="sourceHref" class="forum-release-source" :href="sourceHref">来源：GitHub Releases ↗</a>
  </div>
</template>

<style scoped src="./forum-release-panel.css"></style>
