---
title: "Minecraft!"
---

# Miaocraft

## JE数据包

这些数据包基于 Minecraft Java 版原版指令，**网易版和基岩版不适用**。各玩法的详情、下载和更新日志见对应帖子。

### 安装与排查

将下载的 ZIP 放入对应存档的 `datapacks` 文件夹，再进入存档或用 `/reload` 重新加载。详细步骤见[如何安装数据包](/doc/help/mcfun#如何安装数据包)。

- 确认文件放在**对应存档**的 `datapacks` 中，而不是 `shaderpacks`。
- 各数据包使用独立的命名空间，并为计分板等加了前缀。如果同时安装后无法生效，请检查有无重复版本或重名命名空间。

### 区块测试-随机状态效果

每个区块对应一种随机状态效果。测试版本：1.21.11。[查看帖子](/posts/Miaocraft/qkcs)

### 吃东西就会随机生成生物

吃掉原版食物时随机生成一种原版生物。测试版本：1.21.8。[查看帖子](/posts/Miaocraft/rmm)

### 当受到伤害系列

四个受伤玩法共用 [GitHub 仓库](https://github.com/friends-xiaohuli/XX-when-damaged)，但各自的源码入口、下载和更新日志都在对应帖子中。「吃东西就会随机生成生物」只借用该仓库发布，不属于本系列。

| 玩法 | 源码目录 | 测试版本 |
| --- | --- | --- |
| [受伤生物数量翻倍](#受伤生物数量翻倍) | `sdshswfb` | 1.21–1.21.9 |
| [受到伤害就随机传送](#受到伤害就随机传送) | `sdshsjcs` | 1.21.8 |
| [受到伤害就删物品](#受到伤害就删物品) | `sdshswp` | 1.21.8 |
| [受到伤害才扩大边界](#受到伤害才扩大边界) | `sdshbjkd` | 1.21.8 |

上表仅列出已记录的测试版本，其他版本的兼容性未知。

#### 受伤生物数量翻倍

[查看帖子](/posts/Miaocraft/sdshswfb)

#### 受到伤害就随机传送

[查看帖子](/posts/Miaocraft/sdshsjcs)

#### 受到伤害就删物品

[查看帖子](/posts/Miaocraft/sdshswp)

#### 受到伤害才扩大边界

[查看帖子](/posts/Miaocraft/sdshbjkd)

### 只要听话就不会死

[查看「只要听话就不会死」](/posts/Miaocraft/sctz-ywsj)。

## 模组汉化

### FTB Essentials

最后一个版本：1.20.1-2001.2.3-CHS

::: tip
仅修正汉化了tpa back home 等有关常用指令
:::

关于 1.20.1 2001.2.3还是用的硬编码改的返回文本，特地fork了一个1.20.1的库 这是1.20.1最后一个可用的版本

<Links
  :grid="2"
  :items="[
    // 普通图片
    {
      image: 'https://www.mcmod.cn/static/public/images/favicon.ico',
      name: '[FTBE]FTB Essentials',
      desc: '为服务器添加了许多基本的实用程序命令。',
      link: 'https://www.mcmod.cn/class/3202.html',
      linkText: '立即查看'
    },
    // 深浅模式图片
    {
      image: {
        light: '/assets/logo/github.svg',
        dark: '/assets/logo/github-dark.svg',
        crop: true
      },
      name: 'GitHub',
      desc: '跳转Github地址',
      link: 'https://github.com/friends-xiaohuli/FTB-Essentials-CHS/tree/2001.2.3',
      linkText: '跳转链接'
    }
  ]"
/>
<Links
  :items="[
    {
      icon: { icon: 'material-symbols:archive', color: '#1769AA' },
      name: '下载',
      desc: '获取github下载直链',
      link: 'https://github.com/friends-xiaohuli/FTB-Essentials-CHS/releases/download/1.20.1-2001.2.3-CHS.1/ftb-essentials-forge-2001.2.3+zh.1.jar'
    }
  ]"
/>

汉化的forge版本，目前看来forge的1.20.1的整合包都挺多，这个tpa模组挺好用的

只构建了forge版本，有需要可以自行拉取库构建fabric版本以及noeforge版本

如果您想要编辑此模组的配置文件，请编辑`defaultconfigs/ftbessentials-server.snbt`

有源代码 硬编码直接汉化

#### 构建版本差异化说明

1.将tpa home back 的原生硬编码文本修改为中文

2.将tpa home 等无效对象增加返回值

3.将tpa 改为不能对自己使用

4.汉化了所有的配置文件

``` text
#warp部分未汉化

/back-传送到先前的位置。可多次使用

/spawn-传送至出生点

/rtp-将您传送到世界上的随机位置，并尝试找到一个非海洋的，安全的着陆点

/home [名称]-传送到家中

/sethome <名称>-设置家

/delhome <名称>-删除家

/listhomes [玩家]-列出玩家的所有的家

/warp <名称>-传送到地标

/setwarp <名称>-设置地标

/delwarp <名称>-删除地标

/listwarps-列出所有地标

/tpa <player>-请求传送到xxx玩家

/tpahere <player>-请求玩家传送到你这儿

/tpaccept <id>-接受请求（将在屏幕上显示一个按钮）

/tpadeny <id>-拒绝请求（将在屏幕上显示一个按钮）
```
