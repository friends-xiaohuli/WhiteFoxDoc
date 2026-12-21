import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prepareReleaseView } from './release-markdown.ts'

const version = 'v1.2'
const href = 'https://github.com/example/project/releases/tag/v1.2'
function githubRelease(notes) {
  const releases = [{ version, href, notes }]
  return prepareReleaseView({}, releases, releases).releases[0]
}

function github(notes) {
  return githubRelease(notes).notesHtml
}

test('numbering with and without a space produces the same ordered list and inline formatting', () => {
  const expected = github('# 更新日志\n\n1. **修复**\n2. 新增\n3. fix')
  assert.match(expected, /<h3>更新日志<\/h3>\n<ol>\n<li><strong>修复<\/strong><\/li>/)
  assert.equal(github('# 更新日志\r\n\r\n1.**修复**\r\n2.新增\r\n3.fix'), expected)
  assert.equal(github('# 更新日志\n\n1.**修复**\n2. 新增\n3.fix'), expected)
  assert.match(github('1.单独一项'), /<ol>\n<li>单独一项<\/li>/)
  assert.match(github('> 1.甲\n> 2.乙'), /<blockquote>\n<ol>\n<li>甲<\/li>\n<li>乙<\/li>/)
  assert.match(github('9.九\n10.十'), /<ol start="9">\n<li>九<\/li>\n<li>十<\/li>/)
})

test('numeric text between consecutive list markers stays in its own item', () => {
  const expected = github('5. icon更新\n6. 1.20.5版本代号修复\n7. 增加了新规则')
  assert.match(expected, /<li>1\.20\.5版本代号修复<\/li>/)
  assert.equal(github('5.icon更新\n6.1.20.5版本代号修复\n7.增加了新规则'), expected)
  assert.equal(github('5. icon更新\n6.1.20.5版本代号修复\n7. 增加了新规则'), expected)
  assert.equal(github('1.21.4\n2.5%\n3.0.1'), '<p>1.21.4<br>\n2.5%<br>\n3.0.1</p>\n')
  assert.doesNotMatch(github('1.21.4\n2.更新\n3.修复'), /<li>21\.4/)
})

test('compact markers do not corrupt versions, decimals, code, or table cells', () => {
  const html = github([
    '1.21.4\n2.5% 中文\n行内 3.测试',
    '    1.缩进代码',
    '~~~text\n1.围栏代码\n~~~',
    '`行内\n1.代码`',
    '名称 | 数量\n--- | ---\n1.数据 | 2',
    '1.真正的列表',
  ].join('\n\n'))
  for (const literal of ['1.21.4', '2.5%', '行内 3.测试', '1.缩进代码', '1.围栏代码', '<code>行内 1.代码</code>', '<td>1.数据</td>']) {
    assert.ok(html.includes(literal), literal)
  }
  assert.equal(html.match(/<ol>/g)?.length, 1)
  assert.match(html, /<li>真正的列表<\/li>/)
})

test('GitHub formatting retains tasks, tables, links, quotes and inline marks with HTML disabled', () => {
  const html = github([
    '- [x] ~~完成~~\n- [ ] **待办**',
    '> 引用 `a.b`',
    '| 名称 | 数量 |\n| --- | --- |\n| A | 2 |',
    'www.example.com https://example.net/ README.md',
    '[发布](../v2) ![图](./icon.png) [锚点](#note)',
    '<script>bad()</script> [坏链接](javascript:alert(1)) ![坏图](data:image/png;base64,AAA)',
  ].join('\n\n'))
  assert.equal(html.match(/type="checkbox"/g)?.length, 2)
  assert.equal(html.match(/disabled=""/g)?.length, 2)
  assert.equal(html.match(/checked=""/g)?.length, 1)
  for (const fragment of ['<s>完成</s>', '<strong>待办</strong>', '<blockquote>', '<code>a.b</code>', '<table>',
    'href="http://www.example.com/"', 'href="https://example.net/"', 'href="https://github.com/example/project/releases/v2"',
    'src="https://github.com/example/project/releases/tag/icon.png"', 'href="#note"', '&lt;script&gt;']) {
    assert.ok(html.includes(fragment), fragment)
  }
  assert.doesNotMatch(html, /<script|href="javascript:|src="data:|href="http:\/\/README.md/i)
})

test('custom release notes get exactly one h3, without adding titles to empty or non-version entries', () => {
  for (const notes of ['- 更新', '### 更新日志\n\n- 更新', '# 更新日志\n\n- 更新', '更新日志\n===\n\n- 更新']) {
    const releases = [{ version, notes }]
    const view = prepareReleaseView({ releases }, releases)
    assert.equal(view.releases[0].notesHtml, '<h3>更新日志</h3>\n<ul>\n<li>更新</li>\n</ul>\n')
    assert.equal(view.releases[0].changelogHtml, '<ul>\n<li>更新</li>\n</ul>\n')
    assert.equal(releases[0].notes, notes)
  }
  const view = prepareReleaseView({ changelog: [{ title: '说明', notes: '正文' }] }, [{ version, notes: '  ' }])
  assert.equal(view.releases[0].notesHtml, undefined)
  assert.equal(view.releases[0].changelogHtml, undefined)
  assert.equal(view.changelog[0].notesHtml, '<p>正文</p>\n')
})

test('a local compatibility patch keeps upstream headings, an explicit notes override gets a title', () => {
  const upstream = [{ version, href, notes: '原始说明\n\n# 更新日志\n\n1.修复' }]
  const local = { version, gameVersions: ['1.21.4'] }
  const view = patch => prepareReleaseView({ releases: [patch] }, [{ ...upstream[0], ...patch }], upstream).releases[0]
  assert.equal(view(local).notesHtml, '<p>原始说明</p>\n<h3>更新日志</h3>\n<ol>\n<li>修复</li>\n</ol>\n')
  assert.equal(view({ ...local, notes: '项目说明' }).notesHtml, '<h3>更新日志</h3>\n<p>项目说明</p>\n')
  assert.equal(upstream[0].notes, '原始说明\n\n# 更新日志\n\n1.修复')
})

test('timeline isolates just the change list even when a later heading is deeper', () => {
  const notes = [
    '**语义化版本：v1.2**', '- 运行要求', '# 更新日志', '更新内容如下',
    '1.修复 **问题**\n2. 新增 [文档](./guide)', '**目前事件数量169个**',
    '### 后续更新计划', '1.下一步', '## 其他下载地址', '- 备用下载', '**Full Changelog**',
  ].join('\n\n')
  const { notesHtml, changelogHtml } = githubRelease(notes)
  assert.equal(changelogHtml, '<ol>\n<li>修复 <strong>问题</strong></li>\n<li>新增 <a href="https://github.com/example/project/releases/tag/guide">文档</a></li>\n</ol>\n')
  for (const part of ['语义化版本', '运行要求', '<h3>更新日志</h3>', changelogHtml, '目前事件数量', '后续更新计划', '下一步', '其他下载地址', '备用下载', 'Full Changelog']) {
    assert.ok(notesHtml.includes(part), part)
  }
})

test('timeline preserves nested lists, task items and reference links outside the section', () => {
  const list = '- [x] 完成\n  - [链接][docs]\n  - `代码`\n\n1. 新增\n2. 修复'
  const refs = '[docs]: https://example.org/guide'
  for (const heading of ['### **更新日志**', '更新日志\n---', '## Changelog', "## What's Changed"]) {
    const notes = ['~~~\n# 更新日志\n~~~', '> # 更新日志\n> - 引用', heading, list, '## 其他', refs].join('\n\n')
    assert.equal(githubRelease(notes).changelogHtml, github(list + '\n\n' + refs))
  }
})

test('timeline handles prose, empty sections and releases without an explicit changelog', () => {
  assert.equal(githubRelease('# 更新日志\n\n修复了**启动**问题。\n\n目前事件数量 30\n\n## 下载\n\n地址').changelogHtml,
    '<p>修复了<strong>启动</strong>问题。</p>\n')
  assert.equal(githubRelease('# 更新日志\n\n### 后续更新计划\n\n- 计划').changelogHtml, '')
  for (const text of ['普通说明\n\n- 项目', '> # 更新日志\n> - 示例', '~~~\n# 更新日志\n~~~\n\n- 说明', '# 后续更新日志计划\n\n- 计划']) {
    const release = githubRelease(text)
    assert.equal(release.changelogHtml, release.notesHtml)
  }
  const changelog = [{ title: '体验优化', notes: '### 更新日志\n\n- 改进\n\n## 下载\n\n链接' }]
  assert.deepEqual(prepareReleaseView({ changelog }, []).changelog, [{ title: '体验优化', notesHtml: '<ul>\n<li>改进</li>\n</ul>\n' }])
})
