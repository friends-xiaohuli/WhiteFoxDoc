import { isMiaocraftCollection, miaocraftTags, normalizeLabel, runtimeEnvironments } from './metadata'
import { formatPostPath } from './saved-posts'
import type { ForumThread } from './types'

export const facets = {
  category: { label: '类别', field: 'category' },
  version: { label: '游戏版本', field: 'gameVersions' },
  loader: { label: '模组加载器', field: 'loaders' },
  tag: { label: '标签', field: 'tags' },
  environment: { label: '运行环境', field: 'environments' },
} as const

export type ForumFacet = keyof typeof facets
export const facetKeys = Object.keys(facets) as ForumFacet[]
export const pageSizes = [12, 20, 36, 60] as const
export const sortLabels = {
  featured: '置顶优先',
  updated: '最近更新',
  published: '最新发布',
  downloads: '下载数量',
  followers: '关注数量',
  title: '标题',
} as const

export type ForumSort = keyof typeof sortLabels
export const sortKeys = Object.keys(sortLabels) as ForumSort[]

export interface ForumBoardState extends Record<ForumFacet, string[]> {
  query: string
  collection: string
  sort: ForumSort
  perPage: number
  view: 'list' | 'grid'
  page: number
  savedOnly: boolean
}

const defaultSort = 'featured'
const defaultPageSize = 20
const labelOrder = new Intl.Collator('zh-CN', { numeric: true })
export const modCategory = '模组'
export const modLoaders = ['Fabric', 'Forge', 'NeoForge'] as const
const categoryOrder = [modCategory, '资源包', '数据包', '光影包', '整合包', '插件', '服务器']

export function uniqueLabels(values: readonly string[]) {
  const labels = new Map<string, string>()
  for (const value of values) {
    const key = normalizeLabel(value)
    if (key && !labels.has(key)) labels.set(key, value.trim())
  }
  return [...labels.values()]
}

export function readBoardState(params = new URLSearchParams()): ForumBoardState {
  const sort = sortKeys.find(key => key === params.get('sort')) ?? defaultSort
  const perPage = pageSizes.find(size => String(size) === params.get('perPage')) ?? defaultPageSize
  const pageText = params.get('page') ?? ''
  const page = /^\d+$/.test(pageText) ? Number(pageText) : 1
  return {
    query: params.get('q')?.trim() ?? '',
    collection: params.get('collection')?.trim() ?? '',
    category: uniqueLabels(params.getAll('category')),
    version: uniqueLabels(params.getAll('version')),
    loader: uniqueLabels(params.getAll('loader')),
    tag: uniqueLabels(params.getAll('tag')),
    environment: uniqueLabels(params.getAll('environment')),
    sort,
    perPage,
    view: params.get('view') === 'grid' ? 'grid' : 'list',
    page: Number.isSafeInteger(page) && page >= 1 ? page : 1,
    savedOnly: params.get('saved') === '1',
  }
}

export function writeBoardState(params: URLSearchParams, state: ForumBoardState) {
  const fields = {
    q: state.query,
    collection: state.collection,
    sort: state.sort === defaultSort ? '' : state.sort,
    perPage: state.perPage === defaultPageSize ? '' : String(state.perPage),
    view: state.view === 'list' ? '' : state.view,
    page: state.page === 1 ? '' : String(state.page),
    saved: state.savedOnly ? '1' : '',
  }
  for (const [key, value] of Object.entries(fields)) {
    if (value) params.set(key, value)
    else params.delete(key)
  }
  for (const facet of facetKeys) {
    params.delete(facet)
    for (const value of state[facet]) params.append(facet, value)
  }
}

function facetValues(thread: ForumThread, facet: ForumFacet) {
  const value = thread[facets[facet].field]
  return typeof value === 'string' ? [value] : value ?? []
}

export function filterOptions(threads: readonly ForumThread[], facet: ForumFacet, collection = '') {
  const eligible = facet === 'loader' ? threads.filter(thread => normalizeLabel(thread.category) === modCategory) : threads
  const labels = uniqueLabels(eligible.flatMap(thread => facetValues(thread, facet)))
  const registered = new Set(labels.map(normalizeLabel))
  if (facet === 'category') {
    return [
      ...categoryOrder.filter(category => registered.has(category)),
      ...labels.filter(label => !categoryOrder.includes(normalizeLabel(label))).sort(labelOrder.compare),
    ]
  }
  if (facet === 'loader') return modLoaders.filter(loader => registered.has(normalizeLabel(loader)))
  if (facet === 'environment') return runtimeEnvironments.filter(environment => registered.has(environment))
  if (facet === 'tag' && isMiaocraftCollection(collection)) return miaocraftTags.filter(tag => registered.has(tag))
  return labels.sort(facet === 'version'
    ? (a, b) => labelOrder.compare(b, a)
    : labelOrder.compare)
}

export function scopeBoardFilters(state: ForumBoardState, threads: readonly ForumThread[]) {
  const next = { ...state }
  const showMiaocraftFilters = isMiaocraftCollection(state.collection)
  for (const facet of facetKeys) {
    if (!showMiaocraftFilters && facet !== 'tag') {
      next[facet] = []
    } else if (state[facet].length) {
      const selected = new Set(state[facet].map(normalizeLabel))
      next[facet] = filterOptions(threads, facet, state.collection).filter(value => selected.has(normalizeLabel(value)))
    }
  }
  if (next.loader.length && !next.category.includes(modCategory)) next.category = [modCategory, ...next.category]
  return next
}

export function selectThreads(
  threads: readonly ForumThread[],
  state: ForumBoardState,
  savedPaths: ReadonlySet<string>,
) {
  const terms = normalizeLabel(state.query).split(/\s+/).filter(Boolean)
  const loaders = new Set(state.loader.map(normalizeLabel))
  const activeFacets = facetKeys.filter(facet => facet !== 'loader' && state[facet].length).map(facet => ({
    facet,
    values: new Set(state[facet].map(normalizeLabel)),
  }))

  return threads.filter((thread) => {
    if (state.savedOnly && !savedPaths.has(formatPostPath(thread.url))) return false
    // Match every selected facet and any selected value within that facet.
    if (!activeFacets.every(({ facet, values }) => facetValues(thread, facet).some(value => values.has(normalizeLabel(value))))) {
      return false
    }
    // Nested loader selections narrow only the mod category.
    if (loaders.size && normalizeLabel(thread.category) === modCategory &&
        !facetValues(thread, 'loader').some(value => loaders.has(normalizeLabel(value)))) return false
    if (terms.length === 0) return true
    const searchable = normalizeLabel([
      thread.title, thread.summary, thread.game, thread.collection,
      ...facetKeys.flatMap(facet => facetValues(thread, facet)),
      ...(thread.authors?.map(author => author.name) ?? []),
    ].join('\n'))
    return terms.every(term => searchable.includes(term))
  }).sort((a, b) => compareThreads(a, b, state.sort))
}

function compareThreads(a: ForumThread, b: ForumThread, sort: ForumSort) {
  const newestUpdate = (b.updated ?? b.published).localeCompare(a.updated ?? a.published)
  const newestPublication = b.published.localeCompare(a.published)
  const titleOrder = labelOrder.compare(a.title, b.title)
  let order = 0
  switch (sort) {
    case 'featured':
      order = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
      break
    case 'updated':
      order = newestUpdate
      break
    case 'published':
      order = newestPublication
      break
    case 'downloads':
      order = (b.stats?.downloads ?? -1) - (a.stats?.downloads ?? -1)
      break
    case 'followers':
      order = (b.stats?.followers ?? -1) - (a.stats?.followers ?? -1)
      break
    case 'title':
      order = titleOrder
      break
  }
  return order || newestUpdate || newestPublication || titleOrder || a.url.localeCompare(b.url)
}

export function paginationItems(page: number, total: number): (number | 'start-gap' | 'end-gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, 'end-gap', total]
  if (page >= total - 3) return [1, 'start-gap', total - 4, total - 3, total - 2, total - 1, total]
  return [1, 'start-gap', page - 1, page, page + 1, 'end-gap', total]
}
