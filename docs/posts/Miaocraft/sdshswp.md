---
title: 受到伤害就删物品
description: 受伤后随机删除物品，可设为全员结算、随机结算或关闭。
layout: ForumLayout
pageClass: forum-page
outline: false
gitChangelog: false
forum:
  category: 数据包
  collection: Miaocraft
  game: Minecraft Java 版
  published: '2025-08-29'
  summary: 受伤后随机删除物品，可设为全员结算、随机结算或关闭。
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
      https://github.com/friends-xiaohuli/XX-when-damaged/blob/main/sdshswp/LICENSE
  githubReleases: friends-xiaohuli/XX-when-damaged
  githubReleaseAssetPrefix: Delete-items-when-damaged_
  releases:
    - version: '20250829'
      name: Delete items when damaged v0.2
      gameVersions:
        - 1.21.8
      notes: 共享发布 `20250829` 中，本包对应删物品 v0.2，测试游戏版本为 1.21.8。
  links:
    - label: 本数据包的 GitHub 源码
      href: 'https://github.com/friends-xiaohuli/XX-when-damaged/tree/main/sdshswp'
    - label: 实况视频
      href: 'https://www.bilibili.com/video/BV13ohdz6ELi/'
    - label: 当受到伤害系列总览
      href: /doc/Minecraft#当受到伤害系列
  info:
    - label: 命名空间
      value: hds
---

# 受到伤害就删物品

## 玩法与兼容性

适用于 Java 版 **1.21.8**。支持多人：有人受伤时，会从快捷栏、背包、主副手和盔甲栏共 42 处位置随机删物品。无人有可删物品时，结算次数会累积。

| 模式 | 行为 |
| --- | --- |
| 1：全员 | 所有人各自随机删物品，每次增加相当于玩家人数的结算次数。有人无法结算时，会改选可结算的玩家。 |
| 2：随机 | 随机选一名玩家结算。目标无法结算时继续随机，受伤者自己也可能被选中。 |
| 0：关闭 | 暂停此玩法。 |

## 设置指令

| 指令 | 用途 |
| --- | --- |
| `/scoreboard players set act hds_set 1` | 打开活动栏的缓存伤害提示 |
| `/scoreboard players set act hds_set 0` | 关闭提示 |
| `/scoreboard players set mode hds_set 1` | 全员结算 |
| `/scoreboard players set mode hds_set 2` | 随机结算 |
| `/scoreboard players set mode hds_set 0` | 关闭玩法 |

## 安装

适用于 Minecraft Java 版。将下载的 ZIP 放入对应存档的 `datapacks` 文件夹，再进入存档或用 `/reload` 重新加载。详细步骤见[如何安装数据包](/doc/help/mcfun#如何安装数据包)。

其他玩法见[当受到伤害系列](/doc/Minecraft#当受到伤害系列)。
