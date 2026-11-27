export const savedPostsKey = 'whitefox.forum.saved.v2'
const legacyKeys = ['whitefox.forum.saved', 'whitefox.forum.following']
const movedPostPaths = new Map([
  ['/posts/adastra', '/posts/Miaocraft/adastra'],
  ['/posts/sctz-ywsj', '/posts/Miaocraft/sctz-ywsj'],
])

export type SavedPosts = ReadonlyMap<string, string | null>

export function formatPostPath(value: string, base = '/') {
  let path = value.split(/[?#]/, 1)[0]
  if (base !== '/' && path.startsWith(base)) path = '/' + path.slice(base.length)
  try {
    path = decodeURI(path)
  } catch {
    // Keep the literal path if it contains an invalid percent escape.
  }
  return path.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/'
}

function readArray(raw: string | null): unknown[] {
  if (raw === null) return []
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function isSitePath(value: unknown): value is string {
  return typeof value === 'string' && /^\/(?!\/)/.test(value)
}

function migrateSavedPostPath(path: string) {
  const pathInPosts = path.replace(/^\/doc\/promotions(?=\/|$)/, '/posts')
  const current = movedPostPaths.get(pathInPosts) ?? pathInPosts
  // Prefer the newest saved path when several historical URLs point to the same post.
  if (current === path) return { path: current, priority: 2 }
  return { path: current, priority: pathInPosts === path ? 1 : 0 }
}

export function readSavedPosts(storage: Pick<Storage, 'getItem'>) {
  const current = storage.getItem(savedPostsKey)
  const posts = new Map<string, string | null>()
  if (current === null) {
    for (const key of legacyKeys) {
      for (const path of readArray(storage.getItem(key))) {
        if (isSitePath(path)) posts.set(migrateSavedPostPath(formatPostPath(path)).path, null)
      }
    }
    return posts
  }

  const pathPriorities = new Map<string, number>()
  for (const entry of readArray(current)) {
    if (!Array.isArray(entry)) continue
    const [path, revision] = entry
    if (isSitePath(path) && (revision === null || typeof revision === 'string')) {
      const { path: currentPath, priority } = migrateSavedPostPath(path)
      const savedPriority = pathPriorities.get(currentPath)
      if (savedPriority !== undefined && priority < savedPriority) continue
      pathPriorities.set(currentPath, priority)
      posts.set(currentPath, revision)
    }
  }
  return posts
}

export function writeSavedPosts(storage: Pick<Storage, 'setItem'>, posts: SavedPosts) {
  storage.setItem(savedPostsKey, JSON.stringify([...posts]))
}
