---
title: 只要听话就不会死 2
description: Minecraft 生存竞赛模组（开发中）。支持 1–4 支队伍，完成随机任务得分，触发限制扣分。
layout: ForumLayout
pageClass: forum-page
outline: false
gitChangelog: false
forum:
  category: 模组
  collection: Miaocraft
  published: '2026-11-26'
  updated: '2026-11-27'
  summary: Minecraft 生存竞赛模组（开发中）。支持 1–4 支队伍，完成随机任务得分，触发限制扣分。
  thumbnail: /assets/miaocraft/alalisten/icon.png
  game: Minecraft Java 版
  gameVersions: ['26.3']
  loaders: [NeoForge]
  environments: [客户端, 服务端]
  tags: [机制, 小游戏, ALAlisten]
  authors:
    - name: 霜澪是只白狐ya
      role: 作者
      href: https://github.com/friends-xiaohuli
  primaryAction:
    label: 开局指南
    href: '#开一局'
  links:
    - label: 原版数据包介绍
      href: /posts/Miaocraft/sctz-ywsj
  info:
    - label: 开发状态
      value: 开发版本
    - label: 队伍数量
      value: 1–4 队
    - label: 模组 ID
      value: alalisten
  gallery:
    - src: https://iili.io/ofPBMfn.png
      alt: 对局画面中的任务栏与限制扣分弹窗
      title: 任务栏与限制扣分
    - src: https://iili.io/ofPk5nj.png
      alt: 进入苍白之园和竹林时，屏幕提示已解锁群系任务
      title: 解锁群系任务
    - src: https://iili.io/ofPkuwu.png
      alt: 聊天栏播报定向投放、任务得分与限制扣分
      title: 限制投放与计分播报
    - src: https://iili.io/ofPkI99.png
      alt: 展开后的四队任务栏，显示各队分数、任务和倒计时
      title: 四队任务栏
  # 开发快照的日期取对应 Git 提交日期。
  releases:
    - name: 限制券统一与玩法调整
      version: '0.38.6-SNAPSHOT'
      channel: Alpha
      published: '2026-11-24'
      gameVersions: ['26.3']
      loaders: [NeoForge]
      notes: |
        - 随机投放和定向投放共用限制券。定向投放扣 1 分的词条消耗 2 张券，扣 2 分的词条消耗 3 张券。
        - 将自然抽取和商店投放的限制合并到同一词条池，可按编号或名称查找要投放的词条。任务目录合计 1,346 条词条。
        - 本队从正向任务累计获得 10 分和 20 分时，分别解锁主世界第二、第三阶段。默认打满 15 分钟或任一队伍达到 30 分时结算，赛前可将目标分数设为 10–100 分。
        - 加入赛前夜视选项，补齐游戏界面、任务和播报的中英文显示。
    - name: 队伍背包与限制词条商店
      version: '0.35.0-SNAPSHOT'
      channel: Alpha
      published: '2026-11-21'
      gameVersions: ['26.3']
      loaders: [NeoForge]
      notes: |
        - 新增 27 格队伍背包和限制词条商店，可与队友共享物资，也可向对手投放限制。
        - 同队的正向任务与对应限制互斥。商店投放的限制入槽时，会撤下与之冲突的任务。
        - 完善开局初始化，并补充采集、合成、繁殖和受伤等任务，词条总数增至 1,330 条。
    - name: 开局流程与自动结算
      version: '0.23.0-SNAPSHOT'
      channel: Alpha
      published: '2026-11-19'
      gameVersions: ['26.3']
      loaders: [NeoForge]
      notes: |
        - 加入开局锁定、随机分散落地和倒计时。
        - 支持按时间或目标分数自动结束对局，并在结算时展示队伍排名和个人贡献。
        - 增加坐垫、领取熔炼产物和切石等任务，正式词条增至 482 条。
    - name: 任务判定与屏幕提示
      version: '0.17.0-SNAPSHOT'
      channel: Alpha
      published: '2026-11-18'
      gameVersions: ['26.3']
      loaders: [NeoForge]
      notes: |
        - 将正式任务目录整理为 261 条，完善注视目标、击杀和方块交互的判定。
        - 增加任务聊天播报、队色弹窗和粒子音效，完善个人显示设置。
    - name: 迁移为 NeoForge 模组
      version: '0.8.1-SNAPSHOT'
      channel: Alpha
      published: '2026-11-15'
      gameVersions: ['26.3']
      loaders: [NeoForge]
      notes: |
        - 将数据包玩法迁移为 NeoForge 模组，各队独立抽取任务，通过阶段推进和探索群系解锁新任务。
        - 提供赛前分队、规则设置、对局控制和任务 HUD。
---

# 只要听话就不会死 2

> 当前为开发版本。

在 Minecraft 里组队生存，按照屏幕左上角的提示完成随机任务、避开限制。完成任务为本队加分，触发限制会扣分。结算时净积分最高的队伍获胜，同分并列。

玩法改编自[《只要听话就不会死！》](https://www.mcmod.cn/class/9254.html)。

## 开一局

把模组 JAR 放进游戏的 `mods` 文件夹。局域网或服务器联机时，主机和参赛玩家需要安装同一份 JAR。单人世界需允许使用指令。

::: warning 开局会重置玩家数据
点击「开始」会清空在线玩家的随身物品、经验和进度，并清空各队背包。
:::

1. **管理员设置规则。** 输入 `/ALAlisten settings`，设置队伍数、任务时限和结算条件后点「保存」。默认使用红、蓝两队，可启用 1–4 队，单人也能开一局。
2. **玩家选队或旁观。** 输入 `/ALAlisten team` 选择队伍或旁观。管理员可用 `/ALAlisten team random` 均衡随机分队。开赛时，每支启用的队伍至少要有 1 人在线。
3. **管理员开始比赛。** 输入 `/ALAlisten game`，点击「开始」。参赛者进入生存模式，在开局地点附近随机落地。其他玩家进入旁观模式。5 秒倒计时结束后正式开赛。

想和队友一起出生，可在赛前开启「同队起点一致」。发光、夜视和初始装备也能在赛前设置。

## 做任务，避开限制

每队默认同时有 **3 条任务**，每条单独计时，限时 **60 秒**。任务结算或到期后，该位置默认等待 **10 秒**再刷新。

- **正向任务**要求在时限内达成目标，例如采集材料、制作物品或击败生物。任意队员完成任务都给本队加分。
- **负向限制**默认先预告 5 秒。预告结束后，触发限制会按词条扣分。安全撑到结束则显示绿色 `✓`，计 0 分。需要累计次数或距离的限制按全队计算。

![对局画面中的任务栏与限制扣分弹窗](https://iili.io/ofPBMfn.png){width=820}

### 解锁更多任务

开局从主世界第一阶段任务和默认限制中抽取。满足下表的条件后，对应任务会加入本队的随机池，持续到本局结束。

| 要解锁的任务 | 本队需要做什么 |
| --- | --- |
| 主世界第二阶段 | 累计从正向任务获得 10 分 |
| 主世界第三阶段 | 累计从正向任务获得 20 分 |
| 下界基础 | 有队员进入下界 |
| 下界进阶 | 有队员进入下界要塞 |
| 末地 | 有队员进入末地 |
| 群系与结构 | 有队员首次为本队到达相应地点 |

![进入苍白之园和竹林时，屏幕提示已解锁群系任务](https://iili.io/ofPk5nj.png){width=820}

## 共享物资与投放限制

按 `Alt + B` 打开全队共用的 **27 格队伍背包**。对局进行中且有对手时，按 `Alt + V` 打开「玩法菜单」，进入「限制词条商店」。

本队每完成 **2 条正向任务**或触发 **1 条负向限制**，就获得 1 张限制券。两种投放方式共用这套限制券，比赛积分用于结算。

- **随机投放**花 1 张券，给随机对手的任务池加一条随机限制。也可以选一支对手队，把手上的券全部投给他们。
- **定向投放**可按编号或名称查找指定词条，再选择目标队。扣 1 分的词条花 2 张券，扣 2 分的词条花 3 张。词条会优先进入对方下次刷新的空位，每支队伍最多有 1 条待入槽的定向限制。

![聊天栏播报定向投放、任务得分与限制扣分](https://iili.io/ofPkuwu.png){width=756}

## 结算与重开

默认打满 **15 分钟**或任一队伍达到 **30 分**时自动结算，两项条件以先达到的为准。管理员可在赛前调整结算条件，至少开启一项。

比赛结束会自动打开结算页，展示队伍排名、个人贡献和 MVP。聊天栏也会公布战报，获胜队伍附近会放烟花。

管理员可通过「游戏控制」暂停、继续或结束比赛。暂停或结束后可以重开，回到准备阶段并沿用规则与分队。

## 默认快捷键

| 按键 | 操作 |
| --- | --- |
| `Alt + A` | 调整任务列表和屏幕上方的任务弹窗 |
| `Alt + B` | 打开队伍背包 |
| `Alt + V` | 打开玩法菜单 |
| `C` | 在「仅展示分数」或「仅展示本队」模式下，按住临时展开所有队伍的任务 |

![展开后的四队任务栏，显示各队分数、任务和倒计时](https://iili.io/ofPkI99.png){width=320}

## 字体许可

随附的 Maple Mono 字体由 Maple Mono 项目作者版权所有（© 2022），采用 [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/)。
