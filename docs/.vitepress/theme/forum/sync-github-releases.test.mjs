import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fetchGitHubReleases, normalizeGitHubReleases } from './sync-github-releases.mjs'

const repo = 'example/project'
const upstream = 'https://github.com/' + repo + '/releases/'
const release = (version, extra = {}) => ({
  tag_name: version,
  name: version,
  published_at: '2025-01-01T12:00:00Z',
  html_url: upstream + 'tag/' + version,
  draft: false,
  prerelease: false,
  ...extra,
})

const asset = (name, extra = {}) => ({
  name,
  browser_download_url: upstream + 'download/1.0.0/' + name,
  state: 'uploaded',
  size: 128,
  download_count: 0,
  ...extra,
})

test('public releases keep the English channel labels and Markdown line breaks', () => {
  const rows = [
    release('0.1-alpha.2', { prerelease: true }),
    release('0.8', { name: 'Beta candidate', prerelease: true }),
    release('0.9', { prerelease: true }),
    release('1.0.0', { published_at: '2025-01-02T00:00:00Z', body: '    code\r\n\r\n- **item**\r\n' }),
    release('1.1.0', { draft: true }),
    release('1.2.0', { published_at: null }),
  ]
  const items = normalizeGitHubReleases(repo, rows)
  assert.deepEqual(items.map(item => item.channel), ['Release', 'Alpha', 'Beta', 'Beta'])
  assert.equal(items[0].notes, '    code\n\n- **item**')
  assert.deepEqual(items.map(item => item.published), ['2025-01-02', '2025-01-01', '2025-01-01', '2025-01-01'])
})

test('only uses uploaded release attachments and preserves zero download counts', () => {
  const items = normalizeGitHubReleases(repo, [release('1.0.0', {
    assets: [
      asset('package.zip'),
      asset('pending.zip', { state: 'new' }),
      asset('other.zip', { browser_download_url: 'https://example.net/other.zip' }),
      asset('broken.zip', { download_count: -1 }),
    ],
    zipball_url: 'https://api.github.com/repos/' + repo + '/zipball/1.0.0',
  })])
  assert.deepEqual(items[0].files.map(file => [file.name, file.downloads]), [['package.zip', 0], ['broken.zip', undefined]])
  assert.ok(!JSON.stringify(items).includes('zipball'))
})

test('reads every page anonymously and suppresses duplicate tags', async () => {
  const visited = []
  const duplicates = Array.from({ length: 99 }, () => release('1.0.0'))
  const result = await fetchGitHubReleases(repo, { request: async (href, { headers, redirect }) => {
    const url = new URL(href)
    assert.equal(url.origin, 'https://api.github.com')
    assert.equal(url.searchParams.get('per_page'), '100')
    assert.equal(headers.Authorization, undefined)
    assert.equal(redirect, 'error')
    const current = url.searchParams.get('page')
    visited.push(current)
    if (current === '1') return Response.json([...duplicates, release('1.1.0')])
    return Response.json([release('2.0.0')])
  } })
  assert.deepEqual(visited, ['1', '2'])
  assert.deepEqual(result.map(item => item.version), ['1.0.0', '1.1.0', '2.0.0'])
})

test('request errors and malformed snapshots fail the fetch', async () => {
  await assert.rejects(fetchGitHubReleases(repo, { request: async () => new Response(null, { status: 403 }) }), /HTTP 403/)
  await assert.rejects(fetchGitHubReleases(repo, { request: async () => Response.json({ message: 'Invalid' }) }), /invalid GitHub releases response/)
})
