import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aboutLinkKind, disclosureTags, environmentRows, resolveDisclosures, resolveExternalDownload, validateThreadMetadata } from './metadata.ts'

const validate = fields => validateThreadMetadata(fields, '/posts/example')

test('external downloads are opt-in, independent of release files and retain quoted codes', () => {
  assert.equal(resolveExternalDownload(undefined, '/posts/example'), undefined)
  const sources = [
    { site: '示例云', href: 'https://cloud.example.org/file?id=1', code: '0031' },
    { site: '备用站', href: 'https://mirror.example.org/build' },
  ]
  const download = resolveExternalDownload({ sources }, '/posts/example')
  assert.equal(download.title, '站外下载')
  assert.deepEqual(download.sources.map(({ site, host, code }) => [site, host, code]), [
    ['示例云', 'cloud.example.org', '0031'], ['备用站', 'mirror.example.org', undefined],
  ])
  const externalDownload = { title: '送审版本', description: '请选择下载站。', sources }
  validate({ externalDownload })
  validate({ externalDownload, links: [{ label: '原版介绍', href: '/posts/original' }] })
  validate({ externalDownload, githubReleases: 'team/project' })
  assert.equal(resolveExternalDownload(externalDownload, '/posts/example').title, '送审版本')
})

test('external downloads require named HTTP(S) destinations and optional text codes', () => {
  const valid = { site: '示例云', href: 'https://example.org/share' }
  const sources = [valid]
  for (const externalDownload of [null, {}, { sources: [] }, { sources: 'bad' },
    { sources, title: ' ' }, { sources, description: 1 }]) {
    assert.throws(() => validate({ externalDownload }), /\/posts\/example: forum\.externalDownload/)
  }
  for (const source of [null, {}, { ...valid, site: '  ' }, { ...valid, code: 31 }, { ...valid, code: '' },
    ...['#file', '/posts/', '//example.org', 'javascript:alert(1)', 'https://', 'https://user@example.org'].map(href => ({ ...valid, href }))]) {
    assert.throws(() => validate({ externalDownload: { sources: [valid, source] } }), /forum\.externalDownload\.sources\[1\]/)
  }
})

test('both runtime sides are explicit and optional installation differs from ineffective', () => {
  const environments = { 客户端: '可选', 服务端: '需装' }
  validate({ environments })
  assert.deepEqual(environmentRows(environments), [{ side: '客户端', status: '可选' }, { side: '服务端', status: '需装' }])
  assert.deepEqual(environmentRows(), [])
  validate({ environments: { 客户端: '无效', 服务端: '需装' } })
  for (const value of [[], { 客户端: '需装' }, { ...environments, 服务端: '支持' }]) {
    assert.throws(() => validate({ environments: value }), /forum\.environments/)
  }
})

test('the nine optional disclosure categories use the public labels', () => {
  const allowed = ['AI 生成内容', '生成式 AI 功能', '广告推广内容', '付费功能', '遥测功能',
    '衍生内容', '光敏性癫痫警告', '与外部系统交互', '归档项目']
  assert.deepEqual(disclosureTags, allowed)
  validate({})
  validate({ disclosures: [] })
  assert.deepEqual(resolveDisclosures(), [])
  validate({ disclosures: allowed })
  const rows = resolveDisclosures(allowed)
  assert.equal(new Set(rows.map(row => row.icon)).size, rows.length)
  assert.deepEqual(rows.map(row => row.label), ['包含AI所生成的内容', '包含生成AI式功能',
    '包含广告推广内容', '包含付费功能', '包含遥测功能', '包含衍生内容', '光敏性癫痫警告', '与外部系统的交互', '归档项目'])
})

test('AI content subtypes combine into one line independently of other categories', () => {
  for (const [selection, suffix] of [[[], '内容'], [['文本'], '文本'], [['代码'], '代码'], [['资产'], '资产'],
    [['文本', '代码'], '代码和文本'], [['资产', '代码'], '代码和资产'], [['文本', '资产'], '资产和文本'],
    [['文本', '资产', '代码'], '代码、资产和文本']]) {
    const disclosures = [{ 'AI 生成内容': selection }]
    validate({ disclosures })
    assert.deepEqual(resolveDisclosures(disclosures), [{ icon: 'sparkles', label: `包含AI所生成的${suffix}` }])
  }
  assert.equal(resolveDisclosures(['AI 生成内容'])[0].label, '包含AI所生成的内容')
  assert.deepEqual(resolveDisclosures([{ 'AI 生成内容': ['代码', '文本'] }, '付费功能']),
    [{ icon: 'sparkles', label: '包含AI所生成的代码和文本' }, { icon: 'coin', label: '包含付费功能' }])
})

test('invalid inputs identify the post and field, and duplicate selections fail', () => {
  for (const malformed of [null, '付费功能', { 'AI 生成内容': ['代码'] }]) {
    assert.throws(() => validate({ disclosures: malformed }), /\/posts\/example: forum\.disclosures:/)
  }
  for (const bad of ['AI 生成代码', 'AI 生成资产', 'AI 生成文本', '代码', '任意说明', null, [],
    { '广告推广内容': [] }, { 'AI 生成内容': '代码' }, { 'AI 生成内容': ['图片'] }, { 'AI 生成内容': [], note: '说明' }]) {
    assert.throws(() => validate({ disclosures: ['遥测功能', bad] }), /\/posts\/example: forum\.disclosures\[1\]/)
  }
  for (const duplicates of [['归档项目', '归档项目'], ['AI 生成内容', { 'AI 生成内容': ['资产'] }],
    [{ 'AI 生成内容': ['资产'] }, { 'AI 生成内容': ['文本'] }], [{ 'AI 生成内容': ['代码', '代码'] }]]) {
    assert.throws(() => validate({ disclosures: duplicates }), /只能选择一次|子项不能重复/)
  }
})

test('About accepts external sites, video links, internal pages and anchors independently of public source', () => {
  validate({})
  validate({ links: [] })
  for (const [href, kind] of [['https://example.org/video?id=1', 'external'], ['/doc/Minecraft#介绍', 'internal'], ['#开一局', 'anchor']]) {
    assert.equal(aboutLinkKind(href), kind)
    validate({ links: [{ label: '示例', href }] })
  }
  for (const href of ['//example.org/path', 'https://', 'javascript:alert(1)', '/\\example.org', 'https://a@b.example']) {
    assert.throws(() => validate({ links: [{ label: '示例', href }] }), /forum\.links/)
  }
  assert.throws(() => validate({ links: [{ label: ' ', href: '/doc/start' }] }), /forum\.links/)
  validate({ githubSource: 'https://github.com/team/shared/tree/main/pack' })
  assert.throws(() => validate({ githubSource: 'https://github.com/team/shared/issues' }), /forum\.githubSource/)
  assert.throws(() => validate({ githubSource: 'https://example.org/team/shared' }), /forum\.githubSource/)
})
