Axolotl Launcher（也叫[美西螈](https://zh.minecraft.wiki/w/%E7%BE%8E%E8%A5%BF%E8%9E%88)发射台）是一个被捧为PCL平替的我的世界发射台。自称"你的最后一款启动器"。

在PCL坠毁之后迎来的泼天的流量，很多PCL难民涌入了这个看上去很酷的发射台，笔者也下载来体验了一下，但是很显然，笔者认为他并不打算平替PCL，他打算平替你的操作系统和浏览器因为这发射台过于猎奇。

## 初见端倪

从下载开始就有点初见端倪，笔者进入了此软件的网站之后点击了窗户系统下载，浏览器底下立刻开始下载一个叫 `Axolotl_Launcher_1.10.0_x64-en-setup.exe`™ 的东西，高达 73.3 MiB，笔者感到蒙古，为什么他妈的一个发射台需要一个[安装程序](https://zh.wikipedia.org/wiki/安装程序)。

> 别他妈逗我笑

于是笔者回去仔细寻找了一下，终于在Github找到了一个 portable 版本，令人感动，也就是如果你不知道Github，你可能一辈子无法获得一个 portable 版本。

当解压之后笔者感到更加蒙古了，这款发射台体重高达 148 MiB，156,047,360 字节。

笔者认为这个东西的[便携](https://zh.wikipedia.org/wiki/便携软件)程度大概与一台[台式计算机](https://zh.wikipedia.org/wiki/台式电脑)旗鼓相当。他的同行PCL和HMCL的体积都不超过10MiB，属实令人蒙古。

## 两万五千里的新手引导

在打开启动器之后马上弹出了一个38步的**Interactive**新手教程，因为他会引导你去点击这些东西你需要真的跟着做。

笔者玩了六年《我的手艺》从来不知道自己需要在发射台里自定义一个[仪表盘](https://zh.wikipedia.org/wiki/仪表板)。并且这个界面的遮罩疑似也是有点烂了，笔者暂时怀疑作者可能从来没有使用过自己的东西。

我很难相信这个长度堪比[长征](https://zh.wikipedia.org/wiki/长征)的新手教程的受众群体是什么，也许这些人类可以基本的使用计算机但是不太知道自己在做什么。

在您通关了这个新手引导之后，您终于可以使用启动器了。

令人[蒙古](https://zh.wikipedia.org/wiki/%E8%92%99%E5%8F%A4%E5%9B%BD)的是这个主页上有一句非常文艺的标语，笔者不太理解这句话想表达什么。

可能是在关心广大《我的手艺》玩家的[睡眠质量](https://zh.wikipedia.org/wiki/失眠)。

然后主页上有一个[日历](https://zh.wikipedia.org/wiki/黄历)，一个游玩洞察，一个每日小挑战，一个 Minecraft 新闻，以及四个空白的大逼，但是在你添加一个账户之前，主页上并没有一个显眼的启动游戏按钮，笔者认为这属于一种非常高级的设计哲学，发射台的主页不应该用来发射。

其实笔者还是有点感动的，这款发射台居然需要登录一个正版账户才能使用离线登录。但是为了防止这是顶级智斗堪比钟离假死，笔者前往仓库搜索了一下字符串，发现了一个奇妙的东西叫做[anti_piracy.rs™](https://github.com/Axolotl-Launcher/Axolotl/blob/3b4cf7a8a908e2189310af24e33f361608e0621e/packages/app-lib/src/api/anti_piracy.rs)，反被盗。锈蚀。

他通过时区来检测位于中国大陆的计算机，如果是中国大陆用户你将可以免正版账户游玩《当个创世神》。

~~最令人蒙古的是名单里还有一个`Asia/Beijing`和`PRC`，笔者不认为有任何计算机会报告这个时区。所有计算机水平超过香蕉的人类都知道，中国大陆的标准时区叫`Asia/Shanghai`。笔者虽然位于北京但是仍然不知道是哪台电脑会报告自己处于北京时区，也许是需要等到北京特别行政区建立。~~

经过评论区勘误，实际上有一些政企级定制系统会有`Asia/Beijing`时区，笔者认为这款启动器的可能非常高级，是一款政企级启动器。

很显然，由于笔者需要在计算机上使用[开源程度追赶PCL的Claude Code编程助手](https://github.com/anthropics/claude-code)，所以为了躲避[Anthropic PBC](https://www.anthropic.com/)的中国人检测不得不将自己的计算机时区改为了`Asia/Taipei`并且使用繁體中文和臺灣腔和Claude对话以假装自己来自中国的台湾地区，不幸被启动器识别为了高贵的洋大人需要登录一个正版账户才能进行游戏。

右侧账号栏的"收起边栏"按钮直接叠在了内容区域的滚动条上，两个东西挤在同一列布局里互相操。！

## 登录

坏处说完了，好处是，这个发射台登录微软账号时候居然会拉起一个自己的浏览器窗口！！！

众所周知[KAMUCL](https://cubk.cn/articles/evaluate-kamucl)虽然自带一整个Chromium但是要求你手动打开外置浏览器登录，相比之下美西螈发射台至少知道怎么利用自己重达300KG的Blink、V8、Skia、Angle。

很显然这个启动器的登录流程不会检测oauth url opened，笔者登录了三次才登录成功，前两次被送到了这个通常不会显示的页面这个启动器并没有成功从url里抓取我的oauth code。

## 启动器里有大傻逼

然后笔者在设置侧边栏里看到了一个选项，叫做AI功能™

笔者点进去之后陷入了长时间的沉默。

很显然这是另一个电子垃圾[Cherry Studio](https://github.com/CherryHQ/cherry-studio)（这个东西的垃圾程度甚至可以单独写一篇文章骂他）的复刻版笔者不知道这两个东西有什么关联但是笔者认为可能是一个父亲和儿子的关系虽然父亲也是个残疾人。

> Cherry Studio

### 启动器里居然他妈有一个Code Agent类似物

我他妈真的服了，这个启动器里有一个Code Agent/Harness类似物可以在你配置AI之后让溜溜梅帮助你翻译模组里的字符串。

此功能可以和[AutoMods](https://automods.cn/)竞选一下2026年笔者我的Most Useless AI Tools大奖了。

### 启动器有Blockbench

笔者以为内置一个 Cherry Studio 已经是这个发射台的极限了，笔者格局小了。

这个发射台里还内置了一个 [Blockbench](https://www.blockbench.net/)，也就是如果你想甚至可以在这个发射台里做个[杨树莓](https://modrinth.com/mod/yes-steve-model)模型什么的。

### 启动器里有种子地图

### 启动器里还有一个命令生成器

笔者认为这个启动器完美继承了当代国产手机app的all-in-one特色我建议作者下一步给启动器里添加贷款和短视频

最好再来个支付钱包优惠券什么的。

再搞个小程序生态就更完美了。

## 安装游戏

当你点击创建一个新的游戏实例时（这可不容易笔者找了三分钟才找到在哪创建实例）就看看惊喜的发现

加载器列表里有 [Fabric](https://fabricmc.net/)、[NeoForge](https://neoforged.net/)、[Forge](https://files.minecraftforge.net/)、[Quilt](https://quiltmc.org/)、[OptiFine](https://optifine.net/)、[Cleanroom](https://cleanroommc.com/)、[LiteLoader](https://www.liteloader.com/)、[Legacy Fabric](https://legacyfabric.net/)、[Babric](https://github.com/babric)，一共低至九个，唯一的遗憾是没有[Forbric](https://cubk.cn/articles/evaluate-forbric)。

然后笔者选择安装 1.20.1-Forge 47.4.28，发射台正在解析加载器了一会之后弹出了

我操。！找不到Java17。！

当然，忘记介绍一下笔者的专业了，笔者是一个JVM Researcher、Java Reverse Engineer、Bukkit Plugin Developer。

那么笔者的计算机有多少个Java安装呢？让笔者打开everything搜索一下。

笔者的计算机上有低至244个Java安装，其中41个为jdk 17。

其中很多是通过MSI安装的，也有很多是通过包管理器安装的，很显然这个老牧师东西一个都找不到。这么多功能的发射台没有找到Java这个功能。笔者认为这个Java检测成功的概率，大概和[美西螈](https://zh.wikipedia.org/wiki/墨西哥钝口螈)眨眼的次数相当，毕竟美西螈没有眼睑。

当然它很贴心的提供了下载Java™按钮，点一下之后他就会下载一个高达`86.94` MiB的狗屎解压出一个Microshit JDK17.

于是笔者电脑里即将拥有245个Java。

然后这个下载界面好像也挺绝望，看上去类似使用狗屁通重制之后的一些最老最冷BT或者ED2K下载器的界面。

然后不知道为什么他的实例还标注为local难道还有cloud？笔者懒得看了，懂的小伙伴可以给我解释一下。

## 启动体验

很幸运，他居然可以启动游戏。然后他有一个日志查看器功能，这可能是个不错的功能尤其是对于开发者。

然后他连这个非常简单且实用的功能都做不明白，首先就是他不具备一个Ctrl+F搜索，如果你要搜索你需要点击上方的搜索日志栏才能搜索。

然后他的着色系统也很诡异他不会根据消息颜色着色而是他妈的根据关键字来着色，也就是你在聊天栏里发一个build failed也许他也会变成红的。

然后就是这个控制台的性能甚至低于conhost只要Exception一多就会带着整个窗口一起卡。

然后他他妈居然不能正确解析颜色代码的编码。我真的他妈的服了，到底是谁在喜欢这种猎奇东西。

笔者建议作者把 AI 功能、皮肤编辑器、种子地图和命令生成器拆出去单独发布四个**网站**，这样你可以获得四倍的 GitHub star。
