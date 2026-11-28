import { createContentLoader } from 'vitepress'
import { resolveForumCompatibility, validateThreadMetadata } from './metadata'
import { getForumRevision } from './revision'
import { getGitHubReleases } from './release-source'
import type { ForumThread, ForumThreadDetails } from './types'

const datePattern = /^\d{4}-\d{2}-\d{2}$/

function checkDate(value: string | undefined, field: string, url: string) {
  if (typeof value !== 'string' || !datePattern.test(value)) {
    throw new Error(`Invalid forum.${field} for ${url}. Use a quoted YYYY-MM-DD value.`)
  }
}

declare const data: ForumThread[]
export { data }

export default createContentLoader('posts/**/*.md', {
  includeSrc: true,
  transform(pages): ForumThread[] {
    const threads = pages.flatMap(({ frontmatter, url, src }) => {
      if (frontmatter.layout !== 'ForumLayout' || !frontmatter.forum) return []
      if (src === undefined) throw new Error('Missing Markdown source for ' + url)
      const details = frontmatter.forum as ForumThreadDetails
      validateThreadMetadata(details, url)
      if (typeof frontmatter.title !== 'string' || !frontmatter.title.trim() ||
          typeof details.category !== 'string' || !details.category.trim()) {
        throw new Error(`Missing forum title or category for ${url}.`)
      }
      if (details.collection !== undefined && (typeof details.collection !== 'string' || !details.collection.trim())) {
        throw new Error(`Invalid forum.collection for ${url}. Use a non-empty string.`)
      }
      if (details.githubReleaseAssetPrefix !== undefined &&
          (!details.githubReleases || typeof details.githubReleaseAssetPrefix !== 'string' || !details.githubReleaseAssetPrefix.trim())) {
        throw new Error('Invalid forum.githubReleaseAssetPrefix for ' + url + '. Use a non-empty prefix with githubReleases.')
      }
      checkDate(details.published, 'published', url)
      if (details.updated !== undefined) checkDate(details.updated, 'updated', url)
      for (const item of [...(details.changelog ?? []), ...(details.releases ?? []), ...(details.gallery ?? [])]) {
        if (item.published !== undefined) checkDate(item.published, 'changelog/releases/gallery.published', url)
      }
      for (const item of [...(details.changelog ?? []), ...(details.releases ?? [])]) {
        if (item.channel !== undefined && !['Release', 'Beta', 'Alpha'].includes(item.channel)) {
          throw new Error('Invalid forum channel for ' + url + '. Use Release, Beta, or Alpha.')
        }
      }

      return [{
        title: frontmatter.title,
        url,
        revision: getForumRevision(src, getGitHubReleases(details)),
        category: details.category,
        collection: details.collection?.trim(),
        published: details.published,
        updated: details.updated,
        thumbnail: details.thumbnail,
        summary: details.summary,
        pinned: details.pinned,
        tags: details.tags,
        game: details.game,
        environments: details.environments,
        ...resolveForumCompatibility(details),
        authors: details.authors,
        stats: details.stats,
      }]
    })

    return threads.sort((a, b) => {
      const pinnedOrder = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
      return pinnedOrder || b.published.localeCompare(a.published) || a.title.localeCompare(b.title, 'zh-CN')
    })
  },
})
