import type { ForumDisclosure, ForumEnvironments, ForumExternalDownload, ForumThreadDetails } from './types'

export const runtimeEnvironments = ['客户端', '服务端'] as const
export const installStatuses = ['需装', '可选', '无效'] as const
export const aiContentTypes = ['代码', '资产', '文本'] as const
const otherDisclosures = [
  { tag: '生成式 AI 功能', icon: 'cpu', label: '包含生成AI式功能' },
  { tag: '广告推广内容', icon: 'megaphone', label: '包含广告推广内容' },
  { tag: '付费功能', icon: 'coin', label: '包含付费功能' },
  { tag: '遥测功能', icon: 'radio', label: '包含遥测功能' },
  { tag: '衍生内容', icon: 'branch', label: '包含衍生内容' },
  { tag: '光敏性癫痫警告', icon: 'eye', label: '光敏性癫痫警告' },
  { tag: '与外部系统交互', icon: 'monitor', label: '与外部系统的交互' },
  { tag: '归档项目', icon: 'archive', label: '归档项目' },
] as const
export type DisclosureIcon = 'sparkles' | typeof otherDisclosures[number]['icon']
export const disclosureTags = [
  'AI 生成内容', ...otherDisclosures.map(row => row.tag),
] as const
const chineseList = new Intl.ListFormat('zh-CN', { type: 'conjunction', style: 'long' })

function validateDisclosures(values: unknown, path: string) {
  if (values === undefined) return
  const field = `${path}: forum.disclosures`
  if (!Array.isArray(values)) throw new Error(`${field}: 应填写列表；没有适用的披露时可省略或填 []。`)
  const selected = new Set<string>()
  for (const [index, value] of values.entries()) {
    const at = `${field}[${index}]`
    const group = value !== null && typeof value === 'object' && !Array.isArray(value) &&
      Object.keys(value).length === 1 && Object.hasOwn(value, 'AI 生成内容')
    const tag = group ? 'AI 生成内容' : value
    if (!disclosureTags.some(allowed => allowed === tag)) {
      throw new Error(`${at}: 未知披露类型。可选：${disclosureTags.join('、')}。代码、资产和文本仅能作为「AI 生成内容」的子项。`)
    }
    if (selected.has(tag)) throw new Error(`${at}: 「${tag}」只能选择一次。`)
    selected.add(tag)
    if (group) {
      const types = value['AI 生成内容']
      if (!Array.isArray(types) || !types.every(type => aiContentTypes.some(allowed => allowed === type))) {
        throw new Error(`${at}: 「AI 生成内容」的子项只能从${aiContentTypes.join('、')}中多选，翻译属于文本。`)
      }
      if (new Set(types).size !== types.length) throw new Error(`${at}: 「AI 生成内容」的子项不能重复。`)
    }
  }
}

export function environmentRows(environments?: ForumEnvironments) {
  return environments ? runtimeEnvironments.map(side => ({ side, status: environments[side] })) : []
}

export function resolveDisclosures(values: readonly ForumDisclosure[] = []): { icon: DisclosureIcon; label: string }[] {
  const flags = new Set(values.filter(value => typeof value === 'string'))
  const group = values.find(value => typeof value !== 'string')
  const rows = otherDisclosures.filter(({ tag }) => flags.has(tag)).map(({ icon, label }) => ({ icon, label }))
  if (!group && !flags.has('AI 生成内容')) return rows
  const types = aiContentTypes.filter(type => group?.['AI 生成内容'].includes(type))
  return [{ icon: 'sparkles', label: `包含AI所生成的${types.length ? chineseList.format(types) : '内容'}` }, ...rows]
}

export function aboutLinkKind(href: unknown) {
  if (typeof href !== 'string' || /[\s\\\u0000-\u001f]/.test(href)) return undefined
  if (href.startsWith('#')) return href.length > 1 ? 'anchor' : undefined
  if (href.startsWith('/')) return href.startsWith('//') ? undefined : 'internal'
  if (!/^https?:\/\//i.test(href)) return undefined
  try {
    const url = new URL(href)
    return url.hostname && !url.username && !url.password ? 'external' : undefined
  } catch {
    return undefined
  }
}

function isGitHubSource(href: string) {
  if (aboutLinkKind(href) !== 'external') return false
  const url = new URL(href)
  return url.origin === 'https://github.com' && /^\/[\w.-]+\/[\w.-]+(?:\/(?:tree|blob)\/.+)?\/?$/.test(url.pathname)
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export function resolveExternalDownload(download: ForumExternalDownload | undefined, path: string) {
  if (download === undefined) return undefined
  const field = `${path}: forum.externalDownload`
  if (!download || !Array.isArray(download.sources) || !download.sources.length) {
    throw new Error(`${field}.sources: 至少填写一个站外下载地址。`)
  }
  for (const key of ['title', 'description'] as const) {
    if (download[key] !== undefined && !hasText(download[key])) throw new Error(`${field}.${key}: 请填写非空文本。`)
  }
  const sources = download.sources.map((source, index) => {
    const at = `${field}.sources[${index}]`
    if (!hasText(source?.site)) throw new Error(`${at}.site: 请填写下载站名称。`)
    if (aboutLinkKind(source.href) !== 'external') throw new Error(`${at}.href: 请填写完整的 HTTP(S) 站外地址。`)
    if (source.code !== undefined && !hasText(source.code)) {
      throw new Error(`${at}.code: 提取码请用引号包裹，没有提取码时省略此项。`)
    }
    return { ...source, host: new URL(source.href).host }
  })
  return { title: download.title ?? '站外下载', description: download.description, sources }
}

export function validateThreadMetadata(thread: ForumThreadDetails, path: string) {
  const invalid = (field: string, reason: string) => { throw new Error(`${path}: forum.${field}: ${reason}`) }
  const { environments, disclosures, githubSource, links } = thread
  if (environments !== undefined && (!environments || typeof environments !== 'object' ||
      Object.keys(environments).length !== runtimeEnvironments.length ||
      !runtimeEnvironments.every(side => installStatuses.includes(environments[side])))) {
    invalid('environments', '客户端和服务端必须分别填写：需装、可选或无效。')
  }
  validateDisclosures(disclosures, path)
  resolveExternalDownload(thread.externalDownload, path)
  if (githubSource !== undefined && !isGitHubSource(githubSource)) {
    invalid('githubSource', '填写公开 GitHub 源码仓库或其 tree/blob 地址。')
  }
  if (links !== undefined && (!Array.isArray(links) || links.some(link => !link ||
      typeof link.label !== 'string' || !link.label.trim() || !aboutLinkKind(link.href)))) {
    invalid('links', '关于链接需要名称和 HTTP(S) 地址、站内路径或正文锚点。')
  }
}

export const miaocraftTags = [
  '存储', '地形', '管理', '机制', '交通', '经济', '科技', '依赖库', '冒险', '魔法',
  '社交', '生物', '实用', '食物', '小游戏', '阴间', '优化', '装备', '装饰',
] as const

export function normalizeLabel(value: string) {
  return value.normalize('NFKC').trim().toLowerCase()
}

export function isMiaocraftCollection(value = '') {
  return normalizeLabel(value) === 'miaocraft'
}

export function resolveForumTags(thread: Pick<ForumThreadDetails, 'collection' | 'tags'>) {
  const tags = thread.tags ?? []
  if (!isMiaocraftCollection(thread.collection)) return tags
  const registered = new Set(tags.map(normalizeLabel))
  return miaocraftTags.filter(tag => registered.has(tag))
}

export function resolveForumCompatibility(thread: ForumThreadDetails) {
  const releases = thread.releases ?? []
  return {
    gameVersions: [...new Set([...(thread.gameVersions ?? []), ...releases.flatMap(item => item.gameVersions ?? [])])],
    loaders: [...new Set([...(thread.loaders ?? []), ...releases.flatMap(item => item.loaders ?? [])])],
  }
}
