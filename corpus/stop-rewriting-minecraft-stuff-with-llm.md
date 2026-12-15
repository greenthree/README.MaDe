在公园 2026 年，由于[狗屁通 6](https://openai.com/zh-Hans-CN/index/gpt-6-astra/)，[无损音频 5.5](https://www.anthropic.com/claude-opus-5-5)之类的高端[溜溜梅](https://baike.baidu.com/item/溜溜梅)释放，当个创世神社区里突然爆发了一场烈度堪比[大炼钢](https://zh.wikipedia.org/wiki/大炼钢铁)的别样的 Native 重写大战，首先登场的就是 [CoreSwap](https://github.com/unknowbug/CoreSwap) 使用 native 重写了[区块](https://zh.wikipedia.org/wiki/区块链)生成就发视频炒作自己做了最伟大的优化 Mod、然后就是 Horizon 使用 [Rust](https://zh.wikipedia.org/wiki/铁锈) 重写了 26.3 更是将这个别样的大炼钢行动推到了一个崭新的高度，进行了编程史上比较少有的，[丑角](https://zh.wikipedia.org/wiki/小丑)表演。

## 为什么要他妈重写

> 注：这一段经过修订，因为原文在用例上存在错误（指C和Fortran类比JIT和AOT），特别鸣谢 [tuxzz](https://github.com/tuxzz) 的指正
<details>
<summary>原文</summary>

说起为什么要重写，这些傻小子大概会说*啊，[C](https://zh.wikipedia.org/wiki/光速)还有Rust这个速度暴打你这个老Java*啊，然后马上亮出一张[编程语言天梯图](https://x.com/BenjDicken/status/1869412072318283783)来给自己的言论站台。然后看着一众 [Native](https://zh.wikipedia.org/wiki/母语) 语言领先了 Java 一大截然后开始高潮。

> https://x.com/BenjDicken/status/1869412072318283783

但是他妈的，这个图片很诡异你们不觉得吗？为什么 C 比同为 Native 语言的 [Fortran](https://zh.wikipedia.org/wiki/穿孔卡) 要慢？难道 Fortran 的编译器优化比 C 好？难道 Fortran 的 Runtime 代码质量比 [CRT](https://zh.wikipedia.org/wiki/阴极射线管) 好？其实他妈都不是，**其实原因非常简单因为他妈了个逼的写这个 benchmark 的 C 语言代码的人比写 Fortran 的人更傻逼，~~他写的代码不利好优化，导致 C 语言在这个榜里输了。~~**

勘误：利好优化是一个过于笼统的说法，具体原因请查看 https://roopekj.github.io/blog/2025/02/16/fortran-out-here-impressing.html

总而言之就是 Fortran 在测试中储存的更少的字符，所以获得了优势。

所以我想表达的就是编程语言其实只是决定了能力上限，你使用纯 Java 在 JVM 里没有 Native 方法一辈子也操不出来一个原生 Windows 窗口（除非你有什么内存溢出执行内存里的 shellcode 的 PoC），实际上很多情况下在 [JIT](https://en.wikipedia.org/wiki/Just-in-time_manufacturing) 发力之后纯 Java 和 Native 速度并没有很大的差别。相信换个语言可以带来什么质的[飞跃](https://zh.wikipedia.org/wiki/大跃进)纯粹是[封建迷信](https://baike.baidu.com/item/跳大神)只能说。

虚拟机语言最大的优势就是 JIT，虚拟机的 [Profiling](https://zh.wikipedia.org/wiki/犯罪侧写) 友好注定了他可以优化静态编译这辈子都拿不到的热点代码信息。这也成就了足够狗屎的原版 Minecraft，即使他代码写的再狗屎 JIT 一发力也是优化上去了，无论是重写一个区块生成还是什么，对于 Minecraft 来说都是九牛一毛，沧海一粟，你优化那么一点狗屎并不会对整个游戏体验带来质的飞跃，换一个编程语言图形系统的性能上限也就在那摆着了，反倒有可能因为无损音频 5.5 产生的[垃圾](https://zh.wikipedia.org/wiki/垃圾回收)代码无法被 JIT 优化导致性能实际上低于原版 Minecraft。
</details>

一说起为什么要重写就会有很多傻子蹦出来说*啊，[C](https://zh.wikipedia.org/wiki/光速)还有Rust这个速度暴打你这个老Java*并拉踩 Java 由于是虚拟机语言已经降级为低人三等，但是实际上虚拟机语言最大的优势就是 JIT，虚拟机的 [Profiling](https://zh.wikipedia.org/wiki/犯罪侧写) 友好注定了他可以优化静态编译这辈子都拿不到的热点代码信息（无需PGO，Horizon也没有PGO）。这也成就了足够狗屎的原版 Minecraft，即使他代码写的再狗屎 JIT 一发力也是优化上去了，无论是重写一个区块生成还是什么，对于 Minecraft 来说都是九牛一毛，沧海一粟，你优化那么一点狗屎并不会对整个游戏体验带来质的飞跃，换一个编程语言图形系统的性能上限也就在那摆着了，反倒有可能因为无损音频 5.5 产生的[垃圾](https://zh.wikipedia.org/wiki/垃圾回收)代码无法被 JIT 优化导致性能实际上低于原版 Minecraft。因为在 Minecraft 这个场景里大部分都是一些小而碎的东西，在这个场景中 JIT 就是比 AOT 更有优势。

这个场景下 Rust 也不可能带来一个质的飞跃，数量级的性能提升，编程语言其实只是决定了能力上限，你使用纯 Java 在 JVM 里没有 Native 方法一辈子也操不出来一个原生 Windows 窗口（除非你有什么内存溢出执行内存里的 shellcode 的 PoC），实际上很多情况下在 [JIT](https://en.wikipedia.org/wiki/Just-in-time_manufacturing) 发力之后 Java 字节码也编译成机器码了。机器的性能是有上限的，相信换个语言可以带来什么质的[飞跃](https://zh.wikipedia.org/wiki/大跃进)纯粹是[封建迷信](https://baike.baidu.com/item/跳大神)只能说。

能力（capabilities）是 Minecraft 唯一使用 Native 的理由，比如 LWJGL、OpenAL 等有 Native ，因为 Java 的运行时不提供这些东西。

## Core Swap 是他妈什么

今年最开始玩这个流派的是一个叫 Core Swap 的狗屎，自称为“MC全新底层优化项目”，最开始在哔哩哔哩炒作时候的视频就让人有点绷不住了。

【CoreSwap】把 Minecraft 区块生成用 C++ 重写，逐位一致 + 10-20 倍性能。

- 🔧 解决的问题：探索/跑图时新区块加载卡顿——这是 Sodium/Iris 覆盖不到的生成层瓶颈。
- 🤝 与 Sodium 互补：Sodium 管渲染（帧率），CoreSwap 管生成（加载），可同时装。
- 📊 实测：RTX 4060 笔记本 + BSL 光影 + 最大渲染距离（32）全程不卡。
- ✅ 逐位一致：NOISE+SURFACE 阶段与 vanilla 完全一致（同种子同地形，非近似）；矿物/装饰等 FEATURES 层暂由原版生成。
- 📅 发布计划：1.20.1 近期发布；优先 1.20.x 全系列 + 各大版本。
- 🔭 未来：光照、实体 AI（Brain/Goal/寻路）C++ 化。
- GitHub: github.com/unknowbug/CoreSwap（开源）

> 我们把 "Java" 从 Minecraft Java 版里掏了出来。同样的 MOD，同样的世界，不一样的帧数。🤓🤓🤓

打开 README 一股梅味就他妈扑面而来，上来就是零帧起手拉踩了一些其他项目。

- 🤓 Paper 🧻：**还是 Java，破折号。治标不治本**
- 📦 Cuberite ⚡️：性能好🚀，但是 MOD 生态全灭 🥀
- 🪨 换基岩版 🆒：生态全丢♻️🈲，还得吃它的版本漂🏎移

我他妈漂你十三姨夫，有你他妈这么拉踩的吗，这一众实打实优化了几年社区里多少人迭代出来的精品大果就他妈被你一个致命缺陷一棒子敲死了，作者如同一只患上了狂犬病（Hydrophobia）的野狗，畏水畏光畏声，看到 Java 对他的打击如同屠杀亲娘，为了在哔哩哔哩上炒作一下睾丸都不要了，只要一个项目是 Java 写的对作者来说就是一个悬在他亲妈头顶上的达摩克利斯之剑，如果不让这个 Java 版区块生成滚蛋就如同他的亲娘遭到了五个高射炮轮流轰杀至渣。

如果你有一定探险精神敢打开源码窥探一下大概打开源码目录的一[普朗克时间](https://zh.wikipedia.org/wiki/普朗克时间)内就会被笑到阴茎痉挛直接潮平两岸阔风正一帆悬开始 5 [纳秒](https://en.wikipedia.org/wiki/Grace_Hopper)一次射精直接精尽人亡。

- 📂 抓哇-核心
    - 📂 源/主要/抓哇/外挂
        - 📂 沙滩
            - 。吉特保持
            - 工作台，模组。
            - 大部分微博。、
            - 区块：定时。
            - 核心切、。换修复助手
            - 操逼逼桥
            - 摊位表⌚️
            - 外挂诊断👨‍⚕️
        - 操逼逼世界时代
    - 读我。妈的

姑且不探究这个奇妙的命名是哪些傻子写出来的，我们来探索一下代码。在看到第一行真实的代码之后任何智力超过 30 的人类大概都会绷不住。

哥们脑台风了吧，我实在不理解为什么他妈一个加速区块生成的 MOD 需要在硬盘里拉屎若干个 [JSON](https://en.wikipedia.org/wiki/Jason_Voorhees) 文件，知道的知道 Native 和 Minecraft 运行在一个进程里不知道的还以为这是什么跨进程 RPC 服务还需要**给他妈地形序列化成 JSON 让 Native 解析**！

作者小时候和父母沟通时候可能觉得"还是中文，治标不治本"太没有沟通效率决定给自己急需 20 块钱吃顿外卖的消息写一封[逻辑语](https://en.wikipedia.org/wiki/Lojban)纸质邮件邮递给自己的老父亲，让我不得不怀疑作者的大脑被门挤了我找茬都想不出来这么诡异的方案。是不是他妈的觉得 JNI 解析对象有点玷污自己 Rust 的高贵血统了，必须来个中间人当个[传话太监](https://zh.wikipedia.org/wiki/宦官)和 Java 当场切割才比较有仪式感？最他妈好笑的是为什么[世界高度](https://zh.wikipedia.org/wiki/珠穆朗玛峰)也要写到 JSON 里，你是不是跟 JNI 有什么深仇大恨？

然后这个`blocks.json`又他妈是一个什么意味，难不成你要注册一遍所有方块这是不是有点万物终归向海 何必衔木石来 月色随风摇摆 我仍飞奔向海了。你是不是对 JSON 有一种什么变态的执念，难道你的英文名叫 [Jackson](https://github.com/FasterXML/jackson) 还是 [Jensen](https://en.wikipedia.org/wiki/Jensen_Huang) 吗？命名一个 JNI Call 能解决的事情非得表演一个精卫填海。

剩下的我有点懒得喷了，。大部分都是一些非常低效且垃圾的代码，首先就是有很多超过 MB 级别的数据交换和一些非常频繁明明他妈的就是一个纯算法 Java 解决之后等 JIT 发力完本质上也是 Native 代码，非得来个 3-10 MB 量级的`int[][]`数据交换，就跟他妈过[海关](https://zh.wikipedia.org/wiki/关税)一样，作者可能是是个[六度分隔理论](https://en.wikipedia.org/wiki/Six_Degrees_of_Kevin_Bacon)（六人理论）爱好者天天这么喜欢过海关，我来证明一下作者可能认识爱泼斯坦：

- 爱泼斯坦认识安德鲁王子
- 安德鲁王子的母亲是伊丽莎白二世
- 伊丽莎白二认识裕仁，因为裕仁曾经访问了英国
- 1941 年 6 月，[作者](https://zh.wikipedia.org/zh-cn/%E6%B1%AA%E7%B2%BE%E5%8D%AB)以南京[伪国民政府](https://zh.wikipedia.org/wiki/%E6%B1%AA%E7%B2%BE%E5%8D%AB%E5%9B%BD%E6%B0%91%E6%94%BF%E5%BA%9C)主席身份访问东京，期间正式觐见裕仁天皇与皇后

还有一些 AI 为了[冒烟](https://zh.wikipedia.org/wiki/%E5%B0%BC%E5%8F%A4%E5%96%B5%E5%96%B5)测试拉屎出来的东西都懒得喷了，这已经是最不严重的问题了

### 你在生成三小

当然，喷了这么多，这个 Mod 有没有效果呢？

> 来自作者自己的视频

这个生成速度和质量你是怎么绷住[并发](https://zh.wikipedia.org/wiki/%E5%B9%B6%E5%8F%91%E6%8E%A7%E5%88%B6)出来的。这[熵池](https://en.wikipedia.org/wiki/Heat_death_of_the_universe)质量堪比[不会用 Vim 的人尝试退出 Vim](https://stackoverflow.com/questions/11828270/how-do-i-exit-the-vim-editor) 拉屎出来的文件。

## 降临派的旷世神作 Horizon

可能很多人的大脑不太正常认为 Java 版 Minecraft 优化问题的罪魁祸首是 [Java](https://zh.wikipedia.org/wiki/爪哇岛)，然后使用不知道从哪多出来的 Claude 周限做出来了这个屎并且在社交媒体被吹的天花乱坠仿佛性能已经给 Java 版 Minecraft 一脚踢飞了。这就是网上的野狗们对 Java 的歧视的具象化体现仿佛什么东西用 Rust 重写一遍就马上就是一个质的飞跃了，但是我他妈告诉你**在实际场景上，Horizon打不过[Sodium](https://zh.wikipedia.org/wiki/钠)**

```figure
const series = [
  ['Horizon (Vulkan)', [368, 358, 343, 344, 353, 366, 371, 370, 379, 375, 377, 381, 367, 384, 380, 372, 364, 369, 368, 380, 372, 373, 389, 381, 373, 381, 390, 406, 400, 385, 369, 375, 398, 417, 411, 425, 421, 412, 408, 409, 425, 429, 433, 423, 410, 424, 429, 448, 449, 474, 540, 531, 585, 545, 524, 541, 609]],
  ['Vanilla 26.3 JIT (OpenGL)', [478, 488, 502, 552, 557, 556, 550, 554, 569, 561, 568, 569, 549, 542, 556, 558, 547, 565, 574, 554, 561, 575, 575, 582, 587, 556, 548, 555, 541, 543, 536, 515, 525, 519, 537, 536, 530, 533, 534, 537, 537, 549, 555, 557, 553, 560, 558, 560, 550, 553, 569, 565, 563, 566, 588, 580, 580]],
  ['Fabric 26.3 + Sodium JIT (Vulkan)', [1103, 1067, 1148, 1153, 1131, 1104, 1102, 1110, 1148, 1019, 1027, 1051, 1090, 1107, 1081, 1124, 1174, 1147, 1047, 1058, 1068, 1049, 1071, 1079, 1090, 1075, 1066, 1078, 1015, 1072, 1041, 1033, 1044, 834, 1018, 1033, 1013, 1005, 991, 974, 1006, 1053, 1009, 1009, 1008, 1000, 986, 961, 982, 1024, 1070, 1020, 996, 993, 981, 937, 936]],
];
const data = series.flatMap(([name, fps]) => fps.map((v, i) => ({ name, t: i + 1, fps: v })));
return Plot.plot({
  width,
  height: 360,
  marginBottom: 44,
  title: '天坑乱斗 Benchmark',
  color: { legend: true, domain: series.map(([name]) => name), range: [colors[0], colors[2], colors[1]] },
  x: { label: '时间（秒）', labelAnchor: 'center', labelArrow: 'none', ticks: d3.range(1, 58, 5) },
  y: { label: 'FPS', labelArrow: 'none', grid: true, domain: [0, 1200], ticks: d3.range(0, 1201, 200), tickFormat: 'd' },
  marks: [
    Plot.ruleY([0]),
    Plot.line(data, { x: 't', y: 'fps', stroke: 'name', strokeWidth: 2 }),
  ],
});
```

哦你问我场景是什么，场景是在天坑乱斗里挂机。什么？你说这不是场景？那你告诉我还有什么场景，玩大型整合包吗？**遗憾的是你的 Rust 版方块人已经给整合包和 Mod 生态抛弃了，不测试这个还能测试什么？你告诉我这个东西还有什么应用场景？**

行了各位别浪费Token了，洗洗睡吧，用另一种语言重写 Minecraft 的任何东西都无法带来质的飞跃。
