<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, nextTick, onMounted, onUnmounted, ref, useId, useTemplateRef, watch } from 'vue'
import { modCategory, modLoaders } from './forum-board-state'
import { aboutLinkKind, environmentRows, isMiaocraftCollection, normalizeLabel, resolveDisclosures, resolveExternalDownload } from './metadata'
import { formatPostPath, readSavedPosts, savedPostsKey, writeSavedPosts } from './saved-posts'
import ForumGallery from './ForumGallery.vue'
import ForumIcon from './ForumIcon.vue'
import ForumReleasePanel from './ForumReleasePanel.vue'
import type { ForumReleaseView, ForumThreadDetails } from './types'

const props = defineProps<{
  thread: ForumThreadDetails
  releaseView: ForumReleaseView
  title: string
  postPath: string
  revision?: string
  boardPath: string
}>()

const tabs = [
  { key: 'description', label: '描述' },
  { key: 'gallery', label: '图库' },
  { key: 'changelog', label: '更新日志' },
  { key: 'versions', label: '版本' },
] as const

type Tab = typeof tabs[number]['key']
type Filter = 'tag' | 'version' | 'loader' | 'environment'

const id = useId()
const activeTab = ref<Tab>('description')
const tabList = useTemplateRef<HTMLDivElement>('tabList')
const descriptionPanel = useTemplateRef<HTMLElement>('descriptionPanel')
const downloadDialog = useTemplateRef<HTMLDialogElement>('downloadDialog')
const codeFeedback = ref<{ index: number; message: string }>()
const moreActions = useTemplateRef<HTMLDetailsElement>('moreActions')
const shareInput = useTemplateRef<HTMLInputElement>('shareInput')
const feedback = ref('')
const shareUrl = ref('')
const numberFormat = new Intl.NumberFormat('zh-CN')

const totalDownloads = computed(() => props.releaseView.githubDownloads ?? props.thread.stats?.downloads)
const externalDownload = computed(() => resolveExternalDownload(props.thread.externalDownload, props.postPath))
const hasDownloads = computed(() => !!externalDownload.value ||
  props.releaseView.releases.some(release => release.download?.href || release.files?.some(file => file.href)))
const disclosures = computed(() => resolveDisclosures(props.thread.disclosures))
const aboutLinks = computed(() => (props.thread.links ?? []).map(link => ({ ...link, external: aboutLinkKind(link.href) === 'external' })))
const environments = computed(() => environmentRows(props.thread.environments).map(({ side, status }) => ({
  side, status, href: status === '无效' ? undefined : filterHref('environment', side),
})))
const releaseSource = computed(() => props.thread.githubReleases && !props.thread.githubReleaseAssetPrefix
  ? 'https://github.com/' + props.thread.githubReleases.trim() + '/releases'
  : undefined)

async function openDownloads() {
  if (externalDownload.value) {
    codeFeedback.value = undefined
    downloadDialog.value?.showModal()
    return
  }
  activeTab.value = 'versions'
  await nextTick()
  const tab = document.getElementById(id + '-versions-tab')
  tab?.focus({ preventScroll: true })
  tab?.scrollIntoView({ block: 'nearest' })
}

async function copyCode(code: string, index: number) {
  try {
    await navigator.clipboard.writeText(code)
    codeFeedback.value = { index, message: '提取码已复制' }
  } catch {
    const input = document.getElementById(`${id}-code-${index}`) as HTMLInputElement | null
    input?.focus()
    input?.select()
    codeFeedback.value = { index, message: '请手动复制提取码' }
  }
}

const compatibility = computed(() => ([
  { filter: 'version', label: '游戏版本', values: props.thread.gameVersions },
  { filter: 'loader', label: '加载器', values: props.thread.loaders },
] as const).flatMap(({ filter, label, values }) => {
  if (!values?.length) return []
  return [{ filter, label, options: values.map(value => ({ value, href: filterHref(filter, value) })) }]
}))

function filterHref(filter: Filter, value: string) {
  if (!isMiaocraftCollection(props.thread.collection)) return undefined
  if (filter === 'loader') {
    const isMod = normalizeLabel(props.thread.category) === modCategory
    const knownLoader = modLoaders.some(loader => normalizeLabel(loader) === normalizeLabel(value))
    if (!isMod || !knownLoader) return undefined
  }
  const params = new URLSearchParams()
  params.set(filter, value)
  return withBase(props.boardPath) + '?' + params.toString()
}

function moveTabFocus(event: KeyboardEvent) {
  const current = tabs.findIndex(tab => tab.key === activeTab.value)
  let next: number
  switch (event.key) {
    case 'ArrowLeft':
      next = (current + tabs.length - 1) % tabs.length
      break
    case 'ArrowRight':
      next = (current + 1) % tabs.length
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = tabs.length - 1
      break
    default:
      return
  }
  event.preventDefault()
  const tab = tabs[next]
  if (!tab) return
  activeTab.value = tab.key
  tabList.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
}

function findDescriptionAnchor(hash: string) {
  if (hash.length < 2) return null
  try {
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    return descriptionPanel.value?.contains(target) ? target : null
  } catch {
    return null
  }
}

function fragmentTarget(href: string) {
  // A target opts out of VitePress's eager scroll while the description is hidden.
  return href.startsWith('#') ? '_self' : undefined
}

async function followDescriptionAnchor(event: MouseEvent, href: string) {
  if (!href.startsWith('#') || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const hash = new URL(href, window.location.href).hash
  const target = findDescriptionAnchor(hash)
  if (!target) return

  event.preventDefault()
  activeTab.value = 'description'
  await nextTick()
  if (window.location.hash !== hash) window.location.hash = hash
  else target.scrollIntoView({ block: 'start' })
}

function onHashChange() {
  if (activeTab.value === 'description') return
  const target = findDescriptionAnchor(window.location.hash)
  if (!target) return
  activeTab.value = 'description'
  // VitePress can schedule its own scroll for history and same-page links.
  void nextTick(() => window.requestAnimationFrame(() => {
    if (activeTab.value === 'description' && descriptionPanel.value?.contains(target)) {
      target.scrollIntoView({ block: 'start' })
    }
  }))
}

const saved = ref(false)
const postKey = computed(() => formatPostPath(props.postPath))

function syncSaved(markSeen = false) {
  let isSaved = false
  try {
    const storage = window.localStorage
    const posts = readSavedPosts(storage)
    const path = postKey.value
    isSaved = posts.has(path)
    if (markSeen && isSaved && props.revision && posts.get(path) !== props.revision) {
      posts.set(path, props.revision)
      writeSavedPosts(storage, posts)
    }
  } catch {
    // Losing access to storage must leave the post itself accessible.
  }
  saved.value = isSaved
}

function toggleSaved() {
  try {
    const storage = window.localStorage
    const posts = readSavedPosts(storage)
    const path = postKey.value
    const wasSaved = posts.delete(path)
    if (!wasSaved) posts.set(path, props.revision ?? null)
    writeSavedPosts(storage, posts)
    saved.value = !wasSaved
    feedback.value = wasSaved ? '已取消收藏。' : '已收藏。'
  } catch {
    feedback.value = '浏览器存储不可用，无法保存此操作。'
  }
}

function onStorage(event: StorageEvent) {
  if (event.key === savedPostsKey || event.key === null) syncSaved()
}

function closeMore(restoreFocus = false) {
  if (!moreActions.value?.open) return
  moreActions.value.open = false
  if (restoreFocus) moreActions.value.querySelector('summary')?.focus()
}

function onOutsidePointer(event: PointerEvent) {
  if (event.target instanceof Node && !moreActions.value?.contains(event.target)) closeMore()
}

function onMoreFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !moreActions.value?.contains(event.relatedTarget)) closeMore()
}

async function copyThreadLink() {
  const link = new URL(withBase(props.postPath), window.location.href).href
  feedback.value = ''
  try {
    await navigator.clipboard.writeText(link)
    shareUrl.value = ''
    closeMore(true)
    feedback.value = '已复制帖子链接。'
  } catch {
    closeMore()
    shareUrl.value = link
    await nextTick()
    shareInput.value?.focus()
    shareInput.value?.select()
  }
}

onMounted(() => {
  syncSaved(true)
  window.addEventListener('storage', onStorage)
  window.addEventListener('hashchange', onHashChange)
  document.addEventListener('pointerdown', onOutsidePointer)
})

onUnmounted(() => {
  window.removeEventListener('storage', onStorage)
  window.removeEventListener('hashchange', onHashChange)
  document.removeEventListener('pointerdown', onOutsidePointer)
})

watch(() => props.postPath, () => {
  activeTab.value = 'description'
  feedback.value = ''
  shareUrl.value = ''
  closeMore()
  syncSaved(true)
})

watch(() => props.revision, () => syncSaved(true))
</script>

<template>
  <article class="forum-thread" :aria-labelledby="`${id}-title`">
    <header class="forum-thread-hero">
      <div class="forum-thread-identity">
        <img v-if="thread.thumbnail" class="forum-thread-thumbnail" :src="withBase(thread.thumbnail)" alt="" width="96" height="96" />
        <div class="forum-thread-heading">
          <div class="forum-thread-category">
            <span v-if="thread.category">{{ thread.category }}</span>
            <span v-if="thread.pinned" class="forum-tag">置顶</span>
          </div>
          <h1 :id="`${id}-title`">{{ title }}</h1>
          <p v-if="thread.summary" class="forum-thread-summary">{{ thread.summary }}</p>
          <ul class="forum-thread-facts" role="list">
            <li class="forum-thread-stat">
              <ForumIcon name="eye" />
              <span>阅读量 <span id="vercount_value_page_pv">—</span></span>
            </li>
            <li v-if="totalDownloads !== undefined" class="forum-thread-stat">
              <ForumIcon name="download" />
              <span>下载量 {{ numberFormat.format(totalDownloads) }}</span>
            </li>
            <li v-if="thread.stats?.followers !== undefined">{{ numberFormat.format(thread.stats.followers) }} 人关注</li>
            <li v-for="tag in thread.tags?.slice(0, 3)" :key="tag">
              <a class="forum-thread-chip" :href="filterHref('tag', tag)">{{ tag }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="forum-thread-action-area">
        <div class="forum-thread-actions">
          <button type="button" class="forum-thread-button forum-thread-button--primary" :disabled="!hasDownloads"
            :aria-haspopup="externalDownload ? 'dialog' : undefined"
            :title="externalDownload?.title ?? (hasDownloads ? '查看可下载的版本' : '暂无可下载的文件')" @click="openDownloads">
            <ForumIcon name="download" />
            下载
          </button>
          <button type="button" class="forum-thread-button" aria-label="收藏" :aria-pressed="saved" @click="toggleSaved">
            <span class="vpi-heart" aria-hidden="true" />{{ saved ? '已收藏' : '收藏' }}
          </button>
          <details ref="moreActions" class="forum-thread-more" @keydown.esc.stop="closeMore(true)" @focusout="onMoreFocusOut">
            <summary class="forum-thread-button"><span class="vpi-more-horizontal" aria-hidden="true" />更多</summary>
            <div class="forum-thread-popover">
              <button type="button" @click="copyThreadLink"><span class="vp-icon forum-thread-copy-icon" aria-hidden="true" />复制帖子链接</button>
              <a v-if="thread.githubSource" :href="thread.githubSource" target="_blank" rel="noopener noreferrer" @click="closeMore(true)">
                <span class="vpi-social-github" aria-hidden="true" />GitHub 源码
              </a>
            </div>
          </details>
        </div>
        <p class="forum-thread-feedback" role="status">{{ feedback }}</p>
        <label v-if="shareUrl" class="forum-thread-share">
          <span>手动复制帖子链接</span>
          <input ref="shareInput" type="text" readonly :value="shareUrl" @copy.stop @selectstart.stop />
        </label>
      </div>
    </header>

    <dialog v-if="externalDownload" ref="downloadDialog" class="forum-download-dialog"
      :aria-labelledby="`${id}-download-title`" :aria-describedby="`${id}-download-notice`" @click.self="downloadDialog?.close()">
      <div class="forum-download-body">
        <div class="forum-download-heading">
          <ForumIcon name="download" />
          <h2 :id="`${id}-download-title`">{{ externalDownload.title }}</h2>
          <button type="button" aria-label="关闭下载窗口" autofocus @click="downloadDialog?.close()">
            <svg width="18" height="18" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
              <path d="M3 3l10 10M13 3 3 13" />
            </svg>
          </button>
        </div>
        <p :id="`${id}-download-notice`">文件托管在站外，下载链接将在新标签页打开。</p>
        <p v-if="externalDownload.description">{{ externalDownload.description }}</p>
        <div v-for="({ site, host, href, code }, index) in externalDownload.sources" :key="`${index}-${href}`" class="forum-download-source">
          <div class="forum-download-destination">
            <div><strong>{{ site }}</strong><span>{{ host }}</span></div>
            <a class="forum-thread-button forum-thread-button--primary" :href="href" target="_blank" rel="noopener noreferrer"
              :aria-label="`前往${site}下载（新标签页）`">
              前往下载<span class="vpi-arrow-right" aria-hidden="true" />
            </a>
          </div>
          <template v-if="code">
            <div class="forum-download-code">
              <label :for="`${id}-code-${index}`">提取码</label>
              <input :id="`${id}-code-${index}`" type="text" readonly :value="code" @copy.stop @selectstart.stop @contextmenu.stop />
              <button type="button" :aria-label="`复制${site}提取码`" @click="copyCode(code, index)">
                <span class="vp-icon forum-thread-copy-icon" aria-hidden="true" />复制
              </button>
            </div>
            <p role="status">{{ codeFeedback?.index === index ? codeFeedback.message : '' }}</p>
          </template>
        </div>
      </div>
    </dialog>

    <div class="forum-thread-grid">
      <div class="forum-thread-main">
        <div ref="tabList" class="forum-thread-tabs" role="tablist" aria-label="帖子内容" @keydown="moveTabFocus">
          <button
            v-for="tab in tabs"
            :id="`${id}-${tab.key}-tab`"
            :key="tab.key"
            type="button"
            role="tab"
            class="forum-thread-tab"
            :aria-selected="activeTab === tab.key"
            :aria-controls="`${id}-${tab.key}-panel`"
            :tabindex="activeTab === tab.key ? 0 : -1"
            @click="activeTab = tab.key"
          >{{ tab.label }}</button>
        </div>

        <!-- Keep VitePress Content mounted so its Markdown anchors and image viewer survive tab switches. -->
        <section
          v-show="activeTab === 'description'"
          :id="`${id}-description-panel`"
          ref="descriptionPanel"
          class="forum-thread-panel forum-thread-description"
          role="tabpanel"
          :aria-labelledby="`${id}-description-tab`"
          tabindex="0"
        >
          <Content class="vp-doc forum-article-body" />
        </section>

        <section
          v-show="activeTab === 'gallery'"
          :id="id + '-gallery-panel'"
          class="forum-thread-panel forum-thread-panel--standalone"
          role="tabpanel"
          :aria-labelledby="id + '-gallery-tab'"
          tabindex="0"
        >
          <ForumGallery :images="thread.gallery ?? []" />
        </section>

        <section
          v-show="activeTab === 'changelog'"
          :id="id + '-changelog-panel'"
          class="forum-thread-panel forum-thread-panel--standalone"
          role="tabpanel"
          :aria-labelledby="id + '-changelog-tab'"
          tabindex="0"
        >
          <ForumReleasePanel mode="changelog" :data="releaseView" :source-href="releaseSource" />
        </section>

        <section
          v-show="activeTab === 'versions'"
          :id="id + '-versions-panel'"
          class="forum-thread-panel forum-thread-panel--standalone"
          role="tabpanel"
          :aria-labelledby="id + '-versions-tab'"
          tabindex="0"
        >
          <ForumReleasePanel mode="versions" :data="releaseView" :source-href="releaseSource" />
        </section>
      </div>

      <aside class="forum-thread-rail" aria-label="帖子资料">
        <section v-if="thread.game || compatibility.length || environments.length" class="forum-thread-card">
          <h2>兼容性</h2>
          <dl class="forum-thread-compatibility">
            <div v-if="thread.game">
              <dt>游戏</dt>
              <dd>{{ thread.game }}</dd>
            </div>
            <div v-for="group in compatibility" :key="group.filter">
              <dt>{{ group.label }}</dt>
              <dd class="forum-thread-chips">
                <template v-for="{ value, href } in group.options" :key="value">
                  <a v-if="href" class="forum-thread-chip" :href="href">{{ value }}</a>
                  <span v-else class="forum-thread-chip">{{ value }}</span>
                </template>
              </dd>
            </div>
            <div v-if="environments.length">
              <dt>运行环境</dt>
              <dd class="forum-thread-environments">
                <div v-for="{ side, status, href } in environments" :key="side" class="forum-thread-side">
                  <a v-if="href" :href="href" :aria-label="`筛选${side}帖子`">{{ side }}</a><span v-else>{{ side }}</span>
                  <span class="forum-thread-side-status" :data-status="status">{{ status }}</span>
                </div>
              </dd>
            </div>
          </dl>
        </section>

        <section v-if="thread.tags?.length" class="forum-thread-card">
          <h2>标签</h2>
          <ul class="forum-thread-chips" role="list">
            <li v-for="tag in thread.tags" :key="tag"><a class="forum-thread-chip" :href="filterHref('tag', tag)">{{ tag }}</a></li>
          </ul>
        </section>

        <section v-if="thread.authors?.length" class="forum-thread-card">
          <h2>作者</h2>
          <ul class="forum-thread-authors" role="list">
            <li v-for="(author, index) in thread.authors" :key="`${author.name}-${index}`">
              <img v-if="author.avatar" :src="withBase(author.avatar)" width="36" height="36" alt="" loading="lazy" />
              <span v-else class="forum-thread-author-mark" aria-hidden="true">{{ [...author.name][0] }}</span>
              <div>
                <a v-if="author.href" :href="withBase(author.href)" :target="fragmentTarget(author.href)" @click="followDescriptionAnchor($event, author.href)">{{ author.name }}</a>
                <span v-else>{{ author.name }}</span>
                <div v-if="author.role" class="forum-thread-author-role">{{ author.role }}</div>
              </div>
            </li>
          </ul>
        </section>

        <div class="forum-thread-info-stack">
          <section class="forum-thread-card" :aria-labelledby="`${id}-info`">
            <h2 :id="`${id}-info`">信息</h2>
            <ul v-if="disclosures.length" class="forum-thread-disclosures" role="list" aria-label="披露信息">
              <li v-for="{ icon, label } in disclosures" :key="icon">
                <ForumIcon :name="icon" /><span>{{ label }}</span>
              </li>
            </ul>
            <dl class="forum-thread-info">
              <div>
                <dt>许可证</dt>
                <dd>
                  <a v-if="thread.license?.href" :href="withBase(thread.license.href)" :target="fragmentTarget(thread.license.href)" @click="followDescriptionAnchor($event, thread.license.href)">{{ thread.license.name }}</a>
                  <span v-else>{{ thread.license?.name || '未声明' }}</span>
                </dd>
              </div>
              <div>
                <dt>发布日期</dt>
                <dd><time :datetime="thread.published">{{ thread.published }}</time></dd>
              </div>
              <div>
                <dt>更新日期</dt>
                <dd><time :datetime="thread.updated ?? thread.published">{{ thread.updated ?? thread.published }}</time></dd>
              </div>
            </dl>
          </section>

          <section v-if="aboutLinks.length" class="forum-thread-card" :aria-labelledby="`${id}-about`">
            <h2 :id="`${id}-about`">关于</h2>
            <ul class="forum-thread-links" role="list">
              <li v-for="{ label, href, external } in aboutLinks" :key="`${label}-${href}`">
                <a :href="withBase(href)" :target="external ? '_blank' : fragmentTarget(href)"
                  :rel="external ? 'noopener noreferrer' : undefined" @click="followDescriptionAnchor($event, href)">
                  {{ label }}<span class="vpi-arrow-right" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </section>
        </div>
      </aside>
    </div>
  </article>
</template>

<style scoped src="./forum-thread.css"></style>
