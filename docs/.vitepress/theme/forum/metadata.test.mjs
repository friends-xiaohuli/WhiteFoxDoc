import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aboutLinkKind, disclosureTags, environmentRows, resolveDisclosures, validateThreadMetadata } from './metadata.ts'

const validate = fields => validateThreadMetadata(fields, '/posts/example')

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

test('disclosures are optional, ordered tags without duplicate AI labels or arbitrary descriptions', () => {
  assert.deepEqual(resolveDisclosures(), [])
  validate({ disclosures: [...disclosureTags] })
  assert.deepEqual(resolveDisclosures(['AI 生成文本', 'AI 生成内容', 'AI 生成代码', 'AI 生成文本', '付费功能']),
    ['AI 生成代码', 'AI 生成文本', '付费功能'])
  assert.throws(() => validate({ disclosures: ['任意说明'] }), /forum\.disclosures/)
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
