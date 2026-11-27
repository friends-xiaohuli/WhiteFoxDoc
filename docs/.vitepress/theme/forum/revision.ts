import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { PageData, TransformPageContext } from 'vitepress'
import { getGitHubReleases, mergeForumReleases } from './release-source'
import { prepareReleaseView } from './release-markdown'
import type { ForumRelease, ForumThreadDetails } from './types'

export function getForumRevision(source: string, upstream: ForumRelease[] = []) {
  const normalized = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trimEnd()
  const hash = createHash('sha256').update(normalized)
  if (upstream.length) {
    // New or edited releases count as updates; download counter changes do not.
    const content = upstream.map(({ downloads, files, ...release }) => ({
      ...release,
      files: files?.map(({ downloads, ...file }) => file),
    }))
    hash.update('\0github-release-content\0').update(JSON.stringify(content))
  }
  return hash.digest('hex')
}

export async function addForumRevision(page: PageData, { siteConfig }: TransformPageContext) {
  if (page.frontmatter.layout !== 'ForumLayout' || !page.frontmatter.forum || !page.filePath) return
  const source = await readFile(resolve(siteConfig.srcDir, page.filePath), 'utf8')
  const thread = page.frontmatter.forum as ForumThreadDetails
  const upstream = getGitHubReleases(thread)
  return {
    frontmatter: {
      ...page.frontmatter,
      forumRevision: getForumRevision(source, upstream),
      forumReleaseView: prepareReleaseView(thread, mergeForumReleases(thread, upstream), upstream),
    },
  }
}
