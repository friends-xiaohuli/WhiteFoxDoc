import MarkdownIt from 'markdown-it'
import taskLists from 'markdown-it-task-lists'
import type { ForumRelease, ForumReleaseFile, ForumReleaseView, ForumThreadDetails } from './types'

// Release notes are data, not Vue templates or trusted HTML. Use a standalone
// renderer with no VitePress snippets, HTML, or executable syntax extensions.
const markdown = new MarkdownIt({ html: false, breaks: true, linkify: true })
  .use(taskLists)
markdown.linkify.set({ fuzzyLink: false })
// Recognize www. links without turning file names and tags into domains.
markdown.linkify.add('www.', {
  validate: (text, pos, self) => self.testSchemaAt(text, '//', pos),
  normalize: match => { match.url = 'http://' + match.raw },
})
const validateDefault = markdown.validateLink.bind(markdown)
markdown.validateLink = url => validateDefault(url) && !/^data:/i.test(url)

// Older releases omit the space in "1.修复". Only change paragraph lines;
// a leading version number, fenced/indented code or a table must stay literal.
const compactMarker = /^((?: {0,3}>[ \t]?)* {0,3})(\d{1,9})\.(?=[^\s.])/m

function hasItemNumber(line: string | undefined, indent: string, number: number) {
  const prefix = indent + number + '.'
  return line?.startsWith(prefix) && /[^\d.]/.test(line.charAt(prefix.length))
}

function parseNotes(notes: string) {
  const env = {}
  const tokens = markdown.parse(notes, env)
  if (!compactMarker.test(notes)) return { tokens, env }

  const lines = notes.split(/\r\n?|\n/)
  let changed = false
  for (const [index, token] of tokens.entries()) {
    if (token.type !== 'inline' || !token.map || tokens[index - 1]?.type !== 'paragraph_open') continue
    const [start, end] = token.map
    // Don't rewrite a newline swallowed by a multiline code span or link.
    const breaks = token.children?.filter(t => t.type === 'softbreak' || t.type === 'hardbreak').length
    if (breaks !== end - start - 1) continue
    for (let i = start; i < end; i++) {
      const match = compactMarker.exec(lines[i])
      if (!match) continue
      const [marker, indent, digits] = match
      const text = lines[i].slice(marker.length)
      if (/^\d/.test(text)) {
        // "6.1.20.5版本代号修复" is only an item between clear markers 5 and 7.
        const n = Number(digits)
        if (!hasItemNumber(lines[i - 1], indent, n - 1) || !hasItemNumber(lines[i + 1], indent, n + 1)) continue
      }
      lines[i] = marker + ' ' + text
      changed = true
    }
  }
  if (!changed) return { tokens, env }
  const normalizedEnv = {}
  return { tokens: markdown.parse(lines.join('\n'), normalizedEnv), env: normalizedEnv }
}

type NoteTokens = ReturnType<typeof parseNotes>['tokens']

function changelogBody(tokens: NoteTokens) {
  const heading = tokens.findIndex((token, i) => {
    if (token.type !== 'heading_open' || token.level !== 0) return false
    const label = tokens[i + 1].children?.map(child => child.content).join('').trim() ?? ''
    return /^(?:更新日志|change ?log|what['’]s changed)\s*[:：]?$/i.test(label)
  })
  if (heading === -1) return tokens

  // A later heading can be deeper (e.g. "# 更新日志" followed by "### 后续更新计划").
  // Keep complete lists, including nested formatting, but not trailing release metadata.
  const lists: NoteTokens = []
  let listStart = -1
  let paragraph = -1
  for (let i = heading + 3; i < tokens.length; i++) {
    const { type, level } = tokens[i]
    if (level !== 0) continue
    if (type === 'heading_open' || type === 'hr') break
    if (type === 'paragraph_open' && paragraph === -1) paragraph = i
    if (type === 'ordered_list_open' || type === 'bullet_list_open') listStart = i
    if (type === 'ordered_list_close' || type === 'bullet_list_close') {
      lists.push(...tokens.slice(listStart, i + 1))
    }
  }
  // Some releases have only a short prose fix or announcement.
  if (!lists.length && paragraph !== -1) return tokens.slice(paragraph, paragraph + 3)
  return lists
}

function renderNotes(notes: string, base?: string, custom = false) {
  const { tokens, env } = parseNotes(notes)
  // Fit the source heading hierarchy below the release title. A source
  // starting at ### already fits and should not become an h5.
  const offset = 3 - tokens.reduce((level, token) =>
    token.type === 'heading_open' ? Math.min(level, Number(token.tag.slice(1))) : level, 3)
  const addHeading = custom && tokens.length > 0 && !tokens.some((token, index) =>
    token.type === 'heading_open' && token.level === 0 && tokens[index + 1]?.content.trim() === '更新日志')
  for (const token of tokens) {
    if (token.type === 'heading_open' || token.type === 'heading_close') {
      token.tag = 'h' + Math.min(6, Number(token.tag.slice(1)) + offset)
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
  const body = markdown.renderer.render(tokens, markdown.options, env)
  const changes = changelogBody(tokens)
  return {
    notesHtml: (addHeading ? markdown.render('### 更新日志') : '') + body,
    changelogHtml: changes === tokens ? body : markdown.renderer.render(changes, markdown.options, env),
  }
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
  // A local tag may supply only compatibility metadata, keeping GitHub's notes.
  const syncedNotes = new Set(githubReleases.map(release => release.version))
  for (const release of thread.releases ?? []) {
    if (release.notes !== undefined) syncedNotes.delete(release.version)
  }
  return {
    githubDownloads: sumAttachmentDownloads(githubReleases.flatMap(release => release.files ?? [])),
    releases: releases.map(({ notes, name, channel, ...release }) => ({
      ...release,
      name: name || release.version,
      channel: channel ?? 'Release',
      ...(notes?.trim() ? renderNotes(notes, release.href, !syncedNotes.has(release.version)) : {}),
      downloads: release.downloads ?? sumAttachmentDownloads(release.files ?? []),
    })),
    changelog: (thread.changelog ?? []).map(({ notes, ...change }) => ({ ...change, notesHtml: renderNotes(notes).changelogHtml })),
  }
}
