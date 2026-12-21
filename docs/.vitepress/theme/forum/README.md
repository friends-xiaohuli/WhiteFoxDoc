# 帖子字段

在 `docs/posts` 下新增 Markdown，使用下方的页面属性。继续用 Markdown 写描述正文。`/posts/` 列表会在构建时读取该目录下使用 `ForumLayout` 且含有 `forum` 的页面。

```markdown
---
title: 示例项目
layout: ForumLayout
pageClass: forum-page
outline: false
gitChangelog: false
forum:
  category: 模组
  collection: Miaocraft
  summary: 写一句适合放在列表和帖子标题下方的简介。
  thumbnail: /assets/logo/logo.png
  published: '2026-01-01'
  updated: '2026-01-02'
  pinned: false
  tags: [冒险, 生物]
  game: Minecraft Java 版
  gameVersions: ['1.21.8']
  loaders: [NeoForge]
  environments: { 客户端: 可选, 服务端: 需装 }
  authors:
    - name: 作者名
      role: 作者
      href: https://example.com/author
  license:
    name: MIT
    href: https://example.com/license
  disclosures: # 可选；仅声明本项目实际适用的项目
    - AI 生成内容: [代码, 文本]
  githubSource: https://github.com/example/project # 仅在有公开源码时填写
  links:
    - label: 官方网站
      href: https://example.com/
    - label: 演示视频
      href: https://example.com/video
  gallery:
    - src: /assets/logo/logo.png
      alt: 示例图片
      title: 游戏内实况
      published: '2026-01-01'
      caption: 图片说明
  changelog:
    - title: 补充安装说明
      published: '2026-01-02'
      notes: |
        补充了安装指南。
  releases:
    - name: 正式版
      version: '1.0.0'
      channel: Release
      published: '2026-01-01'
      gameVersions: ['1.21.8']
      loaders: [NeoForge]
      notes: |
        - **新增**：说明本版本的主要改动。
        - [安装帮助](/doc/help/mcfun)
      download:
        label: 下载 1.0.0
        href: https://example.com/download/1.0.0
---

# 示例项目

这里写描述正文。
```

- `title`、`forum.category` 和 `forum.published` 是每篇帖子的基本字段。日期写成带引号的 `YYYY-MM-DD`，版本号也建议加引号。
- 帖子列表只收录 `collection: Miaocraft` 的帖子，侧栏根据这些帖子生成「类别」「游戏版本」「标签」「运行环境」选项。
- 类别为 `模组` 的帖子可用 `loaders` 登记 `Fabric`、`Forge`、`NeoForge`，对应选项出现在「模组」下。各版本的 `gameVersions` 和 `loaders` 也会收录到兼容性里。`environments` 可省略；填写时必须分别给 `客户端` 和 `服务端` 指定 `需装`、`可选` 或 `无效`。列表按一侧筛选时只匹配该侧需装或可选的帖子。Java 原版数据包装在世界存档中，联机玩家无需单独安装；单人存档仍由内置服务端加载。
- Miaocraft 的主题标签按以下顺序显示：存储、地形、管理、机制、交通、经济、科技、依赖库、冒险、魔法、社交、生物、实用、食物、小游戏、阴间、优化、装备、装饰。标签选项只显示已有帖子登记的值。`tags` 中的其他词仍可用于搜索。
- `summary`、`thumbnail`、`authors` 和 `updated` 可在列表卡片和详情中复用。`stats.downloads` 和 `stats.followers` 可以填写已有的统计值。详情页的浏览量由 Vercount 按页面统计，无需在帖子中填写。
- `gallery` 填图库，`title`、`caption`、`published` 都可选。`releases` 同时提供版本下载表和更新日志；`changelog` 可以补充不属于某个版本的说明。两个列表的 `notes: |` 都支持 Markdown（不解析原始 HTML）。写在 `docs/public/assets` 下的资源使用 `/assets/...` 地址。
- 右上角固定为「下载」「收藏」「更多」。配置 `externalDownload` 后，「下载」优先打开站外下载窗口。未配置时，有版本下载地址或附件就打开版本列表，只有日志时按钮禁用。收藏保存在当前浏览器中，帖子更新后「已收藏」会提示更新，打开即可清除提示。
- 「更多」提供「复制帖子链接」，并在填写 `githubSource` 时显示「GitHub 源码」。它与 `githubReleases` 独立，共用仓库时应填本项目的源码子目录。`links` 则展示在「信息」下方的「关于」卡片，可放官网、视频、站内路径或正文锚点；省略或留空时不显示该卡片。
- 「信息」仅展示可选的 `disclosures`、`license`、`published` 和 `updated`。每项披露以图标和一句话展示，无标题标签或额外说明；未填写就不显示。许可证未填写显示「未声明」；未单独记录更新日期时沿用发布日期。

### 内容披露：九选多（可不填）

`forum.disclosures` 只接受以下 9 种类型，每种最多填一次。不适用时，省略整个字段或填 `disclosures: []`。

| 用途 | YAML 中可选的类型 |
| --- | --- |
| 项目制作或功能 | `AI 生成内容`、`生成式 AI 功能` |
| 推广、付费或数据收集 | `广告推广内容`、`付费功能`、`遥测功能` |
| 来源、警告、系统交互或状态 | `衍生内容`、`光敏性癫痫警告`、`与外部系统交互`、`归档项目` |

只有 `AI 生成内容` 可以指定子项，从 `代码`、`资产`、`文本`（含翻译）中多选，如 `- AI 生成内容: [代码, 文本]`。只写 `- AI 生成内容` 表示不细分。原先单独列出的 `AI 生成代码` 等写法需合并到这个列表，不能作为一级类型。`生成式 AI 功能` 表示项目本身提供这类功能，与制作时使用 AI 分开填写。

## 站外下载

在帖子的 `forum:` 下添加 `externalDownload` 即可启用，无需填写 GitHub 仓库。点击「下载」后先显示站外提示、站名和实际域名，读者点击「前往下载」才会在新标签页打开对应地址。

```yaml
forum:
  externalDownload:
    title: 送审版本下载
    description: 如需提取码，请先复制再前往下载。 # 可选
    sources:
      - site: 蓝奏云
        href: https://example.com/share
        code: '0031'
      - site: 备用下载站
        href: https://mirror.example.com/file
```

`title` 默认为「站外下载」。`sources` 至少填一项，每项都需要站名 `site` 和完整的 HTTP(S) 地址 `href`。无提取码时省略 `code`，有提取码时用引号保留开头的零。提取码会公开显示在静态网页中，请只填写允许公开的分享码。

`externalDownload` 只控制帖子顶部的「下载」按钮。「关于」仅展示 `forum.links` 中的链接，省略或留空时隐藏整张卡片。「版本」页提供各版本的附件与下载链接，「更新日志」页不显示下载按钮。

## 手写更新日志

项目未开源或没有公开发布页时，不用填 `githubReleases`。在帖子已有的 `forum:` 下添加以下字段，只写日志也能展示，不要求再填写下载版本。

```yaml
  changelog:
    - title: 体验优化
      version: '1.2.0'
      published: '2026-11-26'
      notes: |
        - **修复**：部分事件的显示问题。
        - **优化**：调整了提示文字。
```

如果同一条说明需要同时出现在「版本」和「更新日志」，直接写在该版本的 `releases[].notes` 即可，无需重复填写。

「版本」页保留完整的发布说明。手写的 `releases[].notes` 会自动添加三级标题「更新日志」，已有同名标题时不重复添加。只补充游戏版本、平台等信息时，仍保留 GitHub 原文的标题。

「更新日志」页保留版本信息，不重复显示「更新日志」标题。发布说明中有独立的 Markdown 标题「更新日志」、`Changelog` 或 `What's Changed` 时，只展示该节的列表，遇到下一个标题或分隔线就停止。该节没有列表时保留首段文字。没有明确日志章节的说明沿用原正文。

版本说明支持表格、删除线、任务列表、引用、代码块和自动链接。新内容建议使用 `1. 修改内容`，早期发布使用的 `1.修改内容` 也会显示为有序列表。排版处理只在页面生成时进行，原始说明和同步快照保持不变。

## 从 GitHub Releases 同步

在帖子中设置 `forum.githubReleases`，例如：

```yaml
forum:
  githubReleases: friends-xiaohuli/sctz_ywsj
  releases:
    - version: 'V0.45.2.1-1.21.4'
      gameVersions: ['1.21.4']
```

- 在仓库根目录执行 `pnpm docs:sync-releases` 刷新快照，再构建或重启开发服务。部署工作流构建前也会尝试同步；接口不可用时保留已入库的快照，不影响离线构建。同步只读取公开接口，无需 GitHub Token。
- 只同步公开、非草稿的发布。非预发布为 **Release**；预发布的名称或标签含 Alpha 标记时为 **Alpha**，其余为 **Beta**。可用同标签的 `releases` 项写明实际频道、游戏版本与平台；未知兼容版本留空。
- 「版本」列表中，点击外链图标可在新标签页打开对应版本的原始发布页。点击下载图标可直接下载附件，有多个附件时可用「选择文件」挑选。「详情」只显示版本说明。
- 下载指向发布者上传的附件（不包含 GitHub 自动生成的源码压缩包）；下载量来自公开 Releases API 的附件 `download_count` 字段。版本行合计该版本的附件，标题下方合计该项目所有同步版本的附件；两处都使用构建时的快照，不是实时人数。没有 GitHub 来源时可手动填 `stats.downloads`。收藏更新会跟踪新发布和发布说明变化，不因下载量刷新而出现提示。
- 界面参考 Modrinth 桌面端的 `Gallery.vue`、共享组件 `ProjectPageVersions.vue` 和网页端的 `changelog.vue`，以本项目自己的 Vue 组件实现。

### 共用仓库

在共用 GitHub 仓库的帖子中添加 `githubReleaseAssetPrefix`，填写该项目附件独有的文件名前缀（区分大小写，例如 `Random-Munch-Monsters_`）。版本、下载量和收藏更新检测只使用匹配的版本与附件。一个发布同时包含多个项目时，不复用该发布的整段日志；用 `releases` 中相同标签的 `version` 配置本项目的 `name` 与 `notes`。
