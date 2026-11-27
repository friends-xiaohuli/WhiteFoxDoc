import snapshot from './github-release-data.json'
import type { ForumRelease, ForumThreadDetails } from './types'

const releasesByRepo: Record<string, ForumRelease[]> = snapshot as Record<string, ForumRelease[]>

export function getGitHubReleases(thread: ForumThreadDetails): ForumRelease[] {
  const key = thread.githubReleases?.trim().toLowerCase()
  if (!key || !Object.hasOwn(releasesByRepo, key)) return []
  const releases = releasesByRepo[key]
  if (thread.githubReleaseAssetPrefix === undefined) return releases
  return selectGitHubReleaseAssets(releases, thread.githubReleaseAssetPrefix)
}

export function selectGitHubReleaseAssets(releases: ForumRelease[], prefix: string) {
  const match = prefix.trim()
  if (!match) return []
  return releases.flatMap(release => {
    const files = release.files?.filter(file => file.name.startsWith(match)) ?? []
    if (!files.length) return []
    if (files.length === release.files?.length) return [{ ...release, files }]
    // Shared release notes may describe other packs. Per-tag frontmatter supplies the scoped notes.
    return [{ ...release, files, name: release.version, notes: undefined, downloads: undefined }]
  })
}

export function mergeForumReleases(thread: ForumThreadDetails, fromGitHub: ForumRelease[]) {
  const versions = new Map(fromGitHub.map(release => [release.version, release]))
  for (const local of thread.releases ?? []) {
    versions.set(local.version, { ...versions.get(local.version), ...local })
  }
  return [...versions.values()].sort((a, b) => (b.published ?? '').localeCompare(a.published ?? ''))
}
