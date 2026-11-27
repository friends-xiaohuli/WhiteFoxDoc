import MarkdownIt from 'markdown-it'
import type { ForumRelease, ForumReleaseFile, ForumReleaseView, ForumThreadDetails } from './types'

// Release notes are data, not Vue templates or trusted HTML. Use a standalone
// renderer with no VitePress snippets, HTML, or executable syntax extensions.
const markdown = new MarkdownIt({ html: false, breaks: true, linkify: true })
markdown.linkify.set({ fuzzyLink: false })
const validateDefault = markdown.validateLink.bind(markdown)
markdown.validateLink = url => validateDefault(url) && !/^data:/i.test(url)

function renderNotes(notes: string, base?: string) {
  const env = {}
  const tokens = markdown.parse(notes, env)
  for (const token of tokens) {
    if (token.type === 'heading_open' || token.type === 'heading_close') {
      token.tag = 'h' + Math.min(6, Number(token.tag.slice(1)) + 2)
    }
  }
  if (base) {
    for (const token of tokens) {
      for (const child of token.children ?? []) {
        const attr = child.type === 'link_open' ? 'href' : child.type === 'image' ? 'src' : undefined
        const value = attr && child.attrGet(attr)
        if (!attr || !value || value.startsWith('#')) continue
        try {
          const absolute = new URL(value, base).href
          if (markdown.validateLink(absolute)) child.attrSet(attr, absolute)
        } catch {
          // The parser already validated the original value.
        }
      }
    }
  }
  return markdown.renderer.render(tokens, markdown.options, env)
}

function sumAttachmentDownloads(files: readonly ForumReleaseFile[]) {
  if (!files.length) return undefined
  let total = 0
  for (const { downloads } of files) {
    if (typeof downloads !== 'number' || !Number.isSafeInteger(downloads) || downloads < 0) return undefined
    total += downloads
  }
  return Number.isSafeInteger(total) ? total : undefined
}

export function prepareReleaseView(
  thread: ForumThreadDetails,
  releases: ForumRelease[],
  githubReleases: ForumRelease[] = [],
): ForumReleaseView {
  return {
    githubDownloads: sumAttachmentDownloads(githubReleases.flatMap(release => release.files ?? [])),
    releases: releases.map(({ notes, name, channel, ...release }) => ({
      ...release,
      name: name || release.version,
      channel: channel ?? 'Release',
      notesHtml: notes ? renderNotes(notes, release.href) : undefined,
      downloads: release.downloads ?? sumAttachmentDownloads(release.files ?? []),
    })),
    changelog: (thread.changelog ?? []).map(({ notes, ...change }) => ({ ...change, notesHtml: renderNotes(notes) })),
  }
}
