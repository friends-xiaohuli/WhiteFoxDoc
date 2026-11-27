---
title: 受伤生物数量翻倍
description: 原版生物受伤时复制，生效范围限制在玩家附近已加载的区块。
layout: ForumLayout
pageClass: forum-page
outline: false
gitChangelog: false
forum:
  category: 数据包
  collection: Miaocraft
  game: Minecraft Java 版
  published: '2024-07-28'
  updated: '2025-08-29'
  summary: 原版生物受伤时复制，生效范围限制在玩家附近已加载的区块。
  gameVersions:
    - '1.21'
    - 1.21.8
    - 1.21.9
  tags:
    - 机制
    - 生物
    - 小游戏
  authors:
    - name: 霜澪是只白狐ya
      role: 作者
      href: 'https://github.com/friends-xiaohuli'
  license:
    name: GNU GPL v3
    href: >-
      https://github.com/friends-xiaohuli/XX-when-damaged/blob/main/sdshswfb/LICENSE
  githubReleases: friends-xiaohuli/XX-when-damaged
  githubReleaseAssetPrefix: Biological-doubling-when-damaged_
  releases:
    - version: V1.21_1.0
      name: Biological doubling when damaged v0.1
      gameVersions:
        - '1.21'
    - version: '20250829'
      name: Biological doubling when damaged v0.2
      gameVersions:
        - '1.21'
        - 1.21.8
        - 1.21.9
      notes: >-
        共享发布 `20250829` 中，本包对应生物翻倍 v0.2。附件文件名标明 1.21–1.21.8；该发布说明对本数据包列出的测试范围为
        1.21–1.21.9。
  links:
    - label: 本数据包的 GitHub 源码
      href: 'https://github.com/friends-xiaohuli/XX-when-damaged/tree/main/sdshswfb'
    - label: 实况视频
      href: 'https://www.bilibili.com/video/BV1F8v1eCEmZ/'
    - label: 当受到伤害系列总览
      href: /doc/Minecraft#当受到伤害系列
  info:
    - label: 命名空间
      value: hd
---

# 受伤生物数量翻倍

## 玩法与兼容性

生物受到伤害时会复制。复制范围限于玩家附近 **16 个区块**，未加载的区块不生效。只支持原版生物，模组生物无效。

项目文档标注的测试范围为 **1.21–1.21.9**，适配记录包含 1.21.9 的铜傀儡。v0.2 发布附件名仍标为 **1.21–1.21.8**；v0.1 的发布说明仅标注 **1.21**。

生物密集时复制可能带来性能压力。

## 安装

适用于 Minecraft Java 版。将下载的 ZIP 放入对应存档的 `datapacks` 文件夹，再进入存档或用 `/reload` 重新加载。详细步骤见[如何安装数据包](/doc/help/mcfun#如何安装数据包)。

其他玩法见[当受到伤害系列](/doc/Minecraft#当受到伤害系列)。
