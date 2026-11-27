---
title: 受到伤害就随机传送
description: 玩家受伤后在当前维度内随机传送，支持原版三界和多人游玩。
layout: ForumLayout
pageClass: forum-page
outline: false
gitChangelog: false
forum:
  category: 数据包
  collection: Miaocraft
  game: Minecraft Java 版
  published: '2025-08-29'
  summary: 玩家受伤后在当前维度内随机传送，支持原版三界和多人游玩。
  gameVersions:
    - 1.21.8
  tags:
    - 机制
    - 小游戏
  authors:
    - name: 霜澪是只白狐ya
      role: 作者
      href: 'https://github.com/friends-xiaohuli'
  license:
    name: GNU GPL v3
    href: >-
      https://github.com/friends-xiaohuli/XX-when-damaged/blob/main/sdshsjcs/LICENSE
  githubReleases: friends-xiaohuli/XX-when-damaged
  githubReleaseAssetPrefix: Randomly-teleport-when-damaged_
  releases:
    - version: '20250829'
      name: Randomly teleport when damaged v0.1
      gameVersions:
        - 1.21.8
      notes: 共享发布 `20250829` 中，本包对应随机传送 v0.1，测试游戏版本为 1.21.8。
  links:
    - label: 本数据包的 GitHub 源码
      href: 'https://github.com/friends-xiaohuli/XX-when-damaged/tree/main/sdshsjcs'
    - label: 实况视频
      href: 'https://www.bilibili.com/video/BV13ohdz6ELi/'
    - label: 当受到伤害系列总览
      href: /doc/Minecraft#当受到伤害系列
  info:
    - label: 命名空间
      value: hdc
---

# 受到伤害就随机传送

## 玩法与兼容性

适用于 Java 版 **1.21.8**。玩家受伤后会在当前维度随机传送，支持多人以及主世界、下界、末地。

传送会判断位置分层：原本在矿洞时，通常仍会落在矿洞；原本在地面时，通常仍会落在地面。

::: warning 传送位置
在下界 Y=128 附近受伤，可能被传送到基岩层上方。在末地受伤，则可能被传到几千格外的末地外岛。
:::

## 安装

适用于 Minecraft Java 版。将下载的 ZIP 放入对应存档的 `datapacks` 文件夹，再进入存档或用 `/reload` 重新加载。详细步骤见[如何安装数据包](/doc/help/mcfun#如何安装数据包)。

其他玩法见[当受到伤害系列](/doc/Minecraft#当受到伤害系列)。
