# 语料切片 03：GitHub 原生发声、README、Release Notes 与评论区交叉印证库

> **采集范围**：`github.com/cubk1` 个人主页、全部公开仓库 README/Release Notes/中文 Commit Messages、博客挂载 Giscus 讨论区（`cubk1/cubk1/discussions` 全部 66 帖扫描）、跨仓公开 Issues/PRs 发言，以及关联组织 `StylesFoundation`、`OpenYSM`、`Fl0wowP4rty`、`DionaMC` 经提交历史核验的公开文档与发言。
> **采集方式**：GitHub 公开 REST API + `raw.githubusercontent.com` + 公开 Discussions HTML 实采（零反爬/登录墙绕过），**100% 保留原始字句、标点、错别字与 Markdown 梗超链接，严禁改写或二手转述**。
> **下游统计防污染规则（极其重要）**：本文件严格区分 **Tier-1（100% 实名 `cubk1` 账号亲笔）** 与 **Tier-2（`OpenYSM` 组织共用马甲 `NoSteveModel` / 多人协作对照）**，且已将所有评论中引用他人的 `>` 块彻底剥离。`@cubk-dim-1/2/3` 做词频/句长/标点量化统计时**仅计入 Tier-1 亲笔正文**。

## 〇、采集总览与作者归属核验表

- **Tier-1（100% 确认 `cubk1` 亲笔）实采规模**：
  - GitHub 个人简介（Bio）+ **16 篇**实锤亲笔 README/文档（纯汉字 **782** 字）
  - Release Notes **8 版**（`b-launcher` 全 7 版 + `laomushi-tts` 1 版）+ 亲笔中文 Commit Messages 采样（5 仓库）
  - 博客 Giscus 评论区（`cubk1/cubk1/discussions`）：扫描全站 **66 篇**讨论，命中 **`cubk1` 亲自回复 18 篇 / 39 条**（纯非引用汉字 **1134** 字）
  - 跨仓库实名发帖 Issue **5 篇**（含 `Minecraft-Forbric-mod-loader#59` 长篇测评原帖 **2061** 汉字）
  - 跨仓库实名 Issue/PR 评论 **46 条**（其中维护者直球回复 20 条 + Forbric 实战对线 26 条；纯非引用汉字 **1389** 字）
  - **Tier-1 合计纯非引用中文原文字数**：**5408** 汉字（含中英混排原始字符数远高于此）
- **Tier-2（`OpenYSM` 组织共用马甲 `NoSteveModel` 对照仓）**：收录 4 篇核心文档（含 `OpenYSM/OpenYSM` 告别宣言、`YSMParser` 中文 README、`YSM-Report/REPORT.md` 关键段落）+ 8 条 `NoSteveModel` 代表性中文回复。
- **已通过 Commit 历史核验并排除的非 `cubk1` 组织文档（防下游误采污染）**：
  - `DionaMC/PluginHooker`（30 commits 全部为 `Loyisa`(28) 与 `1zun4`(2)，非 `cubk1` 撰写）
  - `DionaMC/intelligent-guys-list`（唯一 commit 作者为 `JogasakiNoa`，非 `cubk1` 撰写）
  - `Fl0wowP4rty/OpenHanabi3.1`（README 署名 `author. BlackFaithfully`）
  - `cubk1/b-launcher` 最近 50 条 commits 中 46 条为联合作者 `Loyisa` 提交，故仅取 `cubk1` 本人发布的 Releases 与 `user.login == cubk1` 的 Issue/PR 回复及 README 主段。

### 实采条目总索引

| 编号 | 来源 / 标题 | URL | 时间 | 体裁 | 原始字符 / 汉字 | 纯度分级 |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| P00 | GitHub Profile Bio (`cubk1`) | https://github.com/cubk1 | 2026-12 | 个人简介（英文玩梗） | 97 / 0 | Tier-1 |
| R01 | cubk1/cubk1 (Profile README) | https://github.com/cubk1/cubk1/blob/main/README.md | 2026-10-29 | Profile 自述 | 65 / 10 | Tier-1 |
| R02 | cubk1/b-launcher | https://github.com/cubk1/b-launcher/blob/master/README.md | 2026-12-14 | 工具项目 README（中文主段） | 2157 / 73 | Tier-1 |
| R03 | cubk1/b-launcher (docs/index.md) | https://github.com/cubk1/b-launcher/blob/master/docs/index.md | 2026-12-14 | 工具文档首页 | 187 / 25 | Tier-1 |
| R04 | cubk1/b-music | https://github.com/cubk1/b-music/blob/master/README.md | 2026-12-15 | 工具项目 README | 668 / 17 | Tier-1 |
| R05 | cubk1/laomushi-tts | https://github.com/cubk1/laomushi-tts/blob/master/README.md | 2026-09-17 | 整活工具 README | 391 / 54 | Tier-1 |
| R06 | cubk1/OpenAJS | https://github.com/cubk1/OpenAJS/blob/master/README.md | 2026-06-07 | 逆向项目 README | 111 / 39 | Tier-1 |
| R07 | cubk1/IRCBase | https://github.com/cubk1/IRCBase/blob/master/README.md | 2024-05-29 | 开发框架 README | 847 / 233 | Tier-1 |
| R08 | cubk1/LiteInvoke | https://github.com/cubk1/LiteInvoke/blob/master/README.md | 2024-04-16 | 工具类 README（中英双语） | 722 / 115 | Tier-1 |
| R09 | cubk1/Skidcraft | https://github.com/cubk1/Skidcraft/blob/master/README.md | 2023-12-08 | 整活 README | 390 / 54 | Tier-1 |
| R10 | cubk1/vapev3-opensource | https://github.com/cubk1/vapev3-opensource/blob/master/README.md | 2024-01-15 | 逆向开源 README（英文） | 159 / 0 | Tier-1 |
| R11 | cubk1/ThumbsWriter | https://github.com/cubk1/ThumbsWriter/blob/main/README.md | 2026-03-22 | 小工具 README（英文） | 365 / 0 | Tier-1 |
| R12 | StylesFoundation/OpenZKM | https://github.com/StylesFoundation/OpenZKM/blob/master/README.md | 2026-10-30 | 组织逆向 README（7/10 commits cubk1） | 511 / 101 | Tier-1 |
| R13 | StylesFoundation/Moon | https://github.com/StylesFoundation/Moon/blob/master/README.md | 2026-10-31 | 组织逆向 README（4/4 cubk1） | 323 / 0 | Tier-1 |
| R14 | StylesFoundation/Novoline-unlicensed | https://github.com/StylesFoundation/Novoline-unlicensed/blob/main/README.md | 2026-11-05 | 组织逆向 README（2/2 cubk1） | 156 / 0 | Tier-1 |
| R15 | Fl0wowP4rty/phantom-shield-http-wrapper | https://github.com/Fl0wowP4rty/phantom-shield-http-wrapper/blob/master/README.md | 2024-05-31 | 组织工具 README（4/4 cubk） | 537 / 61 | Tier-1 |
| R16 | DionaMC/Intave12 | https://github.com/DionaMC/Intave12/blob/main/README.md | 2026-01-31 | 组织逆向 README（3/3 cubk1） | 73 / 0 | Tier-1 |
| REL | `b-launcher` (7版) + `laomushi-tts` (1版) Releases | https://github.com/cubk1/b-launcher/releases | 2026-10~11 | Release Notes | 54 / 15 | Tier-1 |
| D01~D18 | `cubk1/cubk1/discussions`（博客全站 Giscus 回复，18 帖 / 39 条） | https://github.com/cubk1/cubk1/discussions | 2026-07~12 | 博客读者互动/答疑/闲聊 | 1741 / 1134 | Tier-1 |
| I01 | `reqable-app#2197` [feature] 允许重写使用ws://或wss:// URL | https://github.com/reqable/reqable-app/issues/2197 | 2025-11-25 | Feature Request | 59 / 37 | Tier-1 |
| I02 | `opai-client/blue-archive-halo#2` 此代码已经被另一个搞笑客户端抄袭 | https://github.com/opai-client/blue-archive-halo/issues/2 | 2025-01-29 | 挂抄袭吐槽 Issue | 234 / 5 | Tier-1 |
| I03 | `Grim#1745` & `Grim#1508` 误报反馈（英文技术报告对照） | https://github.com/GrimAnticheat/Grim/issues/1745 | 2024-05~09 | 英文 Bug Report | 747 / 0 | Tier-1 |
| M01~M20 | 自有仓库维护者 Issue/PR 回复（`b-launcher` 10 / `qoder2api` 7 / 其余 3） | https://github.com/cubk1/b-launcher/issues | 2024-12~2026-11 | 开源维护者直球回复 | 635 / 406 | Tier-1 |
| F00 | `Minecraft-Forbric-mod-loader#59` 《测评和反馈》主楼全文 | https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59 | 2026-10-04 | 硬核技术锐评长文（Issue 版） | 5983 / 2061 | Tier-1 |
| F01~F26 | Forbric 评论区全量对线与跟进（`Ray-T-r#59` 25 条 + `Wgpy66#38` 1 条） | https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59 | 2026-10-04~15 | 高能技术对线/吐槽/反杀 | 1905 / 983 | Tier-1 |
| O01 | `OpenYSM/.github` 组织主页公告 | https://github.com/OpenYSM/.github/blob/main/profile/README.md | 2026-05-06 | 组织公告 | 291 / 55 | Tier-2 |
| O02 | `OpenYSM/OpenYSM` README（`Farewell thoughts` 告别宣言） | https://github.com/OpenYSM/OpenYSM/blob/1.20.1-forge/README.md | 2026-08-02 | 开源事件声明/锐评 | 2505 / 1073 | Tier-2 |
| O03 | `OpenYSM/YSMParser` README（中文总览/FAQ/鸣谢） | https://github.com/OpenYSM/YSMParser/blob/main/README.md | 2026-09~12 | 工具说明 + 讽刺鸣谢 | 8592 / 810 | Tier-2 |
| O04 | `OpenYSM/YSM-Report/REPORT.md`（节选：摘要/引言/研究成果） | https://github.com/OpenYSM/YSM-Report/blob/main/REPORT.md | 2026-05-04 | 正式逆向技术报告 | 24209 / 7471 | Tier-2 |
| O05 | `OpenYSM` 马甲号 `NoSteveModel` Issue 中文发言（精选 8 条） | https://github.com/OpenYSM/YSMParser/issues | 2026-05 | 组织维护者答疑/观点 | 1322 / 1007 | Tier-2 |

---
## 一、[Tier-1] GitHub Profile 与个人/实锤组织仓库 README 原文

### P00. GitHub 账号信息与 Bio
- URL: https://github.com/cubk1
- 账号创建时间：`2020-12-17` | 地点：`Beijing, PRC` | 博客：`https://cubk.cn` | 公开仓库数：21 | Followers：444
- **Bio 原文**（恶搞 Drake *God's Plan* 歌词，自嘲 Vibe Coding）：
```text
She thinks I'm a real SWE I tell her only partly, I only code with Claude and with Cursor I'm sorry
```

### R01. cubk1/cubk1 (Profile README)
- URL: https://github.com/cubk1/cubk1/blob/main/README.md | 最近更新: `2026-10-29` | 体裁: Profile 自述 | 字数: 65 字符 / 10 汉字
````markdown
你可以在 [https://cubk.cn/articles](https://cubk.cn/articles) 阅读雅文全集。
````

### R02. cubk1/b-launcher
- URL: https://github.com/cubk1/b-launcher/blob/master/README.md | 最近更新: `2026-12-14` | 体裁: 工具项目 README（中文主段） | 字数: 2157 字符 / 73 汉字
````markdown
<img src="assets/images/logo.svg" width="100" alt="logo" />

## B Launcher™

轻量 Minecraft 启动器，使用纯C++开发

QQ交流群：858714745

## 构建与安装

```bash
pip install fonttools
scoop install upx

cmake -S . -B build -G "Visual Studio 17 2022" -A x64
cmake --build build --config Release
cmake --build build --config MinSizeRel

# For Linux distribution packages, use the shared libraries of the system and turn off the update check:
cmake -S . -B build -G Ninja -DBLB_SYSTEM_LIBS=ON -DBLB_UPDATE_CHECK=OFF

# For NixOS:
nix run github:cubk1/b-launcher
# or add the github:cubk1/b-launcher flake and put b-launcher.packages.${system}.default in your package list.
# The launcher finds Java in JAVA_HOME and PATH, for example environment.systemPackages = [ pkgs.jdk21 ].
# To give more JDKs to the launcher, use .override { jdks = [ pkgs.jdk8 pkgs.jdk21 ]; } on the package.
# The wrapper puts them in PATH of the launcher, before the PATH of the system.
# additionalLibs and additionalPrograms in .override add libraries and programs for the game.
# The launcher uses the Java version that the game needs.
# With programs.nix-ld.enable = true, the launcher can also download Java.
# Feature switches in .override:
#   textToSpeechSupport (default true on Linux): flite for the narrator of the game.
#   gamemodeSupport (default false): gamemoderun for the wrapper setting of an instance. It also
#     needs programs.gamemode.enable = true. For example .override { gamemodeSupport = true; }.

# For macOS (aarch64-darwin): the same flake builds bin/b-launcher and "Applications/B Launcher.app".
# The jdks and additionalPrograms of .override work as on NixOS. textToSpeechSupport and
# gamemodeSupport are for Linux only, and additionalLibs has no effect.
nix run github:cubk1/b-launcher
```

## Unix数据目录

Linux和macOS将配置、账户写入`$XDG_DATA_HOME/b-launcher/`，默认路径为`~/.local/share/b-launcher/`。`XDG_DATA_HOME`必须是绝对路径。首次读取时会迁移旧目录中的配置和账户。

## AI用量

由 [agent-usage](https://github.com/1zun4/agent-usage) 统计：

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/ai-usage-dark.svg">
  <img alt="B Launcher 用到的 AI 模型和花费" src=".github/ai-usage-light.svg">
</picture>
````

### R03. cubk1/b-launcher (docs/index.md)
- URL: https://github.com/cubk1/b-launcher/blob/master/docs/index.md | 最近更新: `2026-12-14` | 体裁: 工具文档首页 | 字数: 187 字符 / 25 汉字
````markdown
# 介绍

B Launcher 是一个轻量的 Minecraft 启动器，使用纯 C++ 开发，支持 Windows、Linux 和 macOS。

- [下载最新版本](https://github.com/cubk1/b-launcher/releases/latest)
- [GitHub](https://github.com/cubk1/b-launcher)
````

### R04. cubk1/b-music
- URL: https://github.com/cubk1/b-music/blob/master/README.md | 最近更新: `2026-12-15` | 体裁: 工具项目 README | 字数: 668 字符 / 17 汉字
````markdown
## B Music

轻量音乐播放器

<a href="https://cubk1.github.io/b-music/ai-usage/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cubk1.github.io/b-music/ai-usage-dark.svg">
    <img alt="B Music 使用的 AI 模型和费用" src="https://cubk1.github.io/b-music/ai-usage-light.svg">
  </picture>
</a>

## 构建

```bash
pip install fonttools
```

### For VS2022

```bash
cmake -S . -B build -G "Visual Studio 17 2022" -A x64
cmake --build build --config Release
cmake --build build --config MinSizeRel
```

### For VS2026

```bash
cmake -S . -B build -G "Visual Studio 18 2026" -A x64
cmake --build build --config Release
cmake --build build --config MinSizeRel
```
````

### R05. cubk1/laomushi-tts
- URL: https://github.com/cubk1/laomushi-tts/blob/master/README.md | 最近更新: `2026-09-17` | 体裁: 整活工具 README | 字数: 391 字符 / 54 汉字
````markdown
# 老牧师口音GPT-SoVITS生成器

- 前往[Releases](https://github.com/cubk1/laomushi-tts/releases)下载两个文件
    * `laomushi-e20.ckpt`
    * `laomushi_v2_e16.pth`
- 放置这两个文件到`weights`文件夹
- 安装[GPT-SoVITS](https://huggingface.co/lj1995/GPT-SoVITS-windows-package)
- 设置环境变量：`set GSV_HOME=GPT-SoVITS路径`
- 使用GPT-SoVITS中的venv运行main.py

```bash
GPT-SoVITS\venv\Scripts\python.exe main.py
```

输出音频保存在本目录 `tts_out/` 下。
````

### R06. cubk1/OpenAJS
- URL: https://github.com/cubk1/OpenAJS/blob/master/README.md | 最近更新: `2026-06-07` | 体裁: 逆向项目 README | 字数: 111 字符 / 39 汉字
````markdown
# Open Aijiasu

![1](images/ui.png)

重新实现爱加速客户端在纯Java

## 功能

- FV协议连接实现
- 转Socks5
- 注册、登录、获取服务器列表、查看通知等
- 简单UI
````

### R07. cubk1/IRCBase
- URL: https://github.com/cubk1/IRCBase/blob/master/README.md | 最近更新: `2024-05-29` | 体裁: 开发框架 README | 字数: 847 字符 / 233 汉字
````markdown
# IRC Base

IRCBase 是一个基于Java和SmartSocket的我的世界Mod IRC框架，项目包括客户端(client)、服务器(server)和通用(common)三个部分，支持多种消息类型和自定义包处理。

## TODO

- 实现指令系统
- 实现权限系统

## 特性

- 支持同步游戏中用户名（你可以在游戏中看到其他用户）
- 使用SmartSocket进行通信
- 支持List, Map, Set等合集序列化发送

## 构建

- clone本项目
- 导入IntelliJ IDEA，打开Maven菜单，点击IRCBase(root) -> Lifecycle -> package
- 复制`client/target/client-1.0-SNAPSHOT.jar`到你的客户端依赖
- 在你的客户端中初始化IRC

## 使用（客户端）

初始化IRCTransport（参数为你的服务器ip，端口，事件处理器）

你可以查看[IRCTest.java](client/src/test/java/IRCTest.java)，包含基本用例

一些其他示例：

### 判断是否为客户端用户

```java
ircTransport.isUser(entity.getName())
```

### 获取客户端用户名

```java
ircTransport.getName(entity.getName())
```

## 使用（服务端）

你可以在[IRCServer.java 源代码](server/src/main/java/us/cubk/irc/server/IRCServer.java)中修改端口（默认为`8888`）

构建之后查看`server/target/server-1.0-SNAPSHOT.jar`，使用命令`java -jar server-1.0-SNAPSHOT.jar`在你的服务器上启动服务端即可
````

### R08. cubk1/LiteInvoke
- URL: https://github.com/cubk1/LiteInvoke/blob/master/README.md | 最近更新: `2024-04-16` | 体裁: 工具类 README（中英双语） | 字数: 722 字符 / 115 汉字
````markdown
# LiteInvoke (ENGLISH)

LiteInvoke is a easy to use dependency injection utility designed to address the development experience issues caused by sacrificing direct access to some singleton objects (such as KillAura, ModuleManager, etc.) in order to improve "code quality" in more and more projects.

## Installation

This project is very simple, consisting of only one Class. You just need to copy it into your project.

## Example

You can find examples in the `test` directory in the `src` folder.


# LiteInvoke (CHINESE)

LiteInvoke是一个简单易用且愚蠢的轻量级依赖注入实用工具类，旨在解决越来越多的项目为了提高 "代码质量" 而牺牲直接访问一些单实例对象（例如 KillAura、ModuleManager 等）带来的开发体验问题。

## 安装

这个项目很愚蠢，只有一个 Class，你只需要将它复制到你的项目中即可。

## 示例

你可以在 `src` 文件夹中的 `test` 目录中找到示例。
````

### R09. cubk1/Skidcraft
- URL: https://github.com/cubk1/Skidcraft/blob/master/README.md | 最近更新: `2023-12-08` | 体裁: 整活 README | 字数: 390 字符 / 54 汉字
````markdown
<h1 align="center">Skidcraft</h1>
<h4 align="center">下世代国产自主知识产权宏内核跨平台混合边缘计算并行加速编译优化Minecraft 1.5.2乾坤辅助</h4>

## 创建工作空间
### IDEA
```
.\gradlew idea
```

## Credits

[WebSocketToSocket](https://github.com/Dimples-1337/WebSocketToSocket) 让你能连接进4399我的世界网页版 By [Dimples-1337](https://github.com/Dimples-1337)

[Exeter](https://github.com/The-Gopro336-Archive/Exeter-1.12.2) ClickGUI By Friendly
````

### R10. cubk1/vapev3-opensource
- URL: https://github.com/cubk1/vapev3-opensource/blob/master/README.md | 最近更新: `2024-01-15` | 体裁: 逆向开源 README（英文） | 字数: 159 字符 / 0 汉字
````markdown
# VapeV3
#clientshutdown

Font Renderer is deleted due to it made by my friend, Please add new one by you self.

VapeV4.11 source release soon :)

![](img.png)
````

### R11. cubk1/ThumbsWriter
- URL: https://github.com/cubk1/ThumbsWriter/blob/main/README.md | 最近更新: `2026-03-22` | 体裁: 小工具 README（英文） | 字数: 365 字符 / 0 汉字
````markdown
# ThumbsWriter

Make JPEG thumbnail show a different image, Inspired by https://seiga.nicovideo.jp/seiga/im6421832

![9d3e9d4a0f95c468bb40bb98accb6a17](https://github.com/user-attachments/assets/63b0f73f-1d57-413c-8461-c01d4ea4ca98)

<img width="617" height="1229" alt="image" src="https://github.com/user-attachments/assets/e3e0aba1-a734-48a6-8f2f-4998cbb957bc" />
````

### R12. StylesFoundation/OpenZKM
- URL: https://github.com/StylesFoundation/OpenZKM/blob/master/README.md | 最近更新: `2026-10-30` | 体裁: 组织逆向 README（7/10 commits cubk1） | 字数: 511 字符 / 101 汉字
````markdown
<div align="center">
  <img src="https://zkm.cubk.cn/logo.png" alt="logo"/>
  <h2>OpenZKM</h2>
  <p>Zelix Klass Master 反编译重建</p>
</div>

本项目为反编译并重建之后的[Zelix Klass Master](https://www.zelix.com/klassmaster/index.html)源代码，最初在2025年9月完成，近期将版本升级到了`27.0.0`，现在公布。

源码有多处修改，多为移除暗桩、验证或者一些定制，定制可以通过修改`Options.ENABLE_PATCHES`参数禁用。

备用下载源：https://zkm.cubk.cn/download

## 链接

- [研究文章](https://cubk.cn/articles/obliterating-zelix-klass-master)
- [在线使用ZKM 27.0.0](https://zkm.cubk.cn/)

## 联系

- 如果有任何问题，请联系`cubk80@gmail.com`
````

### R13. StylesFoundation/Moon
- URL: https://github.com/StylesFoundation/Moon/blob/master/README.md | 最近更新: `2026-10-31` | 体裁: 组织逆向 README（4/4 cubk1） | 字数: 323 字符 / 0 汉字
````markdown
## Moon 4.0

![1](https://cubk.cn/posts/reversing-moon-client-4-0/images/25.webp)

Reverse engineering Moon 4.0 (eclipse ready)

Now being public for certain non-subjective reasons

## Write-up

- https://cubk.cn/articles/reversing-moon-client-4-0 (Chinese)
- https://cubk.cn/en/articles/reversing-moon-client-4-0 (English)
````

### R14. StylesFoundation/Novoline-unlicensed
- URL: https://github.com/StylesFoundation/Novoline-unlicensed/blob/main/README.md | 最近更新: `2026-11-05` | 体裁: 组织逆向 README（2/2 cubk1） | 字数: 156 字符 / 0 汉字
````markdown
# Novoline-unlicensed

Keep coping balli & gast

## Write-up

- https://cubk.cn/en/articles/reversing-novoline
- https://cubk.cn/articles/reversing-novoline
````

### R15. Fl0wowP4rty/phantom-shield-http-wrapper
- URL: https://github.com/Fl0wowP4rty/phantom-shield-http-wrapper/blob/master/README.md | 最近更新: `2024-05-31` | 体裁: 组织工具 README（4/4 cubk） | 字数: 537 字符 / 61 汉字
````markdown
# PhantomShield API Wrapper

一个实用程序帮助你开发的应用程序**后端/IRC**对接到[幻影盾的API接口](https://www.skidonion.tech/docs/api/introduction.html)

示例请查看[Test.java](src/test/java/Test.java)的代码以及JavaDoc

## 添加到你的项目

添加jitpack仓库到你的项目仓库列表

```xml
	<repositories>
		<repository>
		    <id>jitpack.io</id>
		    <url>https://jitpack.io</url>
		</repository>
	</repositories>
```

添加依赖

```xml
	<dependency>
	    <groupId>com.github.Fl0wowP4rty</groupId>
	    <artifactId>phantom-shield-http-wrapper</artifactId>
	    <version>-SNAPSHOT</version>
	</dependency>
```
````

### R16. DionaMC/Intave12
- URL: https://github.com/DionaMC/Intave12/blob/main/README.md | 最近更新: `2026-01-31` | 体裁: 组织逆向 README（3/3 cubk1） | 字数: 73 字符 / 0 汉字
````markdown
# Intave 12

Source code of Intave 12.5.5 used on the mc.loyisa.cn server
````

---
## 二、[Tier-1] Release Notes 全量记录与亲笔中文 Commit Messages 采样

### REL-1. `cubk1/b-launcher` 全部 7 版 Release Notes（实证：极度惜字如金，零官腔 Changelog）
- URL: https://github.com/cubk1/b-launcher/releases

- **`0.7.0`** (`2026-11-28`, author=`cubk1`): `0.7.0`
- **`0.6.0`** (`2026-11-10`, author=`cubk1`): *(空白，未写任何文字)*
- **`0.5.0`** (`2026-11-08`, author=`cubk1`): *(空白，未写任何文字)*
- **`0.4.0`** (`2026-11-06`, author=`cubk1`): `MacOS版本仍未完善，会在后续发布`
- **`0.3.0`** (`2026-10-31`, author=`cubk1`): *(空白，未写任何文字)*
- **`0.2.0`** (`2026-10-29`, author=`cubk1`): `0.2.0`
- **`0.1.0`** (`2026-10-28`, author=`cubk1`): `Initial Release`
- **`laomushi-tts` `weights1`** (`2026-09-17`, author=`cubk1`): *(空白，仅挂模型权重文件)*

### REL-2. `cubk1` 亲笔中文 Commit Messages 采样（已核验 `author.login == cubk1` 或 `cubk`）

- **`OpenYSM/YSMParser`**：`2026-12-07` V3: 性能优化 / `2026-12-07` Cli: 优化 CLI 设计 / `2026-12-07` V3: 修复未知字段 / `2026-12-07` 移除调试信息 / `2026-12-07` 修复 workflow 被 GitHub 下线了。 / `2026-12-07` mxc 格式解析
- **`cubk1/b-music`**：`2026-12-15` 修复一些bug / `2026-12-14` 字体选择，视频导出 / `2026-12-14` 副歌词逐字显示并支持翻译 / `2026-12-14` 添加构建工作流 / `2026-12-13` 优化歌词系统 / `2026-12-12` 添加动态模式歌词 / `2026-11-29` 添加桌面歌词 / `2026-11-28` 添加Agent Usage
- **`StylesFoundation/OpenZKM`**：`2026-10-26` 修改用词 / `2026-10-26` 修改用词 / `2026-10-26` 修改用词
- **`StylesFoundation/Moon`**：`2026-10-31` 移除垃圾
- **`Fl0wowP4rty/phantom-shield-http-wrapper`**：`2024-05-31` 添加proxy / `2024-05-31` 添加可选的url参数

---
## 三、[Tier-1] 博客 Giscus 评论区（`cubk1/cubk1/discussions`）全部 18 帖 / 39 条亲笔回复原文

> 说明：`cubk.cn` 全站评论系统托管在 `github.com/cubk1/cubk1/discussions`（Giscus）。以下为扫描全站全部 66 个讨论后，**100% 筛选 `author == cubk1` 且已剔除他人引用块**的完整实录。每条均附前楼读者提问摘要以便理解语境，**下方引用正文均为 `cubk1` 一字不改原文**。

### D01. Discussion #3 — `/articles/hello-world`（命中 1 条 / 全帖 4 楼）
- URL: https://github.com/cubk1/cubk1/discussions/3

- **[2026-07-04T13:42:16]** *(读者前楼背景：逼！？)*
```text
111
```

### D02. Discussion #10 — `/articles/design-philosophy-through-openclaw`（命中 7 条 / 全帖 31 楼）
- URL: https://github.com/cubk1/cubk1/discussions/10

- **[2026-10-12T07:43:33]** *(读者前楼背景：顺带问一下作者如何评价pi)*
```text
谢邀，pi 的提示词工程其实也比较垃圾导致模型 SWE 能力远低于 claude code，只是他看起来比较清爽而已，笔者认为 pi 也是个许愿出来的产物
```
- **[2026-10-17T13:09:49]** *(读者前楼背景：今天看到 Deepseek 官方发布的 [DeepSeek V4.1 Flash 新版本：许愿式编程一键成真](https://api-docs.deepseek.com/zh-cn/news/news261017) ，标题给我吓一跳，然后我就立即想到了这篇文章。  由于没有给出)*
```text
笔者认为这个标题其实是为了宣传DeepSeek Harness造势，是DeepSeek宣传部门的手笔，而不是呼吁用户去许愿

我相信DeepSeek的开发部门比任何人都清楚现在的DeepSeek距离AGI有多远
```
- **[2026-10-17T13:11:36]** *(续评 / 直接回复)*
```text
或者说他们认为的许愿或许只是做一些小工具或者网页什么的，如果我有某个需求，我许愿，他完成了，我自己用

而不是像Forbric之类的贪心不足蛇吞象的项目，不仅做不好还要发出来
```
- **[2026-10-19T06:06:06]** *(读者前楼背景：pi的架构还不错 opencode v1是真的很垃圾 v2代码没看过但据说不是屎，用opencode举例更合适一点)*
```text
提示词比较左右脑互搏，pi 和 open code 都是这样的
```
- **[2026-10-22T10:57:42]** *(读者前楼背景：那么 dsh 呢 ()*
```text
这个倒是不错，除了WebUI太恶心了，我不想让电脑里出现更多WebUI的东西了。
```
- **[2026-10-22T10:57:53]** *(续评 / 直接回复)*
```text
如果dsh出个cli什么的我大概会用
```
- **[2026-10-23T02:59:30]** *(读者前楼背景：我觉得不好用的原因跟什么智能体，架构什么无关。哪怕再优秀的架构图再缜密的规划扔到乙方手里就变成了妥协，或者说，对现实的妥协。技能智能体什么的顶多是让模型往自己需要的概率上靠罢了，古法编程时代还能说上一家代码功底不到家，现在 ai 都快成软件行业的基础设施了，200刀的max也开了)*
```text
好的老乡
```

### D03. Discussion #13 — `/articles/ideology-of-pcl`（命中 7 条 / 全帖 46 楼）
- URL: https://github.com/cubk1/cubk1/discussions/13

- **[2026-10-21T09:36:03]** *(读者前楼背景：现在你和[你老婆](https://en.touhouwiki.net/wiki/Koishi_Komeiji)还剩多少个高玩)*
```text
2个吧，我换蛋期过了。
```
- **[2026-10-23T10:03:51]** *(读者前楼背景：看着龙猫大大的公告我眼泪真的忍不住，他一个人背负了整个中国 MC 社区十几年，有些人的良心是被狗吃了吗？ 爱发电赞助那点钱能叫收益吗？那分明是我们全体玩家欠他的赎罪券啊！)*
```text
串的不像
```
- **[2026-10-24T15:52:53]** *(读者前楼背景：你怎么能这样说龙腾猫跃，居然还把人家真实姓名开源出来了😡  你们太坏了，劈柴狼是我此生唯一的信仰，给尹大少爷充值中华人民共和国法定货币简直比逛青楼操了几个鸡的逼都爽。  我给尹海航爆多少米是我自己的事，这是自愿赠与明白吗？😍  你们怎么能因为一堆人给他自愿赠与送上a7富豪就说人家)*
```text
本文没有提及龙腾猫跃的真名
```
- **[2026-10-28T12:07:08]** *(读者前楼背景：一个概念？书名不是怎么取都行吗？)*
```text
那马克思思想和MyComponent是一个概念吗？类名就是得规范，要先给规矩立住，写着才不烧心。
```
- **[2026-10-28T12:19:23]** *(读者前楼背景：人家想叫啥叫啥 非得逮着不放？我有说过这是一个概念吗？楼主貌似原文是：“如果你搜索PCL的源码就会发现所有组件都是My开头命名比如MyComponent的这疑似有点太不共产主义了，笔者建议龙腾猫跃给所有组件重命名为OurComponent以贯彻共产主义到底。” 这是不是太强词夺理)*
```text
我说一句My太多不够共产主义，你急着给My辩护还搬出马克思。你这是在用马克思主义捍卫私有制，你做何居心。
```
- **[2026-10-28T12:40:21]** *(读者前楼背景：依旧扣帽子 伊先生说过自己是共产主义者吗？是别人怎么称呼他你怎么不骂别人你骂伊先生？提到共产主义不能提马克思？不然我就是恶意利用？那行，那我换种说法：“文件戴个my都得被说？找你的意思牛顿第一定律不能带牛顿这两个字？”&nbsp;)*
```text
冷知识，人家不姓伊。

然后他也没说过自己是共产主义者，都是他的粉丝说的。

然后牛顿写的书叫"自然哲学的数学原理"（Philosophiæ Naturalis Principia Mathematica），不叫"我的原理"
```
- **[2026-10-28T12:57:42]** *(读者前楼背景：我承认我有所疏忽&nbsp; 对龙腾猫跃的姓名感到抱歉 但是，我的意思原话难道不是：“伊先生说过自己是共产主义者吗？是别人怎么称呼他你怎么不骂别人你骂伊先生？”好像就是你这句话中：“然后他也没说过自己是共产主义者，都是他的粉丝说的。”不是有着类似意思吗？况且是我大意了吧，我不应该)*
```text
🤝
```

### D04. Discussion #14 — `/articles/why-minecraft-eula-is-bullshit`（命中 3 条 / 全帖 41 楼）
- URL: https://github.com/cubk1/cubk1/discussions/14

- **[2026-10-25T09:41:04]** *(读者前楼背景：老大我觉得我需要一个订阅手段来第一时间观赏你的作品)*
```text
添加了
```
- **[2026-10-25T06:50:15]** *(读者前楼背景：本站唯一隔离批豺狼用户小朋友上来狗叫的手段就是这个Giscus评论系统)*
```text
梦碎注册Github
```
- **[2026-11-12T15:24:12]** *(读者前楼背景：【“Minecraft EULA在……是一张废纸”是一张废纸-嗶哩嗶哩】 bilibili.com/video/BV17fHV6dEpG  想看看戴先生的reaction)*
```text
这有啥Reaction的，话都说不明白的
```

### D05. Discussion #16 — `/articles/evaluate-axolotl-launcher`（命中 1 条 / 全帖 25 楼）
- URL: https://github.com/cubk1/cubk1/discussions/16

- **[2026-10-26T08:30:57]** *(读者前楼背景：勘误  我们的 cubk.cn 站长可能不知道我们有一个深度公司的深度操作系统，他的原始设备制造商且面向政府企业的版本确实提供一个 Asia/Beijing 来帮助一些找不到上海时区只认北京时间的实体。  麦金塔操作系统则是为每一个城市都写了一个时区，例如：北京、上海、重庆、杭州)*
```text
那挺酷的，政务级启动器。
```

### D06. Discussion #17 — `/articles/obliterating-zelix-klass-master`（命中 3 条 / 全帖 18 楼）
- URL: https://github.com/cubk1/cubk1/discussions/17

- **[2026-10-31T13:33:58]** *(读者前楼背景：我想请教一下这些与逆向方面的知识都是从哪学来的呢？OvO)*
```text
仇恨驱动研究兴趣
```
- **[2026-10-31T14:43:17]** *(读者前楼背景：那么对于学习逆向这一方面，你觉得最好的入门方式是什么？)*
```text
找个样本实战一下，从简单的混淆器开始，Java的话就Binsecure或者Radon
```
- **[2026-10-31T14:55:34]** *(续评 / 直接回复)*
```text
也没人给我发邮件啊
```

### D07. Discussion #19 — `/articles/reversing-moon-client-4-0`（命中 1 条 / 全帖 21 楼）
- URL: https://github.com/cubk1/cubk1/discussions/19

- **[2026-10-31T14:29:14]** *(读者前楼背景：Very cool writeup of my pretty basic protection attempts.  We didn't really put that much effort into it back in the day because nobody was )*
```text
Love your work
```

### D08. Discussion #23 — `/articles/reversing-novoline`（命中 1 条 / 全帖 18 楼）
- URL: https://github.com/cubk1/cubk1/discussions/23

- **[2026-11-06T13:56:39]** *(读者前楼背景：戴先生好厉害。)*
```text
debugger: frida
```

### D09. Discussion #30 — `/articles/how-baidu-netdisk-crashing-minecraft`（命中 2 条 / 全帖 33 楼）
- URL: https://github.com/cubk1/cubk1/discussions/30

- **[2026-11-19T09:31:17]** *(读者前楼背景：感谢cubk大师，但我仍然有一个问题没有被解决：  为什么在我对着电脑机箱内射精时，我的《当个创世神》乃至电脑都会停止运行？)*
```text
可能是你的主板对精液过敏吧
```
- **[2026-11-19T16:50:03]** *(读者前楼背景：神秘AI Slop)*
```text
我支持OpusMC因为这起码是一个有意义的东西，起码让我看到了有人有这个毅力用溜溜梅复刻一个方块游戏出来，这起码是一个能玩的东西，还挺有意思的，虽然我也没玩过。

我一直反对的是用溜溜梅写狗屎，就像KAMUCL这种东西，他没有任何受众和意义，算力白白牺牲了。
```

### D10. Discussion #31 — `/articles/riemann-hypothesis-has-been-proven`（命中 1 条 / 全帖 30 楼）
- URL: https://github.com/cubk1/cubk1/discussions/31

- **[2026-11-25T15:22:45]** *(读者前楼背景：最近我的B站给我推了条[视频](https://www.bilibili.com/video/BV1ziWL6TEh9)这令我感到震撼并使我计算机水平受到挑战  所以大佬如何看待[LogicYolo](https://logicyolo.com/)制作的Chinese系列编程语言)*
```text
这明显不是搞笑视频
```

### D11. Discussion #32 — `/articles/evaluate-nexa-cl`（命中 1 条 / 全帖 39 楼）
- URL: https://github.com/cubk1/cubk1/discussions/32

- **[2026-11-26T14:14:24]** *(读者前楼背景：看到最后有点恍惚  如果当时有AI或许我的童真也可以给所有人看到然后丢人现眼  你是否又因为现在还能写出这些有意义的文章让大家开心而感到高兴)*
```text
我需要一些事情来做，让我忘记曾经的自己，compact conversation。
```

### D12. Discussion #34 — `/articles/stop-rewriting-minecraft-stuff-with-llm`（命中 3 条 / 全帖 51 楼）
- URL: https://github.com/cubk1/cubk1/discussions/34

- **[2026-12-03T10:31:36]** *(读者前楼背景：说到rustmc，突然想起之前明月庄主炒作的Rust版mc，纯纯ai slop。  我不明白这个逼rustmc有什么玩意用，而真的会有人拿这个aislop代替原版游戏吗？我想不明白。)*
```text
horizon 又不是明月庄主写的，你一直给他拉出来站台干什么，关他什么事？他测试时候原版 mc 用 OpenGL 渲染后端 horizon 默认就是 vulkan，虽然他是个做视频的不能指望他懂渲染后端的区别但是你一直拉他出来干什么呢
```
- **[2026-12-09T11:54:52]** *(读者前楼背景：你自己发的东西看都不看是吧，你举的例子这个测试c和fortan都是两种语言的地道写法，小细节不同也是 Fortran 吃亏，trim 补到 1万字节的str，行数组还alloc。就这样 Fortran 还快。C那边一边到处UB，一边离谱规则让编译器缩手缩脚，搞得天天得人肉优化表达)*
```text
首先我的目的不是尬吹C语言，我想表达的是一些细节上会显著影响测试结果不能通过benchmark来彰显什么每个语言都有具体的应用场景，因为这些benchmark都会搞很大的数据或者循环次数来给结果拉开区别，关于这个储存的字符问题有另一个文章讲述在

https://roopekj.github.io/blog/2025/02/16/fortran-out-here-impressing.html

然后我说的精品大果是Paper，因为Paper也不是Mojang来优化啊，Paper是PaperMC优化的，CoreSwap上来拉踩一脚Paper他有什么资格？
```
- **[2026-12-09T11:56:27]** *(续评 / 直接回复)*
```text
然后我不知道你在解读了什么，我整个文章都没有在吹任何一个语言的意思，我全程在拉踩两个纯纯AI做出来还炒作的屎
```

### D13. Discussion #38 — `/articles/b-games-release`（命中 3 条 / 全帖 38 楼）
- URL: https://github.com/cubk1/cubk1/discussions/38

- **[2026-11-30T09:36:37]** *(读者前楼背景：cn域名放千恋万花真的不会被拿下么)*
```text
没人在乎，只有版权方在乎。。
```
- **[2026-11-30T10:30:06]** *(读者前楼背景：哦能不能加一个巧可甜恋因为我爱玩。)*
```text
那你应该泄漏给我一份因为我没买
```
- **[2026-12-11T02:38:24]** *(续评 / 直接回复)*
```text
上了
```

### D14. Discussion #41 — `/articles/respond-rust-related-comment`（命中 1 条 / 全帖 47 楼）
- URL: https://github.com/cubk1/cubk1/discussions/41

- **[2026-12-10T10:15:08]** *(读者前楼背景：你说Rust的生命周期根Java的AutoCloseable和TWR一样，这俩完全不是一个东西，TWR只是运行期帮你调close的语法糖，内存还是GC管，跟人家编译期查所有权完全两码事，没写过Rust可以不提好吧  还有你就一直说JIT发力了跟Native没区别，纯算个循环确实差)*
```text
我那句话本来也是说给没写过 Rust 的人的，指的就是那个评论者，我相信他也完全不懂，try-with-resources 和生命周期系统当然是不一样的。

然后大整合包动不动卡一下都是那些写的很垃圾的Mod每个tick都疯狂拉屎导致的，又不是一个语言上的问题，如果换一个语言仍然每个tick疯狂拉屎依旧卡

然后我想表达的也不是“MC除了调硬件根本不需要Native”，我说的是MC本身虽然有很多native库但是都是为了和图形库或者某个JRT不提供的东西交互的，比如oshi（基于JNA），有一些项目用的很好，比如C2ME。
```

### D15. Discussion #43 — `/articles/lifting-ysm-mxc-format`（命中 1 条 / 全帖 14 楼）
- URL: https://github.com/cubk1/cubk1/discussions/43

- **[2026-12-08T09:32:53]** *(读者前楼背景：你浮出水面了……)*
```text
感谢你长久以来的支持。
```

### D16. Discussion #48 — `/articles/short-9`（命中 1 条 / 全帖 8 楼）
- URL: https://github.com/cubk1/cubk1/discussions/48

- **[2026-12-08T16:34:36]** *(读者前楼背景：由于此引擎大概于明年发布gmrt，也许你可以尝试一下gmrt的东西。)*
```text
如果是用LLM移植那当然很容易无疑是力大砖飞。。。
```

### D17. Discussion #58 — `/articles/stop-rewriting-minecraft-stuff-with-llm`（命中 1 条 / 全帖 51 楼）
- URL: https://github.com/cubk1/cubk1/discussions/58

- **[2026-12-09T14:36:06]** *(读者前楼背景：你是不是用的flang和clang对比的，或者你用的是gfortran但在mac arm上因为各种原因没成功触发predictive commoning优化。  我一直在说gfortran是因为只有他能成功在这份代码触发gimple的predictive commoning，gc)*
```text
感谢建议，我会就此修订文章
```

### D18. Discussion #69 — `/articles/attention-to-health-of-llm`（命中 1 条 / 全帖 38 楼）
- URL: https://github.com/cubk1/cubk1/discussions/69

- **[2026-12-14T00:18:23]** *(读者前楼背景：没有超链接的粗鄙可还是那个粗鄙可吗😭)*
```text
不被超链接裹挟是更高级的自由
```

---
## 四、[Tier-1] 跨仓库实名发帖 Issue 与开源维护者直球回复（全量 20 条）

### 4.1 实名发帖 Issue（除 Forbric 长文外）

#### I01. `reqable/reqable-app#2197` — `[feature] 允许重写使用ws://或wss:// URL` (`2025-11-25`)
- URL: https://github.com/reqable/reqable-app/issues/2197
```text
[图片]

目前的版本重写功能的目标URL只能填写Http URL，如果目标伺服器是一个Websocket伺服器则会提示无效配置。
```

#### I02. `opai-client/blue-archive-halo#2` — `此代码已经被另一个搞笑客户端抄袭` (`2025-01-29`)
- URL: https://github.com/opai-client/blue-archive-halo/issues/2
```text
[图片]

[图片]

https://space.bilibili.com/1135293994

并且混淆了native！！
```

#### I03. `GrimAnticheat/Grim#1745` — `NoSlowA and MultiActionsA false positive` (`2024-09-30`, 英文技术复现对照)
- URL: https://github.com/GrimAnticheat/Grim/issues/1745
```text
### Describe the false positive and how to replicate it

Bind any **Keyboard Key** (not mouse button) to Use Item key
Keep clicking the key and sprinting (holding any food) will flag NoSlowA, and if you click the left mouse button will also flag MultiActionsA

Video: https://www.youtube.com/watch?v=XaYU-pS1Gkc

### Grim version

2.3.68

### Server version

Paper 1.8.8

### Client version

1.18.1 Vanilla, also reproduced in 1.17-1.20 vanilla/forge

### Plugins

ViaVersion
```

### 4.2 开源维护者直球回复（`user.login == cubk1`，按仓库分组全量收录）

#### `cubk1/b-launcher` — 轻量 Minecraft 启动器（10 条：拒绝需求、砍功能、聊审美、LGTM）

- **M01** `[2026-11-03T04:29:04]` https://github.com/cubk1/b-launcher/issues/41#issuecomment-6595473849
  - *Issue: `自定义启动器 icon` (by @Resgew)*
```text
已添加，下个版本发布后可用
```
- **M02** `[2026-11-03T07:56:11]` https://github.com/cubk1/b-launcher/pull/45#issuecomment-6598367792
```text
我觉得启动设置是没必要的，可以砍了。
```
- **M03** `[2026-11-03T07:58:11]` https://github.com/cubk1/b-launcher/pull/45#issuecomment-6598398898
```text
你应该给他删了然后给这个“可视化自定义”放在启动器设置里
```
- **M04** `[2026-11-03T08:00:03]` https://github.com/cubk1/b-launcher/pull/45#issuecomment-6598428108
```text
那默认设置改成有那个新款启动游戏吧。
```
- **M05** `[2026-11-08T19:22:06]` https://github.com/cubk1/b-launcher/pull/64#issuecomment-6725969515
```text
LGTM
```
- **M06** `[2026-11-08T20:52:46]` https://github.com/cubk1/b-launcher/issues/61#issuecomment-6726972384
  - *Issue: `user-interface: 主题色的调色盘` (by @MiRinChan)*
```text
我梦到了一个新的主题系统，等我写就完了。
```
- **M07** `[2026-11-09T12:50:14]` https://github.com/cubk1/b-launcher/pull/68#issuecomment-6740477196
```text
lgtm
```
- **M08** `[2026-11-09T14:58:14]` https://github.com/cubk1/b-launcher/issues/70#issuecomment-6743210046
  - *Issue: `建议默认使用系统 UI 字体，以改善中文界面的显示效果` (by @Moraxyc)*
```text
在windows上这个字体和微软雅黑是能对齐的，为了解决我们决定在非windows上使用系统字体，说白了就是我觉得微软雅黑的英文字体太丑了。
```
- **M09** `[2026-11-10T17:23:33]` https://github.com/cubk1/b-launcher/pull/72#issuecomment-6774235016
```text
我不喜欢“聚合搜索”这个名字。
```
- **M10** `[2026-11-11T10:15:30]` https://github.com/cubk1/b-launcher/issues/76#issuecomment-6793142317
  - *Issue: `[Feature Request] 支持接收mod-downloader浏览器插件发送来的mod列表并将其作为搜索结果` (by @link-fgfgui)*
```text
useless
```

#### `cubk1/qoder2api` — Qoder 逆向与 API Demo（7 条：怼伸手党 + 认真答逆向思路）

- **M11** `[2026-04-22T07:08:13]` https://github.com/cubk1/qoder2api/issues/1#issuecomment-4294253798
  - *Issue: `佬, 这个要怎么用呀?` (by @mir-xiong)*
```text
找个 ai 问一下怎么构建 java maven 项目
```
- **M12** `[2026-05-03T10:29:43]` https://github.com/cubk1/qoder2api/issues/2#issuecomment-4365953332
  - *Issue: `请教：lingma 的 encode/decode 和签名算法是通过什么方式逆向出来的？` (by @coolxll)*
```text
逆向的Qoder CLI，这个东西是Go写的，很多字符串和Metadata没擦除
```
- **M13** `[2026-05-08T03:14:37]` https://github.com/cubk1/qoder2api/issues/2#issuecomment-4403014953
  - *Issue: `请教：lingma 的 encode/decode 和签名算法是通过什么方式逆向出来的？` (by @coolxll)*
```text
没接触过Electron，但是如果 native 没壳或者是 go 这种逆向比较友好的语言写的话那一般来说搜字符串也能搜出来了，cpp 和 rust 的话有点难，而且 trae 也不提供很高级的模型我感觉研究出来也没啥用…
```
- **M14** `[2026-05-09T13:01:11]` https://github.com/cubk1/qoder2api/issues/2#issuecomment-4412579456
  - *Issue: `请教：lingma 的 encode/decode 和签名算法是通过什么方式逆向出来的？` (by @coolxll)*
```text
这个是网页上的API吧，又不难做
抓个包的事情
```
- **M15** `[2026-05-15T12:33:00]` https://github.com/cubk1/qoder2api/issues/4#issuecomment-4459780700
  - *Issue: `如何获取模型列表` (by @juyou1)*
```text
没用明确映射，阿里云自己帮你路由的。
```
- **M16** `[2026-05-16T06:13:40]` https://github.com/cubk1/qoder2api/issues/4#issuecomment-4465958021
  - *Issue: `如何获取模型列表` (by @juyou1)*
```text
那你去[models.dev](https://models.dev/)搞个模型大全，挨个测试也可以
```
- **M17** `[2026-05-22T16:37:50]` https://github.com/cubk1/qoder2api/issues/5#issuecomment-4520689522
  - *Issue: `假死` (by @juyou1)*
```text
容器模式不是我写的，这个问题我回答不了

以及这个东西只是一个Demo，展示他的API调用规范和加解密，如果你要在生产环境用，还是建议重写一份，用springboot或者什么稳定的框架。
```

#### `cubk1/vapev3-opensource` — Vape V3 开源仓库（1 条）

- **M18** `[2026-01-30T14:05:32]` https://github.com/cubk1/vapev3-opensource/issues/1#issuecomment-3823940066
  - *引用前楼: cubk，411src啥时候出啊，pls*
```text
早丢了，换电脑了
```

#### `cubk1/IRCBase` — MC Mod IRC 框架（1 条）

- **M19** `[2025-04-14T00:11:12]` https://github.com/cubk1/IRCBase/issues/1#issuecomment-2800198695
```text
IRCProtocol这个类的new String()调用加个编码试试，比如utf-8
```

#### `opai-client/opensource-components` — 开源组件 PR/Issue（1 条）

- **M20** `[2024-12-12T08:44:12]` https://github.com/opai-client/opensource-components/issues/2#issuecomment-2538214505
```text
你在主类的constructor里面写不就是了！？
```

---
## 五、[Tier-1] 硬核技术锐评长文与 371 楼高能对线实录（Forbric 事件全量）

### F00. 主楼原文：《测评和反馈》（`Ray-T-r/Minecraft-Forbric-mod-loader#59`）
- URL: https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59 | 发布时间: `2026-10-04T17:40:13` | 体裁: 硬核技术测评锐评长文（Issue 首版） | 纯汉字: **2061** 字（含完整梗超链接）
> **极高价值标注**：全文保留全部原始 Markdown 梗超链接（如 `[大语言模型]` 链向文言文维基、`[Sodium]` 链向化学元素钠、`[发射台]` 链向火箭发射台、`[读我.妈的]` 链向 README 等）及原始标点（如 `。？`、`。！`）。

```markdown
> 本文章（更多上下文版）已发布到：https://cubk.cn/articles/evaluate-forbric
> 并以[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.en)授权，以防作者削除本评论或仓库。

在我在哔哩哔哩看到这个雷霆东西之后秉承赤石精神对这个东西进行了体验，以下是笔者的一些使用体验。

首先进行一下省流：

这是一个正宗老狗屎，堪比我声称我统一了Windows、MacOS、Linux制造了一个叫做Winacunix的作业系统，然后这个作业系统有Windows的体积和响应速度、MacOS的软件生态和游戏性能、Linux的驱动支持。集成百家之短，去其精华，取其糟粕。

现在你不可能使用这个狗屎运行任何整合包或者高级mod，可能作者许愿时候已经想到要让哪些东西一起运行了可惜并没有成功，因为作者完全低估了做这个事情的难度和施工范围，可能在订阅了Claude Max之后直接开启了`/loop`开始力大砖飞迭迭代代，最终成功制作出了这个雷霆大肥美狗屎。

[图片]

## 然后我看到有人在https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/39 制作了一个“与此同时这是Forbric”图片，但是笔者认为绘制的不太准确，以下是笔者使用PowerPoint™️在5普朗克时间内制作的更加准确的图片

<details>
<summary>点击观赏</summary>

[图片]

</details>

## 正文

这个老猎奇东西应该算是吃到[intermediary](https://github.com/fabricMC/intermediary)或者[srg](https://minecraft.wiki/w/Searge)退网的红利了，如果有intermediary这个屎十万年之内都做不出来这个东西（的完美实现），因为你无论使用多少[大语言模型](https://zh-classical.wikipedia.org/wiki/%E5%A4%A7%E8%AA%9E%E8%A8%80%E6%A8%A1%E5%9E%8B)代币进行[力大砖飞行动](https://addyosmani.com/blog/loop-engineering/)都无法给所有用intermediary命名反射的mod进行妥善处理，所以这个东西可能在五个[地质年代](https://zh.wikipedia.org/zh-hans/%E5%9C%B0%E8%B4%A8%E5%B9%B4%E4%BB%A3)之内都不可能顺利backport到26.1以下因为以前有很多mod喜欢直接反射intermediary或者srg，他可能遭遇了一万层以上[面向对象](https://zh.wikipedia.org/zh-hans/%E9%9D%A2%E5%90%91%E5%AF%B9%E8%B1%A1%E7%A8%8B%E5%BA%8F%E8%AE%BE%E8%AE%A1)包装所以你的溜溜梅根本无法根据引用（reference）来判断，而且这个ModLoader本身没有任何跨版本架构设计，然后修复兼容性问题也是针对某一个mod的特定版本进行修补听起来就非常痛苦因为实际上你无法解决所有mod里的奇妙写法，也就是你即将不得不抛弃mod生态最肥美的1.20.1和1.21去玩这个Mojang跟风苹果使用的年份命名版本和这个发展程度堪比[海地共和国](https://zh.wikipedia.org/wiki/%E6%B5%B7%E5%9C%B0)的版本就爲了使用这个雷霆东西。

所以笔者认为，本项目的视频和[读我.妈的](https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/blob/main/README.md)以至于这个项目的名字都涉嫌了虚假宣传，虽然本项目叫Forbric听起来非常美妙，健壮性非常好，但是实际上他的兼容性完全就是一个屎，文不对题，既不能顺利执行Forge或者NeoForge的功能，也不能顺利的执行Fabric的功能，就像[朝鲜民主主义人民共和国](https://zh.wikipedia.org/zh-hans/%E6%9C%9D%E9%B2%9C%E6%B0%91%E4%B8%BB%E4%B8%BB%E4%B9%89%E4%BA%BA%E6%B0%91%E5%85%B1%E5%92%8C%E5%9B%BD)并不民主主义、也不是人民共和国一样。

然而令人蒙古的是虽然《我的世界》在26.1以上并没有混淆，但是笔者在观赏[使用患有创伤后应激障碍并且不太喜欢写缩进的大语言模型生成式预训练转换器编写的神秘代码](https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/blob/1aa478eaac3ccfd143c820ac57ab718225c4ab9c/forbric-kernel/src/main/java/net/forbric/kernel/mixin/FinalMixinApplications.java)时，还是在代码中莫名其妙发现了intermediary映射相关的代码，也许是以后打算兼容一下迷你世界然后证明萌趣的世界才受大众喜爱什么的。

[图片]

> 正在GitHub上和网友汴京的作者

第一次启动[Sodium](https://zh.wikipedia.org/wiki/%E9%92%A0)（[Neo](https://www.apple.com/tw/macbook-neo/)Forge）版本我居然惊讶的发现这个NeoForge版本的Sodium想在这个mod[发射台](https://zh.wikipedia.org/wiki/%E5%8F%91%E5%B0%84%E5%8F%B0)上启动居然他妈的需要安装[Fabric API](https://modrinth.com/mod/fabric-api)，虽然我猜这大概是Sodium不认为自己运行在NeoForge了比如你成功误导了`Class.forName`什么的或者你的[polyfill](https://developer.mozilla.org/zh-CN/docs/Glossary/Polyfill)大全成功给[默认渲染器Indigo](https://wiki.fabricmc.net/drafts:rendering)[操](https://zh.wikipedia.org/wiki/%E6%80%A7%E4%BA%A4)飞了导致的，我不太理解这是什么操作逻辑但是只能[尊重](https://zh.wikipedia.org/wiki/%E5%B0%8A%E9%87%8D)一下了，于是决定安装一下FabricAPI令人蒙古的是FabricAPI里的组件都能加载失败四个，造成了加载两个mod失败四个mod的奇景。

[图片]

这个现象进一步证明了我的[观点](https://zh.wikipedia.org/wiki/%E8%A7%80%E9%BB%9E_(%E5%93%B2%E5%AD%B8))，就是你永远无法[打过](https://dash.cheatin.cc/)所有mod的奇怪写法，你只能挨个修补，如果要维护多个版本那更是[地狱](https://zh.wikipedia.org/wiki/%E5%9C%B0%E7%8D%84)难度，你可能想说你可以不维护旧版本，但是你这个东西只要不维护就永远有你不知道的mod里的写法恶心你。

说起[AI开发](https://github.com/tradecatlabs/vibe-coding-cn)大伙都在骂我说实话没什么意见，但是有一个严肃的问题，就是你的Harness验收标准可能不太符合一个科学的提示词工程思想，就是你的测试标准是能进世界并且Mixin注入进去了从你不知道是[不小心还是故意的commit上来的一些文档](https://www.youtube.com/watch?v=gFx-NjTw3sM)可以看出，很显然这个验收方案只适用于渲染类mod比如Sodium，大部分mod实现的功能可能都无法验证，也就是mod运行时的问题可能需要人工或者靠受害者提交issue来找到，毕竟现在溜溜梅的视觉能力可能对这些mod是否工作正确没有任何识别方法。

[![YouTube](https://img.youtube.com/vi/gFx-NjTw3sM/hqdefault.jpg)](https://www.youtube.com/watch?v=gFx-NjTw3sM)

然后这个modloader的兼容性也是非常的诡异，在我安装了一个Modrinth定位为[Utility](https://modrinth.com/discover/mods?f=categories:utility)的Mod也就是甚至没有在《我的手艺》里添加很多新物品新方块精密机器的[ViaFabricPlus](https://modrinth.com/mod/viafabricplus)之后弹出了一个崩溃甚至让我游玩六年《我的手艺》第一次见这个诡异的弹窗大半夜给我[睾丸](https://zh.wikipedia.org/wiki/%E7%9D%BE%E4%B8%B8)吓爆一颗，导致我以前和[我老婆](https://en.touhouwiki.net/wiki/Koishi_Komeiji)平均有一颗睾丸，现在我和[我老婆](https://en.touhouwiki.net/wiki/Koishi_Komeiji)平均只有0.5颗睾丸了。

[图片]

> 请注意这是一个Fabric mod弹出来的

当然笔者[喷](https://zh.wikipedia.org/wiki/%E8%B2%9D%E7%91%9E%E5%A1%94%E9%8A%80%E9%B4%BF%E9%9C%B0%E5%BD%88%E6%A7%8D)了这么多肯定会有人说我是杠精，接下来笔者给作者提供一个[解决方案](https://learn.microsoft.com/zh-cn/visualstudio/ide/solutions-and-projects-in-visual-studio?view=visualstudio)，是笔者没有消耗任何token使用[大脑](https://zh.wikipedia.org/wiki/%E5%A4%A7%E8%84%91)想出来的。

对于反射intermediary/srg笔者认为可以通过给所有反射相关的API（例如getMethod，getField）在加载类过程中使用ASM [Transformer](https://zh.wikipedia.org/wiki/%E5%8F%98%E5%BD%A2%E9%87%91%E5%88%9A%E7%94%B5%E5%BD%B1%E7%B3%BB%E5%88%97)进行[劫持](https://zh.wikipedia.org/wiki/%E5%8A%AB%E6%9C%BA)到你自己的API（例如`ForbricReflection.getMethod()`），这样他输入的就是最终拼接的引用，这样你可以不用任何[启发式分析](https://zh.wikipedia.org/wiki/%E6%A8%A1%E6%8B%9F%E9%80%80%E7%81%AB)就可以backport你的力作到1.20.1这样的肥美版本了，还可以节省你的[Claude Max](https://claude.ai/new#settings/billing)订阅代币。

当然对于奇妙写法的处理笔者也没有启发式分析以外的方案，除非你直接研发一个接入[OpenAI兼容API](https://ai.google.dev/gemini-api/docs/openai?hl=zh-tw)就可以让溜溜梅来自动操[字节码](https://zh.wikipedia.org/zh-hans/%E5%AD%97%E8%8A%82%E7%A0%81)运行时修复冲突，所以这大概是无解的，这个项目大概在家用显卡推理[DeepSeek 671B](https://ollama.com/library/deepseek-r1:671b)速度达到350tps来修复字节码之前都不能[上桌](https://baike.baidu.com/item/%E4%B8%8A%E6%A1%8C/65427432)生产环境，也就是大概无法完美运行任何整合包，笔者建议直接去寻找最适合你的用户群体，只要Mod协议的CustomPayload工作正常能在服务器里游玩就行了的用户群体，也就是那些想在整合包服务器里开挂的神经病们，这样你就可以在NeoForge整合包服务器里开[LiquidBounce](https://liquidbounce.net/)了，毕竟外挂是最不吃ModLoader特性的，只靠Mixin来挂载hook。

什么？你的modloader连LiquidBounce都加载不了。？那没事了。！

[图片]

> 然而你点击了继续启动还是会崩溃因为其实他会在加载Fabric Kotlin Language决定崩溃一下

## 更新

https://www.bilibili.com/video/BV1U4pP6SEiH/

国产Forbric 1.20.1替代品溜溜梅加载器视频震撼发布，能战胜intermediary、srg、forge的patch对fabric mixin的影响。

很显然我做这个只是为了证明作者过于愚蠢以及我有能力和资格去骂他，一点设计哲学和设计思路都没有直接让溜溜梅开始力大砖飞。

Image
顺便一提这个poc版本只用了874k tokens（sonnet 5.5）且没有compact过一次。不知道比这个项目节省了多少，我跟溜溜梅讲了我的设计思路并且一直阻止溜溜梅走他自己的想法而已。

如果作者持续装逼这个项目可能在我开学之后上课摸鱼期间写完。
```

### F01~F26. Forbric 评论区 `cubk1` 全量亲笔回复（26 条，按时间正序，已剥离他人引用块）

- **F01** `[2026-10-04T18:58:50]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5983312576
```text
亲爱的女士们，已经震撼更新。
```
- **F02** `[2026-10-05T04:13:01]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5987964819
```text
作者不要关闭我的工单

我说的问题你没解决

- 加载NeoForge Sodium需要Fabric API
- 加载不了ViaFabricPlus
- 加载不了LiquidBounce

我在认真反馈。
```
- **F03** `[2026-10-05T04:17:26]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5988005150
```text
[图片]

@Ray-T-r 亲爱的作者请重新打开工单或者给我一个重新打开工单的权限

[图片]
```
- **F04** `[2026-10-05T05:25:32]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5988644569
```text
[图片]

作者已使用秘技·閉關鎖國
```
- **F05** `[2026-10-05T05:33:26]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5988721624
```text
[图片]

[图片]

嘿Claude code，我的仓库被操。！了，请你帮我删除所有工单。
```
- **F06** `[2026-10-05T07:44:17]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5990251421
  - *(回复对象引用摘录：读了整篇。把玩梗的部分和技术部分分开说几句。 站得住的三点： 1. 反射 intermediary / srg 的问题是真的。硬编码字符串的反射调用没法靠启发式分析稳定还原，这个判断我同意。你提的用 ASM Transformer 劫持 getMethod / getField )*
```text
亲爱的女士你好，很明显你的溜溜梅并没有阅读所有上下文不然他会马上五体投地的赞同我的观点。

1. 既然作者是一个溜溜梅重度用户那么他完全可以使用溜溜梅力大砖飞的给unsafe，methodHandles等所有反射手段覆盖了，JNI甚至也可以编写一个本地人来hook所有JNI函数走Remap，更何况[使用native的Mod](https://modrinth.com/mod/yes-steve-model)并不多。。
2. 十万年做不出来、地质年代内不可能是完全正确的因为他就是没有任何跨版本架构设计，如果要溜溜梅来维护所有版本的所有mod针对性修复那么五个Claude Max 20x都维护不过来，就像猴子排序是理论上最快的排序、RSA理论上可以破解，只是算力问题一样。
3. 他就是AI写的，且他的溜溜梅大脑过于低级甚至没什么设计哲学只是纯粹的在力大砖飞，所有人都在骂这一点反而我是骂的最少的。

[图片]

很显然我甚至不知道这句话在哪我就被扣了个高帽。
```
- **F07** `[2026-10-05T07:51:03]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5990340603
  - *(回复对象引用摘录：我把仓库拉到 HEAD [1aa478e](https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/commit/1aa478eaac3ccfd143c820ac57ab718225c4ab9c)（就是你引用的那个 comm)*
```text
你要不滚犊子吧，你的上下文比作者的阴茎还要短。
```
- **F08** `[2026-10-05T08:05:33]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5990532952
```text
@JohnRichard4096 让你的溜溜梅滚
```
- **F09** `[2026-10-05T08:38:27]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5991020381
```text
哦不，这个溜溜梅在被骂了之后决定给自己的作者的大名从自述里削除

## Before

[图片]

## After

[图片]
```
- **F10** `[2026-10-05T08:38:44]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5991024521
```text
哦，邮箱也被消除了
```
- **F11** `[2026-10-05T11:26:44]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5993496799
  - *(回复对象引用摘录：请使用你的大脑自行阅读思考并回复，而不是使用AIGC内容随意水过去（谁家AI分析对轰AI项目） [Issue #39](https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/39) 和本Issue已经说的很明)*
```text
压力一个溜溜梅？
```
- **F12** `[2026-10-05T12:26:43]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5994419351
  - *(回复对象引用摘录：报14奥，这个号是我的agent，我当时让她盯着下这个仓库但是忘记下掉她的gh cli了，发了巨多糖b内容，给大家看到了一些非常煞笔的东西（ 欢迎来使用我的下游，我重构并移除了所有VibeCoding的代码😋 https://github.com/JohnRichard4096/)*
```text
误伤了😭，抱歉！
```
- **F13** `[2026-10-05T13:29:12]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5995456378
```text
给我支气管和鼻窦笑疼了。
```
- **F14** `[2026-10-05T13:43:29]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-5995707933
  - *(回复对象引用摘录：我觉得我们可以写一个加载这个Mod就自动Boom的mod)*
```text
额只要加载任何随机mod他就会boom了，甚至不用故意boom
```
- **F15** `[2026-10-06T07:20:36]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6011413490
  - *(回复对象引用摘录：虽然我没有也不打算亲自品鉴这玩意在游戏中的实际表现，但显而易见地，这个缝合怪一定难以解决这样一个问题： forge系重量级选手对MC特性有着诸多修改，而fabric这种轻量级的修改相对较少。那么本项目的修改情况如何呢？ 假设侧重于forge系的重量级修改，那么要如何保证那些依赖于)*
```text
很明显正确的解法是在neoforge上加装一个Fabric然后建立一个neoforge patch database来自动化修复mixin。
```
- **F16** `[2026-10-06T07:26:32]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6011498532
```text
https://github.com/user-attachments/assets/0cc08a4c-000a-496c-a17b-f27409fb56b0

当然为了防止有人认为我在放狗屁纸上谈兵昨天晚上我给我的方案讲给了Sonnet 5.5在书写了不到300行代码的POC（使用不超过500k token），成功在neoforge加载了Fabric版本的Sodium、ViaFabricPlus和LiquidBounce，可能使用了比Forbric节省了10倍以上token吧。
```
- **F17** `[2026-10-06T07:32:22]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6011579008
  - *(回复对象引用摘录：虽然但是，“与此同时，这是forbric”这张图是出自 [https://github.com/mc-meme/mc-meme/commit/15771a8aa2c2a1d431e092be261cb18359bac060](url)吧)*
```text
无论他出于哪这个图都不太准确甚至有点捧他了，看着没什么缺点
```
- **F18** `[2026-10-06T11:11:43]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6014987967
  - *(回复对象引用摘录：> 作者正在兼容萌趣的世界 [1075dc8](https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/commit/1075dc80d76835fe336cd0f2d31ddf4b89717e3a) [图片] > [ee4)*
```text
[图片]
```
- **F19** `[2026-10-06T15:09:45]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6019246980
```text
https://www.bilibili.com/video/BV1U4pP6SEiH/

国产Forbric 1.20.1替代品溜溜梅加载器视频震撼发布，能战胜intermediary、srg、forge的patch对fabric mixin的影响。

很显然我做这个只是为了证明作者过于愚蠢以及我有能力和资格去骂他，一点设计哲学和设计思路都没有直接让溜溜梅开始力大砖飞。

[图片]

顺便一提这个poc版本只用了874k tokens（sonnet 5.5）且没有compact过一次。不知道比这个项目节省了多少，我跟溜溜梅讲了我的设计思路并且一直阻止溜溜梅走他自己的想法而已。

如果作者持续装逼这个项目可能在我开学之后上课摸鱼期间写完。
```
- **F20** `[2026-10-06T18:44:09]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6023081817
  - *(回复对象引用摘录：[67](https://zh.wikipedia.org/wiki/6-7)，[老大](https://zh.wikipedia.org/wiki/%E7%A7%91%E6%AF%94%C2%B7%E5%B8%83%E8%8E%B1%E6%81%A9%E7%89%B9)能不能出)*
```text
你这不是已经学习到了吗。
```
- **F21** `[2026-10-07T01:49:17]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6029147267
```text
本文章（更多上下文版）已发布到：https://cubk.cn/articles/evaluate-forbric

并以[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.en)授权，以防作者削除本评论或仓库。
```
- **F22** `[2026-10-07T10:40:39]` https://github.com/Wgpy66/Minecraft-Forbric-mod-loader/issues/38#issuecomment-6036209111
```text
充能面包，给我发了几百条邮件
```
- **F23** `[2026-10-07T22:37:15]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6048285938
```text
不幸的，作者疑似开学了或者被 Anthropic 封号了。Forbric疑似坠毁。
```
- **F24** `[2026-10-10T03:51:46]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6093480889
```text
很显然这个为了砖头国防部发射台的粉丝已经狗急跳墙，举报了我的视频里的recaf和modmenu是广告推广，将我的视频成功限流

[图片]

[图片]

[图片]
```
- **F25** `[2026-10-11T00:54:00]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6103948256
```text
https://cubk.cn/articles/design-philosophy-through-openclaw

亲爱的作者你好，一篇最新的文章送给你参考，希望你以后可以Vibe出更好的东西
```
- **F26** `[2026-10-15T23:29:25]` https://github.com/Ray-T-r/Minecraft-Forbric-mod-loader/issues/59#issuecomment-6204432401
  - *(回复对象引用摘录：[图片] [图片] 值得一提的是，疑似RayT女士的亲儿子跑到他爹视频评论区下面哈气了。笔者向这种舔狗孝子精神致敬😀 ## 补充 [图片] 并且 [UID7836213](https://space.bilibili.com/7836213) 女士**似乎**已经快要急的在被窝里)*
```text
背后的原因令全球变暖。
```

---
## 六、[Tier-2 对照仓] 关联组织 `OpenYSM`（`NoSteveModel` 共用马甲）代表性原文摘录

> **纯度警示**：`cubk1` 为 `OpenYSM` 组织核心成员之一（在 `YSMParser` 中亲笔提交最近 7 条核心 commits，且博客有对应文章 `/articles/lifting-ysm-mxc-format`），但以下文档与评论在 GitHub 上均由组织共用马甲 `NoSteveModel`（或整活伪装的 `TartaricAcid` git author）发布，部分段落含明显多人协作/偏正式声明腔（如出现“综上所述”“我们团队”“敬请期待”等 `cubk1` 个人日常罕见词）。**仅供交叉比对参考，严禁计入 `cubk1` 个人纯词频/黑名单量化统计！**

### O01. `OpenYSM/.github/profile/README.md`
- URL: https://github.com/OpenYSM/.github/blob/main/profile/README.md
```markdown
# OpenYSM
我们的项目有：
 - [YSMParser](https://github.com/OpenYSM/YSMParser) - 通用.ysm模型格式解密工具
 - [YSM-Report](https://github.com/OpenYSM/YSM-Report) - YSM分析报告
 - [OpenYSM](https://github.com/OpenYSM/OpenYSM) - YSM 2.6.5 开源

项目随时可能被未知力量下架，请尽量下载备份！

为了防止我们走散，请加入Telegram频道： https://t.me/NoSteveModel
```

### O02. `OpenYSM/OpenYSM/README.md` — `Farewell thoughts`（YSM 开源事件告别宣言，完整原文）
- URL: https://github.com/OpenYSM/OpenYSM/blob/1.20.1-forge/README.md | 提交记录显示 `2026-08-02` `goodbye`
```markdown
# Farewell thoughts

YSM已经官方开源，我们的目标已经达成，所以是时候收场了。

**说好了要进行一场别样的迭代大战，现在怎么跑路了？**

**这确实是我们原本的想法，但是现在YSM官方开源了，我们应该让步**，对于我们对YSM的改进，例如UI改进，加载改进，内存优化，GPU渲染等我们相信官方开源的YSM也会逐步实现，所以，我们的目标达成了，我们跑路了！没必要留恋，抛下执念转向官方的生态，才是正确的。

## 开源到底是不是"既定的"

YSM最终转向开源是我们两个月以来施压的结果，一些TartaricAcid先生的孝子贤孙总是用"YSM其实早就想开源了，开源是既定的"这种愚蠢的借口否定我们的努力，我只想说我相信如果没有YSMParser/OpenYSM出现YSM几年内都不可能开源，如果开源是既定的，何必继续花几千元续费花费5000人民币购买的VMProtect。

许多人在指点江山之前并不了解VMProtect的付费机制，首次购买后发放的版本本身即可永久使用，每年续费只是为获取更新服务，即便不续费，原有版本也不受影响。如果不追求更新，可一直正常使用。所以"因续费不起VMProtect而开源"的说法根本站不住脚。更何况近期更新内容几乎都与ARM/MacOS支持相关，[而作为一个官方能说出玩游戏就好好用windows的mod我相信他们根本不会在意MacOS用户](https://web.archive.org/web/20240730025323/https://github.com/TartaricAcid/ysm/issues/79)，根本无需为此续费。他们续费就是还想用最新的VMProtect继续保护这一套模型壳子。（无法防止倒卖，只能防止修改，然而倒卖的人根本没心情修改）

YSM的团队看到开源版本蓬勃发展，各种改进与移植层出不穷时，他们意识到如果不做一个官方开源抢占生态迟早会被OpenYSM篡位，闭源版本那么几个人（可能高达一个甚至两个）开发不可能写的过开源社区，开源社区有的是人乐意去移植到他们从来没有关心过的版本，[支持他们从来不支持的操作系统](https://web.archive.org/web/20240730025323/https://github.com/TartaricAcid/ysm/issues/79)，看到自己的生态风雨飘摇了，才会决定开源。

**我们研究他的加密，实现解密，反渲染，以及重新实现YSM新版本的所有功能，都是我们为了这个目标付出的努力，不能被开源是既定的否定，我们相信如果YSMParser/OpenYSM不出现，YSM几年之内都不能开源，这种破坏自己亲手建立起来的秩序的行为任何人都干不出来。**

![vmp.png](images/vmp.png)

当然无论如何，开源是一个Mod发展的正道，不说完成度怎么样，开源了就是好，TartaricAcid、番茄布丁等YSM开发者就此事最终做了一个正确的决定，致敬。
```

### O03. `OpenYSM/YSMParser/README.md` — 中文总览、FAQ 与讽刺鸣谢段（完整原段）
- URL: https://github.com/OpenYSM/YSMParser/blob/main/README.md
````markdown
## 简体中文

[切换到 English](#english)

### 总览

[是，史蒂夫模型](https://github.com/YesSteveModel)是一款[《我的世界》](https://www.minecraft.net/zh-hant)模型载入模组。由于作者[TartaricAcid](https://github.com/TartaricAcid)拟似患上[偏执型人格障碍](https://zh.wikipedia.org/wiki/%E5%81%8F%E5%9F%B7%E5%9E%8B%E4%BA%BA%E6%A0%BC%E9%9A%9C%E7%A4%99)，在原有的不安全加密方案出现公共攻击之后为了保护他的兒子，使用C++重写了加密和渲染，且渲染使用C++编写完全为了防止Java Hooks导出模型。为了防止社区认为他是精神障碍患者，其在[Modrinth主页](https://modrinth.com/mod/yes-steve-model)上声称使用被盗的VMProtect和没有缓存的jni渲染是极大的提升了渲染效率。

本项目提供了完全解密其C++重写版本的加密及所有旧版本加密的方案。

![1](images/platform.png)

### 功能

- 支援全部格式版本
- 当模型仅保存顶点/法线/UV 时，自动还原BlockBench的 origin、size、pivot、rotation与各面uv字段
- 还原工程文件： `models`、`animations`、`controller`、`textures`、`sounds`、`lang`、`avatar`、`ysm.json`

#### 格式支持

| 格式 | 支援 |
|------|------|
| V1 | ✅ |
| V2 | ✅ |
| V3 (`format` < 4) | ✅ |
| V3 (`format` 4 ~ 15) | ✅ |
| V3 (`format` > 15) | ✅ |
| V3 (`format` ≥ 26) | ✅ |
| V3 (`format` ≥ 32) | ✅ |

### 教学

1. 构建或者[下载](https://github.com/OpenYSM/YSMParser/releases)符合您的作业系统的可执行文件
2. 创建一个输入目录，将所有需要解密的.ysm文件放入
3. 运行命令列

```bash
YSMParser -i <输入目录> -o <输出目录> [-v] [-j <线程数>]
```

| 参数 | 说明 |
|------|------|
| `-i, --input` | 输入目录（必须），将处理其中的全部 `.ysm` 文件 |
| `-o, --output` | 输出根目录（必须） |
| `-v, --verbose` | 详细输出模式（强制单线程） |
| `-j, --threads` | 并行线程数（默认 `0` = 自动检测 CPU 核心数） |
| `--version` | 显示版本号 |

示例：

```bash
# 所有文件放入input文件夹
YSMParser -i input -o output
```

### 构建

环境：
- CMake ≥ 3.12
- C++20 Compiler


#### 可执行文件构建

```bash
# 配置 (Windows x64 Release)
cmake --preset x64-release

# 编译
cmake --build --preset x64-release
```

#### WASM构建

```bash
# Node.js
cmake --preset wasm-release
cmake --build --preset wasm-release

# Web
cmake --preset wasm-web-release
cmake --build --preset wasm-web-release
```

WASM构建需要EMSDK环境变量指向Emscripten安装目录。

### FAQ

**Q：为什么还原出的模型参数（如长宽高、旋转角、中心点）与我的未加密原文件不同？**

**A：** 因为 YSM 导出会将模型 **“烘焙”** 为最底层的顶点和面数据，丢失了原本直观的尺寸参数。为了让模型能在 BlockBench 中再次编辑，YSMParser 使用了**几何反推**算法，通过点和面重新“猜”出模型的参数。由于多种不同的参数组合能拼凑出完全相同的外观，因此反推参数可能与原文件有出入，但请放心，**模型在实际渲染时的视觉外观是完全一致的**。

**Q：为什么我还原出来的模型完全错位，甚至方块扭曲崩塌了？**

**A：** 这通常是因为**几何反推算法出现了误判**。如果原模型包含极其复杂的嵌套旋转、极近的重合顶点或非标准几何体，算法可能会算错特定骨骼的中心点（Pivot）或旋转方向，从而导致关联部件错位或崩塌。如果您遇到了这种情况，欢迎提交 Issue 并附带出错的 `.ysm` 文件。如果条件允许，请尽量附带该模型的未加密原文件，这会对我们优化算法、修复问题提供极大的帮助！

### 鸣谢

- [TartaricAcid](https://github.com/TartaricAcid): 使用VMProtect并misconfiguration导致所有关键函数没有被加密并随机按压数字小键盘为[ChatGPT 4o(Free tier)](https://chatgpt.com/)推荐的加密算术输入新的魔数
- [Ivan Permyakov](https://vmpsoft.com/): 创建VMProtect
- [Geoff Pike](https://github.com/google/cityhash): 创建CityHash64
- Makoto Matsumoto: 创建MT19937_64
- Scott Arciszewski: 创建XChaCha20
- [ChatGPT 4o](https://openai.com/zh-Hant/index/hello-gpt-4o/): 帮助[TartaricAcid](https://github.com/TartaricAcid)创建加密方案

#### 依赖库

所有依赖以源码形式vendored在`external`下。

| 依赖 |
|------|
| `zstd` |
| `zlib` |
| `cityhash` |
| `xchacha20` |
| `AES` |
| `md5` |
| `cpp-base64` |
| `fpng` |
| `json` |
| `CLI11` |
````

### O04. `OpenYSM/YSM-Report/REPORT.md` — 摘要、引言与研究成果关键原段（全文 24,209 字符 / 7,471 汉字）
- URL: https://github.com/OpenYSM/YSM-Report/blob/main/REPORT.md | 发布时间: `2026-05-04` | Commit Author: `NoSteveModel`
```markdown
# Yes Steve Model 分析

## 摘要

本文以YSM 2.6.4 (Forge,Minecraft 1.20.1)为主要研究对象，围绕新版YSM的加密体系、序列化协议、几何反推与网络通讯四条线索展开系统逆向分析。研究素材包括：从客户端导出的加密模型样本、明文模型工程、解密解压链路各阶段的中间数据、Native DLL。

研究表明，新版YSM已不再沿用旧版Java层的AES-CBC方案，而是在Native层构建了由魔改CityHash64、参数链式更新的 XChaCha20、MT19937_64流密钥异或、魔改Zstd组成的多级保护链。其解压结果亦非任何已知格式，而是面向运行时对象系统的紧凑序列化流，版本号将其分为三个互不兼容的协议族。在最新一代格式中，模型工程被预渲染为纯几何顶点，工程层的origin、size、pivot、rotation与各面 UV 框被完全擦除，这也是还原到工程的最大挑战。

本文给出了一套针对该格式的完整还原方案。在解密层，通过动态调试穿透VMProtect、对照官方实现还原魔改CityHash与魔改Zstd的常量与控制流。在反序列化层，通过样本差分与版本对照，梳理出三代格式各自的对象骨架与字段阈值。在反渲染层，基于Blockbench立方体的特性，设计了完整的反渲染算法。在网络协议层，通过对Custom Payload通道的握手分析，还原了其数据包的用途，模型传输和加密的过程。本文同时回顾了V1 / V2历史格式的加密结构，以补完YSM三代加密的进化史。

相较于现有依赖启发式字符串搜索、仅能解密单一格式的开源项目，本工作从加密算法、序列化协议、几何还原与网络通讯四个维度建立了完整的技术图景，验证了"客户端必须能解密"这一根本约束下，任何客户端侧的加密方案最终都可被穿透。本文可为Minecraft模组安全分析、复杂渲染模组的逆向研究，以及 DRM 系统的设计参考提供方法论支持。

## 引言

[Yes Steve Model（YSM）](https://modrinth.com/mod/yes-steve-model)是一款将Minecraft模型加载Mod，模型基于基岩版模型动画架构（[Entity Modeling and Animation](https://learn.microsoft.com/en-us/minecraft/creator/documents/entitymodelingandanimation?view=minecraft-bedrock-stable)）。

自YSM早期版本就添加了模型加密系统，允许模型创作者使用YSM提供的DRM系统加密模型原始文件到YSM格式文件，仅允许YSM读取而无法在Blockbench等模型编辑器中打开。

最早期的YSM(1.1.5-)版本提供了简单的，基于AES-CBC等简单的Java层加密手段，加密Blockbench工程文件，但是除了简单的Java混淆没有提供任何保护，很快出现了直接逆向解密逻辑的解密和[Mixin在解密方法挂导出代码直接导出解密之后的文件](https://github.com/NekoyaHouse/nsm/blob/ysmdumper/src/main/java/me/chirin/ysmdumper/mixins/DecryptUtilsMixin.java)等攻击方案。在出现了众多攻击手段之后，YSM作者开源了旧版本YSM(1.1.5)，源码发布在[YesSteveModel/LgeacyYSM](https://github.com/YesSteveModel/LgeacyYSM)。

YSM作者为了解决这个问题，1.2.0版本起，YSM将模型保护的核心逻辑使用C++重写，编译为dll和so，并使用 VMProtect加壳和虚拟化，并将渲染也使用C++重写，这导致了明文的模型数据完全不经过Java层，在虚拟化的加持下在很长一段时间之内确保了被加密的模型*绝对*安全。为了进一步提高安全性，在2025年的版本更是推出了第三代加密方案，在完全提前渲染模型，只保留必要的顶点信息，不保留任何原始Blockbench工程的资源，相当于从工程文件编译为了YSM的定制格式，且在VMProtect的虚拟化的加持下，所有相关代码均由虚拟机执行，而完全从反编译中隐藏，这不可估量地提高了逆向成本，使保护与逆向之间的对抗形成了压倒性的不对等。

![img1](assets/img1.png)

> 出自[YSM文档 - 加密格式说明](https://yesstevemodel.github.io/wiki/type/#%E5%8A%A0%E5%AF%86%E6%A0%BC%E5%BC%8F%E8%AF%B4%E6%98%8E)

那么，这个YSM第三代加密方案是否真的绝对安全？第三代加密使用了哪些算法，哪些技术？从已经预渲染大量必要的信息被擦除的情况下顶点数据恢复原始工程是否可能？

为了探究这些问题，我们的团队展开了研究。

...（中间约 17,000 字为 Native 逆向、CityHash/XChaCha20/MT19937/Zstd 算法、反序列化与几何反推细节）...

## 研究成果

至此，我们完成了对YSM三代加密格式与网络通讯协议的完整逆向。

我们的还原方案覆盖了YSM自项目诞生以来的全部加密格式：V1(标准 AES-CBC + zlib)、V2(增加 MD5 + JavaRandom 派生层)、以及 V3 全部子版本(`format < 4`、`4 ≤ format ≤ 15`、`format > 15`)。任意一份历史或当前的.ysm件我们都可以处理。

针对YSM第三代中模型被预渲染为纯顶点、工程层结构被完全擦除的情况，我们设计并一套链式推导方案，从只剩法线、顶点位置和UV的数据中恢复出origin、size、pivot、rotation与六面UV框，导出可在Blockbench中正常打开、编辑、再导出的标准工程。这意味着YSM的完全编译、无原始工程的保护技术在数学上并非不可逆。

我们梳理了YSM的Custom Payload通道协议，还原了硬编码引导密钥、会话密钥握手、Packet 1~5的作用，并解开了ServerCacheKey/ClientCacheKey双层加密实现了对客户端本地缓存的复制保护这条链路的。还原意味着，我们不仅能解密本地文件，也能截获并解密所有服务端按需下发的模型。

基于上述全部研究成果，本团队实现并开源了我们的项目：**YSMParser**——独立的YSM文件解析器，从加密`.ysm`文件出发，完整执行解密、解压、反序列化、反渲染、Json装配的全流程，输出Blockbench工程目录。
```

### O05. `NoSteveModel` 在 `OpenYSM/YSMParser` & `OpenYSM/OpenYSM` Issues 里的精选中文发言（8 条，供风格分岔对照）

- **O05-1** `[2026-05-03T16:08:57]` `@NoSteveModel` https://github.com/OpenYSM/YSMParser/issues/4#issuecomment-4366592042
```text
这块我确实没考虑过。但是你在购买了这个模组的付费模型之后，只相当于购买了使用权。这与你购买之后可以自行用制图软件修改的皮肤或者材质包不同：购买了这个mod的模型后，你自身作为消费者本人也不拥有任何修改的权利，我反而觉得这点是令人不解，甚至有点不公平的。这个工具的诞生是我和朋友的兴趣使然，我没有意图怂恿任何人去二次修改或倒卖别人发布的付费内容，我也不认为这个工具的发布会加剧这种现象。毕竟在这个工具发布之前的这段时间，尽管是加密的模型也被大幅度倒卖了，购买倒卖模型的人从来也不会关心这个模型是不是你创作的，是不是你拥有的。综上所述，我觉得逆向ysm的加密不会对你说的这些东西造成任何影响，这些东西本来就存在，以后还会继续存在下去，可能会改变形式，但是不影响本质。
```
- **O05-2** `[2026-05-03T16:55:42]` `@NoSteveModel` https://github.com/OpenYSM/YSMParser/issues/6#issuecomment-4366681706
```text
感谢你的关心 目前分析报告还在编写 之前我们用llm生成了一版 里面的内容过于冗长且混乱 几乎没什么可读性 所以我们为了方便阅读和理解 现在正在加急手敲
此外 除了这份报告 我们目前还在推进一个后续的相关项目 届时会和大家正式见面 敬请期待
```
- **O05-3** `[2026-05-03T19:47:41]` `@NoSteveModel` https://github.com/OpenYSM/YSMParser/issues/7#issuecomment-4367013184
```text
已收到问题，感谢提供这么详细的测试和样本 这两个问题会在下一次更新中修复
简单说一下原因 这个bug是之前我们尝试把YSM Header与解压后的二进制数据做彻底剥离时没处理好遗留下来的
```
- **O05-4** `[2026-05-05T04:35:25]` `@NoSteveModel` https://github.com/OpenYSM/YSMParser/issues/20#issuecomment-4376555682
```text
1. 项目的头图是一张搞笑图片，请不要上纲上线，你就当这是表情包就行了
2. 如果你了解[TartaricAcid为了保护加密模型做了多少措施](https://www.ysm.rip/blog/yes-steve-model-technical-report)的话你不会认为我们说TartaricAcid偏执是不合理的。
3. 鸣谢中说的并非刻意贬低，TartaricAcid对现有加密算法的魔改仅限于随机修改几个数字脸滚键盘，以及他的VMProtect配置很烂也是事实。
```
- **O05-5** `[2026-05-05T11:05:46]` `@NoSteveModel` https://github.com/OpenYSM/YSMParser/issues/22#issuecomment-4378645757
```text
你好，请在反馈解密错误时附带上出错的 .ysm 文件，否则我们只能帮你算一卦。
```
- **O05-6** `[2026-05-05T14:03:09]` `@NoSteveModel` https://github.com/OpenYSM/YSMParser/issues/24#issuecomment-4379999608
```text
写的很好，看得出来你对Native的逆向也有过探索，社区多一些像你这样理性的人会好很多。作为团队中的逆向工程师，我同样认为只要解密工作在用户端就**永远无法**保证安全，在不追求收益成本比的情况下，往上堆叠多层密码学算法仅会拉长逆向工程展开的时间而不会影响结局。
对于你说的基于公钥密码学保护原创的做法我表示认同，并且这些也都是比较容易实现的，但作者团队貌似对模型的“只读”有执念，这有可能是因为历史遗留原因或是社区内部模型作者的意愿，在我第一次认识到这个模组的时候我和你的想法一样，我认为这很奇怪。不过有可能作者会在这一次之后正式启用这一做法？
还有，你所提到的基于**模糊的安全性**我比较感兴趣，~~可惜 [3mfsteg](https://github.com/roj234/3mfsteg)  仓库貌似是空的~~。（在我写完这篇评论后看到你上传了文件）。
```
- **O05-7** `[2026-05-07T01:57:43]` `@NoSteveModel` https://github.com/OpenYSM/OpenYSM/pull/5#issuecomment-4393584486
```text
native 还没写完，暂时不要使用，你接通了也不会提高太多 fps
```
- **O05-8** `[2026-05-07T04:24:42]` `@NoSteveModel` https://github.com/OpenYSM/OpenYSM/issues/4#issuecomment-4394153079
```text
我们团队目前缺乏高版本的开发经验，对于如何支持多个modloader与不同的Minecraft版本还没有什么头绪
如果有熟悉这方面的朋友，欢迎随时提交PR或者在这里进行讨论
```

---
## 七、给下游六维解剖官（`@cubk-dim-1..6`）的交叉印证速查锚点

> 仅提供基于本切片 Tier-1 原文的**可核验索引坐标**，供各维度深度量化与交叉印证：

1. **句法与衔接（→ `@cubk-dim-1`）**：
   - 段落级连续**“然后”起手**（见 `D03` #13、`D12` #34、`D14` #41，连续 2~3 段均以“然后……”领起）。
   - **超长无逗号急促流水句**（见 `F00` 第 4 段与 `D12` #34：`我想表达的是一些细节上会显著影响测试结果不能通过benchmark来彰显什么每个语言都有具体的应用场景`）与**极短冷面急停句**（`M10` `useless` / `D13` `上了` / `D03` `串的不像` / `D06` `仇恨驱动研究兴趣`）并存。
2. **标点与排版指纹（→ `@cubk-dim-2`）**：
   - **情绪叠打/错配标点**：`。？` / `。！`（`F00` `加载不了。？那没事了。！`、`F05` `我的仓库被操。！了`）、双句号 `。。`（`F06`、`D13` #38）、`！？`（`M20` `写不就是了！？`）、三句号 `。。。`（`D16` #48）。
   - **Markdown 超链接当冷笑话道具**：`F00` 密集塞入维基百科/抽象歪楼链接；但在 `D18` #69 亲口定调：`不被超链接裹挟是更高级的自由`。
   - **Release Notes 零话痨**：`b-launcher` 7 个版本 6 个空白/纯版本号，绝不写套话式“本次更新我们为大家带来了……”。
3. **原生态词库与独特用字（→ `@cubk-dim-3`）**：
   - 高频原生黑话/谐音直译：`溜溜梅`(LLM)、`本地人`(native)、`发射台`(Launcher/Loader)、`读我.妈的`(README.md)、`《我的手艺》`(Minecraft)、`砖头国防部发射台`(Forbric Mod Loader)、`令人蒙古`、`雷霆东西`、`正宗老狗屎`、`力大砖飞`、`许愿`（瞎 Vibe Coding）、`赤石精神`、`上桌`、`左右脑互搏`。
   - 混杂少量港台/日源汉字：`作业系统`（`F00`）、`伺服器`（`I01`）、`削除`（`F00`/`F09`/`F21`）。
   - **高频口语「给」代「把」字句**（跨仓库高度稳定交叉印证）：`M03` `你应该给他删了然后给这个“可视化自定义”放在启动器设置里`、`D12` `你一直给他拉出来站台干什么` / `给结果拉开区别`、`F00` `给默认渲染器Indigo操飞了`、`F09` `给自己的作者的大名从自述里削除`、`F16` `我给我的方案讲给了Sonnet 5.5`。
   - 自称双轨：装正经吐槽时用戏谑第三人称**“笔者”**（`F00`、`D02` #10），真情实感/日常答疑立即切回**“我”**。
4. **人格底色、情绪温差与社交边界（→ `@cubk-dim-5`）**：
   - **反差 1（对垃圾项目毒舌 vs 对真技术/真努力尊重）**：喷完 Forbric 后 24 小时手搓 300 行 POC 反杀（`F16`/`F19`）；被骂完转头支持 `OpusMC`（`D09` #30：“我一直反对的是用溜溜梅写狗屎……”）；见 Moon 原作者本尊直接夸 `Love your work`（`D07` #19）；见编译优化硬核读者纠错立刻回 `感谢建议，我会就此修订文章`（`D17` #58）；发现误伤路人立刻 `误伤了😭，抱歉！`（`F12`）。
   - **反差 2（开源维护直球绝不装客气）**：`M10` `useless` / `M09` `我不喜欢“聚合搜索”这个名字。` / `M08` `说白了就是我觉得微软雅黑的英文字体太丑了。` / `M06` `我梦到了一个新的主题系统，等我写就完了。` / `M11` `找个 ai 问一下怎么构建 java maven 项目`。
   - **反差 3（罕见内省时刻）**：`D11` #32 `我需要一些事情来做，让我忘记曾经的自己，compact conversation。`；`D06` #17 `仇恨驱动研究兴趣`；`P00` Bio 公开自嘲 `I only code with Claude and with Cursor I'm sorry` 并在 `R02`/`R04` README 直接贴 AI 花费账单。
