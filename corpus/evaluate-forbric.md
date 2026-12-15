> 本文首发于：https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59
> 
> 本站的版本为补充了上下文的版本，原始版本请前往仓库查看

Forbric是一个由哔哩哔哩上的炒作狗[RayT_RT](https://space.bilibili.com/3493130743581479)制作的文不对题的狗屎模组加载器，声称自己完成了三大模组加载器的世纪和解，大一统，在评论区获得了极高的评价，虽然这个东西就是兼容性非常狗屎但是我描述了这个问题之后作者决定给我写的小作文Closed as not planned，本文将向你讲述他到底是什么东西。

首先这是一个正宗老狗屎，堪比我声称我统一了Windows、MacOS、Linux制造了一个叫做Winacunix的作业系统，然后这个作业系统有Windows的体积和响应速度、MacOS的软件生态和游戏性能、Linux的驱动支持。集成百家之短，去其精华，取其糟粕。

现在你不可能使用这个狗屎运行任何整合包或者高级mod，可能作者许愿时候已经想到要让哪些东西一起运行了可惜并没有成功，因为作者完全低估了做这个事情的难度和施工范围，可能在订阅了Claude Max之后直接开启了`/loop`开始力大砖飞迭迭代代，最终成功制作出了这个雷霆大肥美狗屎。

笔者看到有人在https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/39 制作了一个“与此同时这是Forbric”图片

但是笔者认为这完全是因为这个图片的作者过于客气，这张图片甚至有点捧他了因为如果他能完成这三样东西的任何一样功能那他都不算失败，以下是笔者使用PowerPoint™在5普朗克时间内制作的更加准确的图片

在26.1之前，Minecraft的jar是有混淆的，然后forge和fabric分别使用[srg](https://minecraft.wiki/w/Searge)和[intermediary](https://github.com/fabricMC/intermediary)两种运行时Mapping，无论你使用Mojang或者Yarn Mapping进行开发，最后运行时都会转换为这两种运行时Mapping，运行时Mapping在不同的minor版本中保持稳定，这样模组有机会跨版本，比如1.18.1和1.18.2的Mapping就是兼容的，有这套做法极大的增加了作者在以前的版本的施法难度，但是由于Minecraft取消混淆，26.1开始forge和Fabric都不再有运行时Mapping，因为他没有Sinytra Connector的智慧来战胜运行时Mapping，所以他只能在26.1出现之后跳出来制作这个屎。

这个老猎奇东西应该算是吃到[intermediary](https://github.com/fabricMC/intermediary)或者[srg](https://minecraft.wiki/w/Searge)退网的红利了，如果有intermediary这个屎十万年之内都做不出来这个东西（的完美实现），因为你无论使用多少[大语言模型](https://zh-classical.wikipedia.org/wiki/%E5%A4%A7%E8%AA%9E%E8%A8%80%E6%A8%A1%E5%9E%8B)代币进行[力大砖飞行动](https://addyosmani.com/blog/loop-engineering/)都无法给所有用intermediary命名反射的mod进行妥善处理，所以这个东西可能在五个[地质年代](https://zh.wikipedia.org/zh-hans/%E5%9C%B0%E8%B4%A8%E5%B9%B4%E4%BB%A3)之内都不可能顺利backport到26.1以下因为以前有很多mod喜欢直接反射intermediary或者srg，他可能遭遇了一万层以上[面向对象](https://zh.wikipedia.org/zh-hans/%E9%9D%A2%E5%90%91%E5%AF%B9%E8%B1%A1%E7%A8%8B%E5%BA%8F%E8%AE%BE%E8%AE%A1)包装所以你的溜溜梅根本无法根据引用（reference）来判断，而且这个ModLoader本身没有任何跨版本架构设计，然后修复兼容性问题也是针对某一个mod的特定版本进行修补听起来就非常痛苦因为实际上你无法解决所有mod里的奇妙写法，也就是你即将不得不抛弃mod生态最肥美的1.20.1和1.21去玩这个Mojang跟风苹果使用的年份命名版本和这个发展程度堪比[海地共和国](https://zh.wikipedia.org/wiki/%E6%B5%B7%E5%9C%B0)的版本就爲了使用这个雷霆东西。

所以笔者认为，本项目的视频和[读我.妈的](https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/blob/main/README.md)以至于这个项目的名字都涉嫌了虚假宣传，虽然本项目叫Forbric听起来非常美妙，健壮性非常好，但是实际上他的兼容性完全就是一个屎，文不对题，既不能顺利执行Forge或者NeoForge的功能，也不能顺利的执行Fabric的功能，就像[朝鲜民主主义人民共和国](https://zh.wikipedia.org/zh-hans/%E6%9C%9D%E9%B2%9C%E6%B0%91%E4%B8%BB%E4%B8%BB%E4%B9%89%E4%BA%BA%E6%B0%91%E5%85%B1%E5%92%8C%E5%9B%BD)并不民主主义、也不是人民共和国一样。

然而令人蒙古的是虽然《我的世界》在26.1以上并没有混淆，但是笔者在观赏[使用患有创伤后应激障碍并且不太喜欢写缩进的大语言模型生成式预训练转换器编写的神秘代码](https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/blob/1aa478eaac3ccfd143c820ac57ab718225c4ab9c/forbric-kernel/src/main/java/net/forbric/kernel/mixin/FinalMixinApplications.java)时，还是在代码中莫名其妙发现了intermediary映射相关的代码，也许是以后打算兼容一下迷你世界然后证明萌趣的世界才受大众喜爱什么的。

> 正在GitHub上和网友汴京的作者

第一次启动[Sodium](https://zh.wikipedia.org/wiki/%E9%92%A0)（[Neo](https://www.apple.com/tw/macbook-neo/)Forge）版本我居然惊讶的发现这个NeoForge版本的Sodium想在这个mod[发射台](https://zh.wikipedia.org/wiki/%E5%8F%91%E5%B0%84%E5%8F%B0)上启动居然他妈的需要安装[Fabric API](https://modrinth.com/mod/fabric-api)，虽然我猜这大概是Sodium不认为自己运行在NeoForge了比如你成功误导了`Class.forName`什么的或者你的[polyfill](https://developer.mozilla.org/zh-CN/docs/Glossary/Polyfill)大全成功给[默认渲染器Indigo](https://wiki.fabricmc.net/drafts:rendering)[操](https://zh.wikipedia.org/wiki/%E6%80%A7%E4%BA%A4)飞了导致的，我不太理解这是什么操作逻辑但是只能[尊重](https://zh.wikipedia.org/wiki/%E5%B0%8A%E9%87%8D)一下了，于是决定安装一下FabricAPI令人蒙古的是FabricAPI里的组件都能加载失败四个，造成了加载两个mod失败四个mod的奇景。

这个现象进一步证明了我的[观点](https://zh.wikipedia.org/wiki/%E8%A7%80%E9%BB%9E_(%E5%93%B2%E5%AD%B8))，就是你永远无法打过所有mod的奇怪写法，你只能挨个修补，如果要维护多个版本那更是[地狱](https://zh.wikipedia.org/wiki/%E5%9C%B0%E7%8D%84)难度，你可能想说你可以不维护旧版本，但是你这个东西只要不维护就永远有你不知道的mod里的写法恶心你。

说起[AI开发](https://github.com/tradecatlabs/vibe-coding-cn)大伙都在骂我说实话没什么意见，但是有一个严肃的问题，就是你的Harness验收标准可能不太符合一个科学的提示词工程思想，就是你的测试标准是能进世界并且Mixin注入进去了从你不知道是[不小心还是故意的commit上来的一些文档](https://www.youtube.com/watch?v=gFx-NjTw3sM)可以看出，很显然这个验收方案只适用于渲染类mod比如Sodium，大部分mod实现的功能可能都无法验证，也就是mod运行时的问题可能需要人工或者靠受害者提交issue来找到，毕竟现在溜溜梅的视觉能力可能对这些mod是否工作正确没有任何识别方法。

[![YouTube](https://img.youtube.com/vi/gFx-NjTw3sM/hqdefault.jpg)](https://www.youtube.com/watch?v=gFx-NjTw3sM)

然后这个modloader的兼容性也是非常的诡异，在我安装了一个Modrinth定位为[Utility](https://modrinth.com/discover/mods?f=categories:utility)的Mod也就是甚至没有在《我的手艺》里添加很多新物品新方块精密机器的[ViaFabricPlus](https://modrinth.com/mod/viafabricplus)之后弹出了一个崩溃甚至让我游玩六年《我的手艺》第一次见这个诡异的弹窗大半夜给我[睾丸](https://zh.wikipedia.org/wiki/%E7%9D%BE%E4%B8%B8)吓爆一颗，导致我以前和[我老婆](https://en.touhouwiki.net/wiki/Koishi_Komeiji)平均有一颗睾丸，现在我和[我老婆](https://en.touhouwiki.net/wiki/Koishi_Komeiji)平均只有0.5颗睾丸了。

> 请注意这是一个Fabric mod弹出来的

当然笔者[喷](https://zh.wikipedia.org/wiki/%E8%B2%9D%E7%91%9E%E5%A1%94%E9%8A%80%E9%B4%BF%E9%9C%B0%E5%BD%88%E6%A7%8D)了这么多肯定会有人说我是杠精，接下来笔者给作者提供一个[解决方案](https://learn.microsoft.com/zh-cn/visualstudio/ide/solutions-and-projects-in-visual-studio?view=visualstudio)，是笔者没有消耗任何token使用[大脑](https://zh.wikipedia.org/wiki/%E5%A4%A7%E8%84%91)想出来的。

对于反射intermediary/srg笔者认为可以通过给所有反射相关的API（例如getMethod，getField）在加载类过程中使用ASM [Transformer](https://zh.wikipedia.org/wiki/%E5%8F%98%E5%BD%A2%E9%87%91%E5%88%9A%E7%94%B5%E5%BD%B1%E7%B3%BB%E5%88%97)进行[劫持](https://zh.wikipedia.org/wiki/%E5%8A%AB%E6%9C%BA)到你自己的API（例如`ForbricReflection.getMethod()`），这样他输入的就是最终拼接的引用，这样你可以不用任何[启发式分析](https://zh.wikipedia.org/wiki/%E6%A8%A1%E6%8B%9F%E9%80%80%E7%81%AB)就可以backport你的力作到1.20.1这样的肥美版本了，还可以节省你的[Claude Max](https://claude.ai/new#settings/billing)订阅代币。

当然对于奇妙写法的处理笔者也没有启发式分析以外的方案，除非你直接研发一个接入[OpenAI兼容API](https://ai.google.dev/gemini-api/docs/openai?hl=zh-tw)就可以让溜溜梅来自动操[字节码](https://zh.wikipedia.org/zh-hans/%E5%AD%97%E8%8A%82%E7%A0%81)运行时修复冲突，所以这大概是无解的，这个项目大概在家用显卡推理[DeepSeek 671B](https://ollama.com/library/deepseek-r1:671b)速度达到350tps来修复字节码之前都不能[上桌](https://baike.baidu.com/item/%E4%B8%8A%E6%A1%8C/65427432)生产环境，也就是大概无法完美运行任何整合包，笔者建议直接去寻找最适合你的用户群体，只要Mod协议的CustomPayload工作正常能在服务器里游玩就行了的用户群体，也就是那些想在整合包服务器里开挂的神经病们，这样你就可以在NeoForge整合包服务器里开[LiquidBounce](https://liquidbounce.net/)了，毕竟外挂是最不吃ModLoader特性的，只靠Mixin来挂载hook。

什么？你的modloader连LiquidBounce都加载不了。？那没事了。！

> 然而你点击了继续启动还是会崩溃因为其实他会在加载Fabric Kotlin Language决定崩溃一下

你就缝吧，三个[事件巴士](https://help.aliyun.com/zh/eventbridge/user-guide/event-bus-eventbus)一点都不累，大Max猛蹬，大token猛烧，给GitHub上灌输更多狗屎。
