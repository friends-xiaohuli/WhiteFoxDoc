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
  environments: [客户端, 服务端]
  authors:
    - name: 作者名
      role: 作者
      href: https://example.com/author
  license:
    name: MIT
    href: https://example.com/license
  primaryAction:
    label: 下载
    href: https://example.com/download
  links:
    - label: 源代码
      href: https://example.com/source
  info:
    - label: 项目信息
      value: 自定义内容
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
- `collection` 可选，用于顶部的系列入口。Miaocraft 的侧栏根据该分区的帖子生成「类别」「游戏版本」「标签」「运行环境」选项。
- 类别为 `模组` 的帖子可用 `loaders` 登记 `Fabric`、`Forge`、`NeoForge`，对应选项出现在「模组」下。各版本的 `gameVersions` 和 `loaders` 也会收录到兼容性里。`environments` 填写 `客户端`、`服务端`，支持同时填写。
- Miaocraft 的主题标签按以下顺序显示：存储、地形、管理、机制、交通、经济、科技、依赖库、冒险、魔法、社交、生物、实用、食物、小游戏、阴间、优化、装备、装饰。标签选项只显示已有帖子登记的值。`tags` 中的其他词仍可用于搜索。
- `summary`、`thumbnail`、`authors` 和 `updated` 可在列表卡片和详情中复用。`stats.downloads` 和 `stats.followers` 可以填写已有的统计值。详情页的浏览量由 Vercount 按页面统计，无需在帖子中填写。
- `gallery` 填图库，`title`、`caption`、`published` 都可选。`releases` 同时提供版本下载表和更新日志；`changelog` 可以补充不属于某个版本的说明。两个列表的 `notes: |` 都支持 Markdown（不解析原始 HTML）。`license` 和 `info` 填详情右侧的信息卡。写在 `docs/public/assets` 下的资源使用 `/assets/...` 地址。
- `primaryAction` 支持外链、站内路径和正文锚点。例如服务器帖可以写 `href: '#服务器地址'`。`links` 用来提供补充链接。收藏保存在当前浏览器中。帖子 Markdown 更新并重新构建后，「已收藏」会提示有更新，打开帖子即可清除提示。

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
- 下载指向发布者上传的附件（不包含 GitHub 自动生成的源码压缩包）；下载量来自公开 Releases API 的附件 `download_count` 字段。版本行合计该版本的附件，标题下方合计该项目所有同步版本的附件；两处都使用构建时的快照，不是实时人数。没有 GitHub 来源时可手动填 `stats.downloads`。收藏更新会跟踪新发布和发布说明变化，不因下载量刷新而出现提示。
- 界面参考 Modrinth 桌面端的 `Gallery.vue`、共享组件 `ProjectPageVersions.vue` 和网页端的 `changelog.vue`，以本项目自己的 Vue 组件实现。

### 共用仓库

在共用 GitHub 仓库的帖子中添加 `githubReleaseAssetPrefix`，填写该项目附件独有的文件名前缀（区分大小写，例如 `Random-Munch-Monsters_`）。版本、下载量和收藏更新检测只使用匹配的版本与附件。一个发布同时包含多个项目时，不复用该发布的整段日志；用 `releases` 中相同标签的 `version` 配置本项目的 `name` 与 `notes`。帖子「更多」可链接到本项目的源码子目录。
