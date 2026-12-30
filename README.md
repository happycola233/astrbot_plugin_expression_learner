<h1 align="center">
  <img src="docs/logo.svg" width="96" height="96" alt="戴着眼镜记笔记的奶黄兔"><br>
  表达学习
</h1>

<p align="center">
  <strong>让机器人学会群友的说话方式。</strong><br>
  群友为什么只打半个括号？从 QQ 群聊里学一句话在什么场合用，再挑给回复模型参考。
</p>

<p align="center">
  <a href="#安装">安装</a> ·
  <a href="#要装哪些插件">搭配</a> ·
  <a href="#为什么只打半个括号">半个括号</a> ·
  <a href="#管理页面">管理页面</a> ·
  <a href="#指令">指令</a> ·
  <a href="#配置">配置</a> ·
  <a href="#数据和费用">数据</a>
</p>

在 **AstrBot 4.30+** 接好 QQ 和对话模型，从[仓库](https://github.com/happycola233/astrbot_plugin_expression_learner)安装插件，把群号填进「学习的群」。只想先看看它会学到什么，把「每次回复带几条」设为 `0`。[完整安装步骤](#安装)

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/happycola233/astrbot_plugin_expression_learner/main/docs/screenshots/phrases-mobile-dark.png">
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/happycola233/astrbot_plugin_expression_learner/main/docs/screenshots/phrases-mobile.png">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/happycola233/astrbot_plugin_expression_learner/main/docs/screenshots/overview-dark.png">
  <img src="docs/screenshots/overview.png" alt="表达学习管理页，按使用场合查看句尾的半个括号、awa 和捏，旁边列出群友的例句和带进回复的次数" width="100%">
</picture>

<p align="center">
  这是 AstrBot WebUI 里的管理页，跟随原生明暗主题，手机上也能搜索、改写、标精选。<br>
  <sub>例句选自真实群聊，情境和说法根据上下文整理。群资料和统计为演示数据 · <a href="docs/screenshots/overview.png">浅色总览</a> · <a href="docs/screenshots/overview-dark.png">深色总览</a> · <a href="docs/screenshots/phrases-mobile.png">手机卡片</a></sub>
</p>

## 为什么只打半个括号

> **乙**　泡泡也会说话留括号了<br>
> **泡泡**　跟你学的，不过你一般只留一半（

往前几句，他们还在讨论能不能让泡泡替考。聊完括号，泡泡又把替考的事翻了出来。

<p align="center">
  <a href="docs/screenshots/bracket.png">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/happycola233/astrbot_plugin_expression_learner/main/docs/screenshots/bracket-strip-dark.png">
      <img src="docs/screenshots/bracket-strip.png" width="780" alt="从替考和图灵测试聊到半个括号，泡泡说「本来想打个（bushi），后来发现打一个括号大家就懂了（」。群友说是留白，泡泡又回到了替考。">
    </picture>
  </a><br>
  <sub><a href="docs/screenshots/bracket.png">竖版长图</a> · <a href="docs/screenshots/bracket-dark.png">深色长图</a></sub>
</p>

在这个群里，句尾那个没合上的「（」常常和加个狗头、补一句「（bushi）」差不多。有人管它叫留白。只学到「句尾加括号」，模型还不知道什么时候适合开这个玩笑。

| 什么时候 | 怎么说 | 群友原话 |
| --- | --- | --- |
| 开玩笑，想表示别当真 | 句尾只留一个「（」 | 准备退款（<br>不行我也要加（<br>我可以让泡泡帮我考试嘛（ |
| 撒娇、装可爱 | 句尾加「awa」 | 快夸我快夸我awa<br>一天换一次头像嘛 awa<br>你也是大佬哇 awa |
| 想让语气软一点、亲昵一点 | 句尾加「捏」 | 摸摸捏<br>晚安捏<br>我研究研究捏 |

<details>
<summary>再看六条群友的说法，从「《只有》」到「喵？」</summary>

| 什么时候 | 怎么说 | 群友原话 |
| --- | --- | --- |
| 觉得对方某个词用得特别离谱 | 单独把那个词用书名号括起来 | 《只有》 |
| 迫不及待地想看，撒娇催促 | 把「我」写成「沃」，连说两遍 | 沃要看沃要看 |
| 群里熟悉的戏码又上演了 | 来一句「保留节目来了」 | 保留节目来了 |
| 早上打招呼想皮一下 | 把「早上好」说成「早上坏」 | 早上坏 |
| 顺着别人把听觉和视觉混在一起的玩笑 | 用「吵」来形容眼睛的感受 | 泡泡你吵到我的眼睛了 |
| 被人逗了，想装傻卖萌 | 单独回一句「喵？」 | 喵？ |

</details>

### 「带上」算的是哪一次

另一次聊天里，群友连着发了「不许学我说话」和「（）」。那一轮，给模型的几条参考都提到了句尾只留半个括号。泡泡回了这么一句。

> **泡泡**　好好好，不学了（

页面里的「带上」统计的是给模型参考了几次。想知道它到底用了没有，搭配 [读空气](https://github.com/happycola233/astrbot_plugin_read_the_room) 后，可以在「决策」里对照当时的请求和最后发出去的话。

比如[让水水学猫叫的那次](https://github.com/happycola233/astrbot_plugin_read_the_room#到底是谁在喵)，那一轮的参考里有「人脑大模型」。泡泡最后回的是「这人脑大模型还串上下文，我让水水喵，乙也跟着喵了」。模型可以借一个词，也可以一条都不用。

两段聊天长图都按真实消息顺序排版。泡泡是机器人，甲、乙等是代称，头像已替换。

## 要装哪些插件

这套 [AstrBot](https://github.com/AstrBotDevs/AstrBot) 插件可以单独装，也能一起用。

| 想做什么 | 选哪个插件 |
| --- | --- |
| QQ 用 aiocqhttp 和 SnowLuma，希望没人 @ 时机器人也能接话 | [读空气](https://github.com/happycola233/astrbot_plugin_read_the_room) · 让模型判断什么时候回、回谁，还能记住群友、画群报 |
| 已经有对话模型，想让机器人学群友的口吻 | **表达学习**（本页） · 从指定的 QQ 群学说话方式，回复时挑几条作参考。嵌入模型可选 |
| 用 OpenAI Responses 接入 GPT，想联网搜索又保留插件工具 | [GPT 联网](https://github.com/happycola233/astrbot_plugin_gpt_web) · 让两类工具一起用。其他支持工具调用的模型也能读网页 |
| QQ 用 aiocqhttp，想把 B 站分享变成能直接播放的视频 | [B 站视频发送](https://github.com/happycola233/astrbot_plugin_bilibili_video_sender) · 处理链接和小程序卡片。需要 ffmpeg，无需对话模型 |
| 在 QQ 里画几版插画，或发照片让机器人改图 | [聊天生图](https://github.com/happycola233/astrbot_plugin_chat_painter) · 按编号继续改图。需要 AstrBot 4.30.5+、SnowLuma 和图片服务。[搭配说明](#画图需要表达学习吗) |

**只想学口气**，单装表达学习，继续沿用你现在的回复方式。没有嵌入模型也能用，先按文字合并、按次数挑选。想让挑出的说法更贴近话题，再配嵌入模型。

**还想让机器人主动接话**，搭配 [读空气](https://github.com/happycola233/astrbot_plugin_read_the_room)。它负责决定要不要回、接哪条，表达学习只在写回复时提供参考。在两个插件的「接管的群」和「学习的群」里分别填好群号。

### 画图需要表达学习吗

只想在 QQ 里画图、改照片，单装 **[聊天生图](https://github.com/happycola233/astrbot_plugin_chat_painter)** 就够了。想让机器人平时说话更像群友，再启用表达学习。两个插件的群名单分别设置。

## 安装

需要 **AstrBot 4.30 或更高版本**，先接好 QQ 和对话模型。

1. 在 AstrBot WebUI 的「插件」页从 GitHub 仓库安装。

   ```text
   https://github.com/happycola233/astrbot_plugin_expression_learner
   ```

2. 在插件配置的 **学习的群** 里填群号，每行一个。留空时不会收集消息。想排除某些群友，在「学习黑名单」里填 QQ 号。
3. 打开「表达学习」管理页，选中群，看看「攒着没学的」有没有增加。默认攒够 40 条、距上次自动学习至少 10 分钟才会学。也可以在有新消息后点「立即学习」。
4. 想先审核再用，打开 **只用精选的**，给满意的说法点星。想先观察几天，把「每次回复带几条」设为 `0`，这样只学不用。

> **私聊里也用** 默认开启。机器人会从所有学习的群里挑说法给私聊用，但不会学习私聊消息。希望说法只留在原群时，请关闭这个选项。

## 怎么工作

- **收集**：只收「学习的群」里群友发的文字，每个群保留最近 600 条。以下这些跳过：
  - 机器人自己的消息、「学习黑名单」里的人、@机器人的消息、指令；
  - 带链接的、语音转成的文字、合并转发、超过 100 字的。
- **学习**：每攒够一批新消息（「每攒多少条新消息学一次」，且距上次自动学习超过「两次自动学习至少隔几分钟」），带上前面 10 条做语境，交给「学习用的模型」提取最多 5 条。
  - 情境和表达各不超过 20 字，不写人名和专有名词。
  - 「好的」「哈哈」这种谁都会说的不收，没有值得学的就一条不学，不凑数。
- **合并**：
  - 配了嵌入模型时，新学到的说法和已有的按意思比较，相似度达到「合并阈值」就算同一条，次数加一，并记下新的例句（最多 3 句）。
  - 没配时按文字相似度合并。
- **使用**：机器人回复前，用这个群最近几条聊天检索最贴近的说法，按相似度和学到的次数加权随机挑几条（「每次回复带几条」），附在这次请求的末尾。
  - 附加的内容只在这一次请求里，不存进对话历史；也不改系统提示词，不影响缓存。
  - 有候选说法且配好嵌入模型时，用一次嵌入请求做匹配，无需再请对话模型挑选。
  - 没配嵌入模型时，按次数加权随机挑。
  - 私聊默认也用，从所有学习的群里挑。
- **上限**：每个群超过「每个群最多存几条」后，删掉学到次数最少、最久没学到也没用到的，标了精选的不删。

## 管理页面

在 WebUI 的「插件」页打开「表达学习」，搜「句尾」就能把括号、awa 和捏放在一起看。点铅笔，分别改「当……时」和「怎么说」。原来的例句还在，改完可以对照。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/happycola233/astrbot_plugin_expression_learner/main/docs/screenshots/edit-dark.png">
    <img src="docs/screenshots/edit.png" width="100%" alt="搜索句尾，捏和 awa 两条命中高亮，正在修改只留一个左括号的使用场合">
  </picture>
</p>

### 「泡泡你吵到我的眼睛了」该怎么记

只看这一句，很容易以为对方在嫌画面太花。往前看，群友说要把音频转成图片，泡泡回了句「让我用眼睛听歌」。两个人接连说被吵到眼睛，才有了后面的「立体声」。

<p align="center">
  <a href="docs/screenshots/stereo.png">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/happycola233/astrbot_plugin_expression_learner/main/docs/screenshots/stereo-strip-dark.png">
      <img src="docs/screenshots/stereo-strip.png" width="540" alt="有人说要把音频转成图片，泡泡说用眼睛听歌。两位群友说被吵到眼睛，泡泡先说把亮度调小，又说「你俩怎么还有立体声（」。">
    </picture>
  </a><br>
  <sub><a href="docs/screenshots/stereo.png">竖版长图</a> · <a href="docs/screenshots/stereo-dark.png">深色长图</a></sub>
</p>

所以这条的**情境**写「顺着别人把听觉和视觉混在一起的玩笑」，**说法**写「用『吵』来形容眼睛的感受」。这条例句是在对话之后才学到的，留给下一次用。

### 还能在这里做什么

- 按群查看：学到多少、近 7 天新学、带进回复多少次、精选、攒着没学的消息（离下次自动学习还差多少），近 30 天每天新学多少，以及嵌入模型的状态。
- 列表可以搜索情境、表达和例句（命中的字会标出来），按最近学到、学到次数、最近带上、最近新学排序，只看精选。往下滚会接着加载。最后一列的时间跟着排序方式变。
- 每一条可以标精选、编辑（Enter 保存，Esc 取消）、删除；勾选多条可以一起删。改了文字会重新计算向量。
- 「立即学习」马上学一次；「清空这个群」删掉这个群学到的全部内容。删除和清空都会先弹窗确认。
- 刚配上或换了嵌入模型、嵌入服务有一次没答上来，都会留下没有向量的条目，回复时挑不到它们。下次学到新说法后会自动补上；页面顶上也会提醒，点「现在补上」马上补。
- 样子和 AstrBot 自己的页面一致，跟随 WebUI 的亮色、暗色主题和主题色，窄屏下每一条变成卡片。

## 指令

只有 AstrBot 管理员能用：

| 指令 | 作用 |
| --- | --- |
| `/表达 学` | 马上学一次。在群里只学这个群，私聊里学所有「学习的群」 |
| `/表达 状态` | 每个群学了多少条、精选多少、还有多少消息没学，以及嵌入模型的状态 |

## 配置

| 配置项 | 默认 | 说明 |
| --- | --- | --- |
| 学习的群 | 空 | 群号，每行一个。不填就什么也不学 |
| 私聊里也用 | 开 | 私聊回复时从所有学习的群里挑。私聊消息本身不学 |
| 学习黑名单 | 空 | QQ 号，每行一个，这些人的消息不拿来学 |
| 学习用的模型 | 空 | 留空就用这个群当前的对话模型 |
| 嵌入模型提供商 ID | 空 | 「模型提供商」里那个嵌入模型条目的 ID，不是模型名。管理页面会列出能用的 |
| 每攒多少条新消息学一次 | `40` | 每次学习调用一次学习用的模型 |
| 两次自动学习至少隔几分钟 | `10` | |
| 每次回复带几条 | `5` | 填 `0` 只学不用 |
| 只用精选的 | 关 | 打开后只从标了精选的里挑 |
| 合并阈值 | `0.9` | 配了嵌入模型时才用。合并得太多就调高，同一个意思存了好多条就调低 |
| 每个群最多存几条 | `5000` | |

## 数据和费用

- 只在有权收集聊天内容的群里开启。插件把最近的群消息、说法、例句和学习进度保存在 `data/plugin_data/astrbot_plugin_expression_learner/expressions.db`。
- 学习时会把选中的群消息和前文发给学习模型。配了嵌入模型，合并和挑选时也会把相关文本发给它。费用取决于你的模型提供商。
- 「清空这个群」会删除这个群学到的说法，仍会保留近期消息和学习进度。想停止收集，还要从「学习的群」里移除该群。

## 依赖

只用到 `numpy`，AstrBot 已经自带。嵌入模型可选，不配也能用。

学习情境和表达的思路参考了 QQ 群聊机器人 [MaiBot](https://github.com/Mai-with-u/MaiBot)，这里不学黑话。

## 许可证

MIT，见 `LICENSE`。页面上的图标来自 [Lucide](https://lucide.dev)（ISC，见 `LICENSE-Lucide`），英文和数字的字体是 [Outfit](https://github.com/Outfitio/Outfit-Fonts)（OFL，见 `LICENSE-Outfit`）。群头像由浏览器直接从 QQ 的服务器加载。
