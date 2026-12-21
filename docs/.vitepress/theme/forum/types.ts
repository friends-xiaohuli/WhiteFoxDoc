import type { aiContentTypes, disclosureTags, installStatuses, runtimeEnvironments } from './metadata'

export type ForumEnvironment = typeof runtimeEnvironments[number]
export type ForumInstallStatus = typeof installStatuses[number]
export type ForumEnvironments = Record<ForumEnvironment, ForumInstallStatus>
export type ForumDisclosure = typeof disclosureTags[number] | { 'AI 生成内容': (typeof aiContentTypes[number])[] }

export interface ForumLink {
  label: string
  href: string
}

export interface ForumExternalDownload {
  title?: string
  description?: string
  sources: { site: string; href: string; code?: string }[]
}

export interface ForumAuthor {
  name: string
  role?: string
  href?: string
  avatar?: string
}

export interface ForumImage {
  src: string
  alt: string
  title?: string
  caption?: string
  published?: string
}

export type ForumReleaseChannel = 'Release' | 'Beta' | 'Alpha'

export interface ForumChange {
  title: string
  version?: string
  published?: string
  channel?: ForumReleaseChannel
  notes: string
}

export interface ForumReleaseFile {
  name: string
  href: string
  size?: number
  downloads?: number
}

export interface ForumRelease {
  name?: string
  version: string
  published?: string
  gameVersions?: string[]
  loaders?: string[]
  notes?: string
  download?: ForumLink
  files?: ForumReleaseFile[]
  downloads?: number
  channel?: ForumReleaseChannel
  href?: string
  author?: ForumAuthor
}

export interface ForumReleaseView {
  githubDownloads?: number
  releases: (Omit<ForumRelease, 'notes' | 'name' | 'channel'> & {
    name: string
    channel: ForumReleaseChannel
    notesHtml?: string
    changelogHtml?: string
  })[]
  changelog: (Omit<ForumChange, 'notes'> & { notesHtml: string })[]
}

export interface ForumStats {
  downloads?: number
  followers?: number
}

export interface ForumThreadDetails {
  category: string
  collection?: string
  published: string
  updated?: string
  thumbnail?: string
  summary?: string
  pinned?: boolean
  tags?: string[]
  game?: string
  gameVersions?: string[]
  loaders?: string[]
  environments?: ForumEnvironments
  authors?: ForumAuthor[]
  license?: { name: string; href?: string }
  disclosures?: ForumDisclosure[]
  githubSource?: string
  externalDownload?: ForumExternalDownload
  links?: ForumLink[]
  gallery?: ForumImage[]
  changelog?: ForumChange[]
  releases?: ForumRelease[]
  githubReleases?: string
  githubReleaseAssetPrefix?: string
  stats?: ForumStats
}

export interface ForumThread extends Pick<ForumThreadDetails,
  'category' | 'collection' | 'published' | 'updated' | 'thumbnail' | 'summary' | 'pinned' | 'tags' |
  'game' | 'gameVersions' | 'loaders' | 'environments' | 'authors' | 'stats'> {
  title: string
  url: string
  revision: string
}
