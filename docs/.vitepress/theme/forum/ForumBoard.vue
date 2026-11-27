<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId } from 'vue'
import { data as threads } from './threads.data'
import { isMiaocraftCollection, normalizeLabel, resolveForumTags } from './metadata'
import { formatPostPath, readSavedPosts, savedPostsKey, writeSavedPosts } from './saved-posts'
import type { SavedPosts } from './saved-posts'
import {
  facetKeys,
  facets,
  filterOptions,
  modCategory,
  pageSizes,
  paginationItems,
  readBoardState,
  scopeBoardFilters,
  selectThreads,
  sortKeys,
  sortLabels,
  uniqueLabels,
  writeBoardState,
} from './forum-board-state'
import type { ForumBoardState, ForumFacet } from './forum-board-state'
import './forum-board.css'

const { site } = useData()
const state = shallowRef(readBoardState())
const searchInput = ref('')
const versionSearch = ref('')
const mobileFiltersOpen = ref(false)
const savedPosts = shallowRef<SavedPosts>(new Map())
const savedPaths = computed(() => new Set(savedPosts.value.keys()))
const collections = uniqueLabels(threads.map(thread => thread.collection ?? ''))
const collectionThreads = computed(() => threadsInCollection(state.value.collection))
const boardId = useId()
const filterId = `${boardId}-filters`
const countFormat = new Intl.NumberFormat('zh-CN')
let boardPath = ''
let syncedSearch = ''
let editingSearch = false
let navigation: EventTarget | undefined

type HistoryMode = 'push' | 'replace'

const availableSorts = computed(() => sortKeys.filter((sort) => {
  if ((sort === 'downloads' || sort === 'followers') && sort !== state.value.sort) {
    return threads.some(thread => typeof thread.stats?.[sort] === 'number')
  }
  return true
}))
const sortModel = computed({
  get: () => state.value.sort,
  set: sort => changeBoard({ sort }),
})
const sizeModel = computed({
  get: () => state.value.perPage,
  set: perPage => changeBoard({ perPage }),
})

const showMiaocraftFilters = computed(() => isMiaocraftCollection(state.value.collection))
const sidebarFacets = facetKeys.filter(facet => facet !== 'loader')

function facetOptions(facet: ForumFacet) {
  const selected = new Set(state.value[facet].map(normalizeLabel))
  return filterOptions(collectionThreads.value, facet, state.value.collection).map(value => {
    const key = normalizeLabel(value)
    return { key, value, checked: selected.has(key) }
  })
}

const modLoaderOptions = computed(() => showMiaocraftFilters.value ? facetOptions('loader') : [])
const filterGroups = computed(() => {
  if (!showMiaocraftFilters.value) return []
  return sidebarFacets.map(key => {
    const options = facetOptions(key)
    const search = key === 'version' ? normalizeLabel(versionSearch.value) : ''
    const visibleOptions = options.filter(option => option.checked || option.key.includes(search))
    const selectedCount = state.value[key].length + (key === 'category' ? state.value.loader.length : 0)
    return { key, label: facets[key].label, options, visibleOptions, selectedCount }
  }).filter(group => group.options.length)
})
const appliedFacets = computed(() => facetKeys.flatMap(facet =>
  state.value[facet].map(value => ({ facet, value })),
))
const hasFilters = computed(() => Boolean(
  state.value.query || state.value.savedOnly || appliedFacets.value.length,
))
const results = computed(() => selectThreads(collectionThreads.value, state.value, savedPaths.value))

function hasSavedUpdate(thread: typeof threads[number]) {
  const seen = savedPosts.value.get(formatPostPath(thread.url))
  return seen != null && seen !== thread.revision
}

const savedUpdateCount = computed(() => state.value.savedOnly ? results.value.filter(hasSavedUpdate).length : 0)
const totalPages = computed(() => Math.max(1, Math.ceil(results.value.length / state.value.perPage)))
const currentPage = computed(() => Math.min(state.value.page, totalPages.value))
const pageItems = computed(() => paginationItems(currentPage.value, totalPages.value))
const pageStart = computed(() => (currentPage.value - 1) * state.value.perPage)
const visiblePosts = computed(() => results.value
  .slice(pageStart.value, pageStart.value + state.value.perPage)
  .map((thread) => {
    const contributor = thread.authors?.find(person => person.name.trim())
    return {
      thread,
      tags: uniqueLabels([thread.category, ...resolveForumTags(thread), ...(thread.loaders ?? []), ...(thread.environments ?? [])]),
      contributor: contributor && { label: contributor.role?.trim() || '作者', name: contributor.name.trim() },
      initials: Array.from(thread.title.trim())[0]?.toUpperCase() || '帖',
      updated: Boolean(thread.updated && thread.updated !== thread.published),
      date: thread.updated ?? thread.published,
      hasUpdate: state.value.savedOnly && hasSavedUpdate(thread),
    }
  }))

function isBoardLocation() {
  return formatPostPath(window.location.pathname, site.value.base) === boardPath
}

function syncUrl(mode: HistoryMode) {
  if (!isBoardLocation()) return
  const url = new URL(window.location.href)
  writeBoardState(url.searchParams, state.value)
  if (url.href === window.location.href) return

  const history = window.history
  if (mode === 'push') {
    // Keep the scroll position in the format expected by VitePress when navigating back.
    history.replaceState({ ...history.state, scrollPosition: window.scrollY }, '')
    syncedSearch = url.search
    history.pushState({}, '', url)
  } else {
    syncedSearch = url.search
    history.replaceState(history.state ?? {}, '', url)
  }
}

function clampPage() {
  if (state.value.page !== currentPage.value) {
    state.value = { ...state.value, page: currentPage.value }
    syncUrl('replace')
  }
}

function threadsInCollection(collection: string) {
  const key = normalizeLabel(collection)
  if (!key) return threads
  return threads.filter(thread => normalizeLabel(thread.collection ?? '') === key)
}

function scopeBoardState(board: ForumBoardState): ForumBoardState {
  const collection = collections.find(label => normalizeLabel(label) === normalizeLabel(board.collection)) ?? ''
  return scopeBoardFilters({ ...board, collection }, threadsInCollection(collection))
}

function restoreLocation() {
  if (!isBoardLocation()) return
  syncedSearch = window.location.search
  editingSearch = false
  const next = scopeBoardState(readBoardState(new URLSearchParams(syncedSearch)))
  if (next.collection !== state.value.collection) resetSidebar()
  state.value = next
  searchInput.value = next.query
  clampPage()
  syncUrl('replace')
}

function refreshSaved() {
  let posts: Map<string, string | null> | undefined
  try {
    const storage = window.localStorage
    posts = readSavedPosts(storage)
    let initialized = false
    for (const thread of threads) {
      const path = formatPostPath(thread.url)
      if (posts.get(path) === null) {
        // Old bookmarks have no last-viewed revision. Use the current post as their starting point.
        posts.set(path, thread.revision)
        initialized = true
      }
    }
    if (initialized) writeSavedPosts(storage, posts)
  } catch {
    // Keep the loaded bookmarks visible if saving their starting point fails.
  }
  savedPosts.value = posts ?? new Map()
}

function onStorage(event: StorageEvent) {
  if (event.key === savedPostsKey || event.key === null) {
    refreshSaved()
    clampPage()
  }
}

function restorePage() {
  if (!isBoardLocation()) return
  refreshSaved()
  restoreLocation()
}

function onHistoryEntryChange() {
  if (window.location.search !== syncedSearch) restorePage()
}

onMounted(() => {
  boardPath = formatPostPath(window.location.pathname, site.value.base)
  restorePage()
  window.addEventListener('popstate', restorePage)
  window.addEventListener('pageshow', restorePage)
  window.addEventListener('storage', onStorage)
  // Newer browsers also report same-path links handled through the VitePress router.
  navigation = (window as Window & { navigation?: EventTarget }).navigation
  navigation?.addEventListener('currententrychange', onHistoryEntryChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('popstate', restorePage)
  window.removeEventListener('pageshow', restorePage)
  window.removeEventListener('storage', onStorage)
  navigation?.removeEventListener('currententrychange', onHistoryEntryChange)
})

function changeBoard(patch: Partial<ForumBoardState>, mode: HistoryMode = 'push') {
  state.value = scopeBoardState({ ...state.value, page: 1, ...patch })
  syncUrl(mode)
}

function onSearchInput(event: Event) {
  if ((event as InputEvent).isComposing) return
  searchInput.value = (event.currentTarget as HTMLInputElement).value
  const query = searchInput.value.trim()
  if (query !== state.value.query) {
    // One history entry per search edit keeps the previous filters reachable without replaying keystrokes.
    changeBoard({ query }, editingSearch ? 'replace' : 'push')
    editingSearch = true
  }
}

function finishSearch() {
  editingSearch = false
}

function resetSidebar() {
  versionSearch.value = ''
  mobileFiltersOpen.value = false
}

function chooseCollection(collection: string) {
  if (collection === state.value.collection) return
  resetSidebar()
  changeBoard({ collection, tag: [] })
}

function toggleFacet(facet: ForumFacet, value: string) {
  const key = normalizeLabel(value)
  const selected = state.value[facet]
  const removing = selected.some(label => normalizeLabel(label) === key)
  const values = removing ? selected.filter(label => normalizeLabel(label) !== key) : [...selected, value]
  if (facet === 'category' && key === modCategory && removing) {
    changeBoard({ category: values, loader: [] })
  } else {
    changeBoard({ [facet]: values })
  }
}

function resetFilters() {
  searchInput.value = ''
  versionSearch.value = ''
  const { collection, sort, perPage, view } = state.value
  changeBoard({ ...readBoardState(), collection, sort, perPage, view })
}

function changeView(view: ForumBoardState['view']) {
  if (view !== state.value.view) changeBoard({ view, page: currentPage.value })
}

function goToPage(page: number) {
  if (page >= 1 && page <= totalPages.value && page !== currentPage.value) changeBoard({ page })
}
</script>

<template>
  <section class="forum-browse" aria-label="浏览帖子">
    <div class="forum-browse-categories" role="group" aria-label="帖子系列">
      <button type="button" :aria-pressed="!state.collection" @click="chooseCollection('')">全部</button>
      <button
        v-for="collection in collections"
        :key="collection"
        type="button"
        :aria-pressed="state.collection === collection"
        @click="chooseCollection(collection)"
      >{{ collection }}</button>
    </div>

    <div class="forum-browse-layout" :class="{ 'has-filters': filterGroups.length }">
      <div class="forum-browse-head">
        <div class="forum-browse-search" role="search" aria-label="帖子搜索">
          <input
            :value="searchInput"
            type="search"
            aria-label="搜索帖子"
            placeholder="搜索标题、摘要、标签或作者"
            @input="onSearchInput"
            @compositionend="onSearchInput"
            @blur="finishSearch"
            @keydown.enter="finishSearch"
          />
        </div>
        <button
          v-if="filterGroups.length"
          type="button"
          class="forum-browse-mobile-filters"
          :aria-expanded="mobileFiltersOpen"
          :aria-controls="filterId"
          @click="mobileFiltersOpen = !mobileFiltersOpen"
        >筛选<span v-if="appliedFacets.length">（{{ appliedFacets.length }}）</span></button>
      </div>

      <aside
        v-if="filterGroups.length"
        :id="filterId"
        class="forum-browse-facets"
        :class="{ 'is-open': mobileFiltersOpen }"
        aria-label="Miaocraft 筛选"
      >
        <details v-for="group in filterGroups" :key="group.key" class="forum-browse-facet" open>
          <summary>
            <span>{{ group.label }}</span>
            <span v-if="group.selectedCount" class="forum-browse-facet-count">{{ group.selectedCount }}</span>
          </summary>
          <div class="forum-browse-facet-body">
            <input
              v-if="group.key === 'version' && group.options.length"
              v-model="versionSearch"
              class="forum-browse-version-search"
              type="search"
              aria-label="查找游戏版本"
              placeholder="查找游戏版本"
            />
            <fieldset v-if="group.visibleOptions.length" class="forum-browse-facet-options">
              <legend class="forum-browse-sr-only">{{ group.label }}</legend>
              <template v-for="option in group.visibleOptions" :key="option.key">
                <label class="forum-browse-facet-option">
                  <input type="checkbox" :checked="option.checked" @change="toggleFacet(group.key, option.value)" />
                  <span>{{ option.value }}</span>
                </label>
                <div
                  v-if="group.key === 'category' && option.key === modCategory && modLoaderOptions.length"
                  class="forum-browse-subfacets"
                  role="group"
                  :aria-label="facets.loader.label"
                >
                  <label v-for="loader in modLoaderOptions" :key="loader.key" class="forum-browse-facet-option">
                    <input type="checkbox" :checked="loader.checked" @change="toggleFacet('loader', loader.value)" />
                    <span>{{ loader.value }}</span>
                  </label>
                </div>
              </template>
            </fieldset>
            <p v-else class="forum-browse-facet-empty">没有匹配的版本</p>
          </div>
        </details>
      </aside>

      <div class="forum-browse-results">
        <div class="forum-browse-toolbar">
          <div class="forum-browse-tools">
            <label class="forum-browse-select">
              <span>排序</span>
              <select v-model="sortModel">
                <option v-for="sort in availableSorts" :key="sort" :value="sort">{{ sortLabels[sort] }}</option>
              </select>
            </label>
            <label class="forum-browse-select">
              <span>每页</span>
              <select v-model="sizeModel">
                <option v-for="size in pageSizes" :key="size" :value="size">{{ size }} 篇</option>
              </select>
            </label>
            <div class="forum-browse-view" role="group" aria-label="帖子显示方式">
              <button type="button" :aria-pressed="state.view === 'list'" @click="changeView('list')">列表</button>
              <button type="button" :aria-pressed="state.view === 'grid'" @click="changeView('grid')">网格</button>
            </div>
            <button
              type="button"
              class="forum-browse-saved"
              :aria-pressed="state.savedOnly"
              @click="changeBoard({ savedOnly: !state.savedOnly })"
            >已收藏</button>
          </div>
        </div>

        <div v-if="hasFilters" class="forum-browse-applied" role="group" aria-label="已用筛选">
          <button type="button" class="forum-browse-chip forum-browse-clear" @click="resetFilters">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">
              <circle cx="8" cy="8" r="6" />
              <path d="m6 6 4 4m0-4-4 4" stroke-linecap="round" />
            </svg>
            清除筛选
          </button>
          <button
            v-for="{ facet, value } in appliedFacets"
            :key="`${facet}-${value}`"
            type="button"
            class="forum-browse-chip"
            @click="toggleFacet(facet, value)"
          >{{ value }} <span aria-hidden="true">×</span><span class="forum-browse-sr-only">（移除{{ facets[facet].label }}筛选）</span></button>
        </div>

        <div class="forum-browse-result-bar">
          <p class="forum-browse-count" role="status">
            共 {{ results.length }} 篇<span v-if="savedUpdateCount">，{{ savedUpdateCount }} 篇有更新</span><span v-if="totalPages > 1">，第 {{ pageStart + 1 }}–{{ pageStart + visiblePosts.length }} 篇</span>
          </p>
          <nav v-if="totalPages > 1" class="forum-browse-pagination" aria-label="帖子分页">
            <button type="button" :disabled="currentPage === 1" aria-label="上一页" @click="goToPage(currentPage - 1)">
              <span aria-hidden="true">‹</span>
            </button>
            <template v-for="item in pageItems" :key="item">
              <button
                v-if="typeof item === 'number'"
                type="button"
                :aria-label="`第 ${item} 页`"
                :aria-current="item === currentPage ? 'page' : undefined"
                @click="goToPage(item)"
              >{{ item }}</button>
              <span v-else aria-hidden="true">…</span>
            </template>
            <button type="button" :disabled="currentPage === totalPages" aria-label="下一页" @click="goToPage(currentPage + 1)">
              <span aria-hidden="true">›</span>
            </button>
          </nav>
        </div>

        <ul v-if="visiblePosts.length" class="forum-browse-posts" :class="{ 'is-grid': state.view === 'grid' }">
          <li v-for="({ thread, tags, contributor, initials, updated, date, hasUpdate }, index) in visiblePosts" :key="thread.url">
            <a
              :href="withBase(thread.url)"
              class="forum-browse-card"
              :aria-labelledby="`${boardId}-post-${index}`"
              :aria-describedby="hasUpdate ? `${boardId}-update-${index}` : undefined"
            >
              <img
                v-if="thread.thumbnail"
                class="forum-browse-card-icon"
                :src="withBase(thread.thumbnail)"
                alt=""
                loading="lazy"
                decoding="async"
                width="88"
                height="88"
              />
              <span v-else class="forum-browse-card-icon forum-browse-initial" aria-hidden="true">{{ initials }}</span>
              <div class="forum-browse-card-content">
                <div class="forum-browse-card-heading">
                  <h2 :id="`${boardId}-post-${index}`">{{ thread.title }}</h2>
                  <span v-if="contributor" class="forum-browse-contributor">{{ contributor.label }} {{ contributor.name }}</span>
                </div>
                <p v-if="thread.summary" class="forum-browse-summary">{{ thread.summary }}</p>
                <div class="forum-browse-card-tags">
                  <span v-if="hasUpdate" :id="`${boardId}-update-${index}`" class="forum-browse-tag has-update">有更新</span>
                  <span v-if="thread.pinned" class="forum-browse-tag is-pinned">置顶</span>
                  <span v-for="(tag, tagIndex) in tags" :key="tag" class="forum-browse-tag" :class="{ 'is-category': tagIndex === 0 }">{{ tag }}</span>
                </div>
              </div>
              <div class="forum-browse-card-meta">
                <div v-if="typeof thread.stats?.downloads === 'number' || typeof thread.stats?.followers === 'number'" class="forum-browse-stats">
                  <span v-if="typeof thread.stats?.downloads === 'number'">{{ countFormat.format(thread.stats.downloads) }} 下载</span>
                  <span v-if="typeof thread.stats?.followers === 'number'">{{ countFormat.format(thread.stats.followers) }} 关注</span>
                </div>
                <time :datetime="date">{{ updated ? '更新' : '发布' }} {{ date }}</time>
              </div>
            </a>
          </li>
        </ul>
        <p v-else class="forum-browse-empty">{{ threads.length ? '没有符合条件的帖子。' : '暂无帖子。' }}</p>
      </div>
    </div>
  </section>
</template>
