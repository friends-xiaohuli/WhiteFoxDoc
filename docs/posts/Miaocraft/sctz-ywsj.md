---
title: 只要听话就不会死
description: 已归档的 Minecraft Java 版多人数据包。新版《只要听话就不会死 2》（ALAlisten）已重构为 NeoForge 模组。
layout: ForumLayout
pageClass: forum-page
outline: false
gitChangelog: false
forum:
  category: 数据包
  collection: Miaocraft
  published: '2025-09-11'
  updated: '2026-12-03'
  summary: 多人生存中随机触发任务，事件点耗尽即淘汰。旧数据包已归档，新版为 NeoForge 模组《只要听话就不会死 2》（ALAlisten）。
  thumbnail: /assets/miaocraft/sctz-ywsj.png
  game: Minecraft Java 版
  gameVersions: ['1.21.4']
  environments: { 客户端: 无效, 服务端: 需装 }
  tags: [机制, 小游戏, 指定任务挑战, 多人挑战, 生存挑战, 任务大作战, 要做挑战, 反向不要做挑战, 生存挑战之意外事件, 多人联机]
  authors:
    - name: 霜澪是只白狐ya
      role: 作者
      href: https://github.com/friends-xiaohuli
  license:
    name: GNU AGPL v3.0
    href: https://www.gnu.org/licenses/agpl-3.0.txt
  githubReleases: friends-xiaohuli/sctz_ywsj
  githubSource: https://github.com/friends-xiaohuli/sctz_ywsj
  links:
    - label: 新版模组：只要听话就不会死 2（ALAlisten）
      href: /posts/Miaocraft/alalisten
    - label: 提交问题
      href: https://github.com/friends-xiaohuli/sctz_ywsj/issues
    - label: MC百科
      href: https://www.mcmod.cn/class/9254.html
  gallery:
    # 图集日期沿用原图链接中的上传日期。
    - src: https://s2.loli.net/2023/02/05/kNYKaoeymbsAG8O.png
      alt: 玩法演示
      published: '2023-02-05'
    - src: https://s2.loli.net/2024/05/08/xa9fhrWGnVBRNUQ.png
      alt: 事件演示
      published: '2024-05-08'
    - src: https://s2.loli.net/2024/05/08/HksqiFBMvJyNQVP.png
      alt: 设置书图示
      published: '2024-05-08'
    - src: https://s2.loli.net/2023/11/08/gqRc6yduEeLvHkS.png
      alt: 详情截图一
      published: '2023-11-08'
    - src: https://s2.loli.net/2024/05/08/Di6qdPETs4uL87S.png
      alt: 详情截图二
      published: '2024-05-08'
    - src: https://s2.loli.net/2024/03/02/S3u1RHlWXZaDTYP.png
      alt: 详情截图三
      published: '2024-03-02'
  releases:
    # GitHub Releases 未提供单独的 Minecraft 版本字段；只补充原发布说明明确的兼容版本。
    - version: 'V0.45.2.1-1.21.4'
      gameVersions: ['1.21.4']
    - version: 'V0.43-alpha.17'
      gameVersions: ['1.20.5', '1.20.6']
    - version: 'V0.41-alpha.6'
      gameVersions: ['1.20.2', '1.20.3', '1.20.4']
    - version: 'V0.40-beta.22'
      gameVersions: ['1.20.4']
    - version: 'V0.40-alpha.15'
      gameVersions: ['1.20.4']
    - version: 'V0.31-beta.13'
      gameVersions: ['1.20.2']
    - version: 'V0.30-alpha.30'
      gameVersions: ['1.20', '1.20.1']
    - version: 'V0.30-alpha.8'
      gameVersions: ['1.20', '1.20.1']
---

# 只要听话就不会死

## 迁移说明

**原数据包已归档。** 新开局请优先使用 [《只要听话就不会死 2》（ALAlisten）](/posts/Miaocraft/alalisten)。重构版是适配 **Minecraft Java 版 26.3** 的 **NeoForge 模组**，请按新版帖子中的模组安装说明操作。本页保留旧数据包的玩法、下载和更新记录。

开源协议：[GNU Affero General Public License v3.0(GNU AGPL-3)](https://www.gnu.org/licenses/agpl-3.0.txt)（仅适用于此数据包）

::: warning 旧版数据包的版本限制
本页介绍的数据包已在 **Minecraft Java 版 1.21.4** 测试。使用历史版本时，请按对应版本记录选择游戏版本；跨版本运行可能导致部分功能失效。旧版安装方法见[数据包安装指南](/doc/help/mcfun#如何安装数据包)。
:::

活下去已经够难了！？怎么还有这些离谱事件啊！！！

## 玩法

在普通生存中，完成对应任务，任务随机间隔时间触发，事件点扣除至0（或其他选择条件）死亡，仅剩1人时游戏结束

<div class="img-flex-container">
  <figure>
    <img src="https://s2.loli.net/2023/02/05/kNYKaoeymbsAG8O.png" alt="玩法演示" />
    <figcaption>玩法演示</figcaption>
  </figure>
  <figure>
    <img src="https://s2.loli.net/2024/05/08/xa9fhrWGnVBRNUQ.png" alt="事件演示" />
    <figcaption>事件演示</figcaption>
  </figure>
</div>

## 详情

**设置书**：`/trigger book` *可以无权限获取，但在游戏进行中无法获取*

::: details 展开查看图片

<div style="display:flex; justify-content:center; gap:20px;">
  <img src="https://s2.loli.net/2024/05/08/HksqiFBMvJyNQVP.png" alt="图1" style="width:300px;" />
</div>

![Snipaste_2023-11-08_14-57-34.png](https://s2.loli.net/2023/11/08/gqRc6yduEeLvHkS.png)

![PixPin_2024-05-08_17-36-20.png](https://s2.loli.net/2024/05/08/Di6qdPETs4uL87S.png)

![Snipaste_2024-03-02_01-06-26.png](https://s2.loli.net/2024/03/02/S3u1RHlWXZaDTYP.png)
:::

::: warning 注意
如遇书本排版错位等问题，请在 **语言设置** 中打开 **「强制使用 Unicode 字体」**
:::

### 模式

| 玩法 | 描述 |
| :----: | :----:|
| 默认模式 | 所有玩家都可以完成任务，没有完成人数上限，没有第一名奖励。 |
| 独占模式 | 每个任务都有且仅有一个人能完成，完成后将跳过直接进入冷却。 |

### 使用须知

| 使用须知 | 描述 |
| :----: | :---- |
| 1-地图可重复利用 | 每局开始后，数据包将会重置系统，并且随机传送（出生点保护），随机地形开始 |
| 2-多人模式 | 此数据包需要多人游玩，理论无人数上限，建议 3~8 人<br/>*此数据包含单人判定，强制结束* |
| 3-数据包自定义设置 | 除重载数据包外，其余模式设定均可延续至下一轮<br/>***非必要时请勿重载数据包！*** |

### 已知特性

| 已知特性 | 描述 |
| :----: | :---- |
| 1-拾取事件部分操作无效 | 由于进度条件限制，拾取事件需要由任意实体丢弃，挖掘掉落无效！ |
| 2-服务端加载内存过大 | 由于加载地图数据量过大，可能导致服务端崩溃。请尝试使用优化插件或者换成客户端开服 |
| 3-其他玩家部分聊天框控件失效 | 在对局域网端口开放的时候需要开启作弊，否则控件将无法有效执行！ |
| 4-第三方端设置失效 | 部分第三方服务端运行此数据包时会导致如“死亡不掉落”等设置无法在除主世界外的维度生效，因此不建议使用服务端游玩此数据包 |

### 更多详情与反馈联系

> 从 **0.27** 版本开始，反馈事件错误可直接反馈位于事件结束后的编号进行提交。

- [GitHub Issues](https://github.com/friends-xiaohuli/sctz_ywsj/issues)
- [MC百科](https://www.mcmod.cn/class/9254.html)
- [MCBBS](https://www.mcbbs.net/thread-1449276-1-1.html) （已挂，仅此纪念）
- [苦力怕论坛](https://klpbbs.com/thread-136943-1-1.html)

### 实况视频

| 主播 | 视频 | 日期 | 备注 |
| :----: | :---- | :----: | :---- |
| @南镇st | [【任 务 大 作 战】](https://www.bilibili.com/video/BV1SC41137ZZ) | 24.04.17 | bilibili 源，dy、ks 均有 |
| @佳楠很难 | [【指定任务挑战】](https://www.bilibili.com/video/BV1Ut421j7pw)<br>[【指定任务挑战下半段】](https://www.bilibili.com/video/BV1gp421Q7Es) | 24.04.21<br>24.04.22 | bilibili 源，dy、ks 均有 |
| @谬木立羽 | [【我的世界，但“不听话就会死”？】](https://www.bilibili.com/video/BV1rbsse4EVF) | 24.08.27 | - |
| @我的世界小黑犬解说 | [【当我们要不断「完成任务」！才能活下去！】](https://www.bilibili.com/video/BV1fAQoYZEej) | 25.03.19 | bilibili 源，dy、ks 均有 |
| @大炒面制造者 Cen | [【当你无法「驯服一匹马」就会被淘汰出局？？！】](https://www.bilibili.com/video/BV1YuZUY5ECv) | 25.04.04 | - |
| @呦梦则吖 | [【只要听话就不会死】](https://www.bilibili.com/video/BV1XpTizZE6x) | 25.06.10 | - |
| @诸天任我游 | [【我的世界  不听话就会死   遗憾落败】](https://www.bilibili.com/video/BV1aXRzYGEo5) | 25.04.06 | - |
| @蛙蛙大天才 | [【我的世界！只要听话就不会死！】](https://www.douyin.com/video/7596684765818850610) | 26.01.18 | 仅dy源 |
| @柏玥玥BY | [【听话就不会死】倒霉熊不是停播了吗】](https://www.bilibili.com/video/BV18gEj6LESF) | 26.06.12 | - |

### tag标签

指定任务挑战、任务大作战、要做挑战、反向不要做挑战、生存挑战之意外事件、多人挑战、生存挑战

### 特别鸣谢

@白狗虚虚、@希克 和他的小伙伴、@Frazeli、@Rain、@枫荷 和他的小伙伴、@倩雪、@灵渊瑞兽、@陌上青花、@九九喵、@饭仙一桶、@苦瓜、@SeasonsC、@MO、@是椰灰噎、@zy华、@夕狡、@KIIFAN、@Qing_1_wa、@femweishi、@Maoochen、@忆迢、@梧桐

以及其他参与测试、指导、修改建议的小伙伴们！（排名不分先后）
