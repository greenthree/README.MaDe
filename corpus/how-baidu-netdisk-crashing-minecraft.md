如果你在玩[合成天下](https://www.minecraft.net/)时候点击任何打开某个文件夹按钮会崩端或者打不开或者未响应，那么很有可能是[百度网盘](https://pan.baidu.com/)这个死老冯东西干的。

因为[李彦宏](https://zh.wikipedia.org/wiki/%E6%9D%8E%E5%BD%A6%E5%AE%8F)的老母死了，他的百度网盘[Shell](https://en.wikipedia.org/wiki/Shell_plc)扩展在`Blaze3D.openUrl`调用时候他注册的[Windows Shell扩展](https://learn.microsoft.com/en-us/windows/win32/shell/shell-exts)会[注入](https://zh.wikipedia.org/wiki/%E6%B3%A8%E5%B0%84%E6%AD%BB%E5%88%91)进游戏并导致你的游戏莫名其妙死掉。

> 作案现场

很显然就像李彦宏和[达里奥·阿莫代伊](https://zh.wikipedia.org/wiki/%E8%BE%BE%E9%87%8C%E5%A5%A5%C2%B7%E9%98%BF%E8%8E%AB%E4%BB%A3%E4%BC%8A)性交时候没有戴[保险套](https://zh.wikipedia.org/wiki/%E5%AE%89%E5%85%A8%E5%A5%97)一样[李彦宏的走狗](https://zh.wikipedia.org/wiki/%E7%99%BE%E5%BA%A6)没有任何保险意识。

这个司凤[DLL](https://en.wikipedia.org/wiki/Dynamic-link_library)决定在[`DllMain`](https://learn.microsoft.com/en-us/windows/win32/dlls/dllmain)里**同步**创建了一个和百度网盘主进程通讯的[消息窗口](https://learn.microsoft.com/en-us/windows/win32/winmsg/window-features#message-only-windows)，但是如果你不想成为李彦宏的[孙子](https://zh.wikipedia.org/wiki/孙武)没有开启百度网盘开机自启的话他在十万个[宇宙寿命](https://zh.wikipedia.org/wiki/热寂)内都无法连接到百度网盘主进程然后他就一辈子死在这了连带你的游戏一起死了。

> https://learn.microsoft.com/en-us/windows/win32/dlls/dynamic-link-library-best-practices

这个通讯消息窗口有什么用笔者暂时[蒙古](https://zh.wikipedia.org/wiki/%E8%92%99%E5%8F%A4%E5%9B%BD)，因为笔者没有看到任何真实渲染的东西。

解决方案：

- 在启动游戏时候打开[System Informer](https://github.com/winsiderss/systeminformer)或者[Process Hacker 2](https://processhacker.sourceforge.io/)让他欺软怕硬，因为只要这个进程存在他就不会作妖
- 让百度网盘滚出你的电脑

我的天啊！并不是完全没有任何安全检查，他居然有一个timeout，只要主窗口**15分钟**（900,000ms）没有响应他就会跳过等待通讯！所以你只要等待15分钟你的游戏就恢复正常了！
