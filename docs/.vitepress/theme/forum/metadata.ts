import type { ForumThreadDetails } from './types'

export const runtimeEnvironments = ['客户端', '服务端'] as const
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
    environments: runtimeEnvironments.filter(environment =>
      thread.environments?.some(value => value.trim() === environment),
    ),
  }
}
