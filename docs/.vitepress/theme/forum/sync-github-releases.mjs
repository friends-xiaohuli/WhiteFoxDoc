import { glob, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import matter from 'gray-matter'

const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9_.-]+$/
const snapshot = new URL('./github-release-data.json', import.meta.url)
const postsDir = fileURLToPath(new URL('../../../posts/', import.meta.url))

function channelFor(release) {
  if (!release.prerelease) return 'Release'
  return /(?:^|[^a-z])alpha(?:$|[^a-z])/i.test([release.tag_name, release.name].join(' ')) ? 'Alpha' : 'Beta'
}

function isGitHubReleaseUrl(href, repo, kind) {
  try {
    const url = new URL(href)
    const prefix = '/' + repo.toLowerCase() + '/releases/' + kind + '/'
    return url.origin === 'https://github.com' && !url.username && !url.password && url.pathname.toLowerCase().startsWith(prefix)
  } catch {
    return false
  }
}

const nonnegative = value => Number.isSafeInteger(value) && value >= 0 ? value : undefined

export function normalizeGitHubReleases(repo, rows) {
  const tags = new Set()
  return rows.filter(row => row && row.draft === false && typeof row.prerelease === 'boolean' && typeof row.published_at === 'string')
    .sort((a, b) => b.published_at.localeCompare(a.published_at))
    .flatMap(row => {
      const version = row.tag_name
      if (typeof version !== 'string' || !version.trim() || tags.has(version) ||
          !/^\d{4}-\d{2}-\d{2}T/.test(row.published_at) || !isGitHubReleaseUrl(row.html_url, repo, 'tag')) return []
      tags.add(version)
      const name = row.author?.login
      const files = (Array.isArray(row.assets) ? row.assets : [])
        .filter(file => file?.state === 'uploaded' && typeof file.name === 'string' && isGitHubReleaseUrl(file.browser_download_url, repo, 'download'))
        .map(file => ({ name: file.name, href: file.browser_download_url, size: nonnegative(file.size), downloads: nonnegative(file.download_count) }))
      return [{
        version,
        name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : version,
        published: row.published_at.slice(0, 10),
        channel: channelFor(row),
        href: row.html_url,
        author: typeof name === 'string' && name ? { name, href: /^[a-zA-Z0-9-]+$/.test(name) ? 'https://github.com/' + name : undefined } : undefined,
        notes: typeof row.body === 'string' ? row.body.replace(/\r\n?/g, '\n').trimEnd() : '',
        files,
      }]
    })
}

export async function fetchGitHubReleases(repo, { request = fetch } = {}) {
  if (!repoPattern.test(repo) || repo.endsWith('/.') || repo.endsWith('/..')) throw new Error('Invalid GitHub repository: ' + repo)
  const rows = []
  for (let page = 1; page <= 100; page++) {
    const url = 'https://api.github.com/repos/' + repo + '/releases?per_page=100&page=' + page
    const headers = {
      'User-Agent': 'WhiteFoxDoc release sync',
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    }
    const response = await request(url, { headers, redirect: 'error', signal: AbortSignal.timeout(15000) })
    if (!response.ok) throw new Error(repo + ' release page ' + page + ': HTTP ' + response.status)
    const batch = await response.json()
    if (!Array.isArray(batch)) throw new Error(repo + ': invalid GitHub releases response')
    rows.push(...batch)
    if (batch.length < 100) return normalizeGitHubReleases(repo, rows)
  }
  throw new Error(repo + ': release pagination exceeded its limit')
}

async function main() {
  const repositories = new Set()
  for await (const file of glob('**/*.md', { cwd: postsDir })) {
    const source = await readFile(join(postsDir, file), 'utf8')
    if (!/^(?:\uFEFF)?---[ \t]*\r?\n/.test(source)) continue
    const { data } = matter(source)
    const value = data.forum?.githubReleases
    if (data.layout !== 'ForumLayout' || value === undefined) continue
    if (typeof value !== 'string' || !repoPattern.test(value.trim())) throw new Error('Invalid forum.githubReleases in ' + file)
    repositories.add(value.trim().toLowerCase())
  }
  const result = {}
  for (const repo of [...repositories].sort()) {
    result[repo] = await fetchGitHubReleases(repo)
    console.log(repo + ': ' + result[repo].length + ' public releases')
  }
  // Replace the snapshot only after all repositories were read successfully.
  const staged = new URL('./github-release-data.json.tmp', import.meta.url)
  await writeFile(staged, JSON.stringify(result, null, 2) + '\n')
  await rename(staged, snapshot)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error('GitHub release sync failed; the existing snapshot was retained.', error)
    process.exitCode = 1
  })
}
