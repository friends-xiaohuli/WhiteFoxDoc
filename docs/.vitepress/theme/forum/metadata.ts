import type { ForumDisclosure, ForumEnvironments, ForumThreadDetails } from './types'

export const runtimeEnvironments = ['客户端', '服务端'] as const
export const installStatuses = ['需装', '可选', '无效'] as const
const aiContentTypes = ['AI 生成代码', 'AI 生成资产', 'AI 生成文本'] as const
export const disclosureTags = [
  'AI 生成内容', ...aiContentTypes, '生成式 AI 功能', '广告推广内容', '付费功能', '遥测功能',
  '衍生内容', '光敏性癫痫警告', '与外部系统交互', '归档项目',
] as const

export function environmentRows(environments?: ForumEnvironments) {
  return environments ? runtimeEnvironments.map(side => ({ side, status: environments[side] })) : []
}

export function resolveDisclosures(values: readonly ForumDisclosure[] = []) {
  const selected = new Set(values)
  if (aiContentTypes.some(tag => selected.has(tag))) selected.delete('AI 生成内容')
  return disclosureTags.filter(tag => selected.has(tag))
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

export function validateThreadMetadata(thread: ForumThreadDetails, path: string) {
  const invalid = (field: string, reason: string) => { throw new Error(`${path}: forum.${field}: ${reason}`) }
  const { environments, disclosures, githubSource, links } = thread
  if (environments !== undefined && (!environments || typeof environments !== 'object' ||
      Object.keys(environments).length !== runtimeEnvironments.length ||
      !runtimeEnvironments.every(side => installStatuses.includes(environments[side])))) {
    invalid('environments', '客户端和服务端必须分别填写：需装、可选或无效。')
  }
  if (disclosures !== undefined && (!Array.isArray(disclosures) || !disclosures.every(tag => disclosureTags.includes(tag)))) {
    invalid('disclosures', '使用已登记的披露标签，不填写说明文字。')
  }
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
