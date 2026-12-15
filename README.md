# 这是什么 / what the fork is this hub
一个几乎由[4色大数溜溜梅](https://aistudio.google.com/docs/models/gemini-4-neon)通过深度研究[不支持安全连接的网站](https://cubk.cn)以及相关资料所整理的 cubk 文章风格指南。研究全程未使用破甲的[数字 bench 最大模型](https://api-docs.deepseek.com/zh-cn/news/news261214)与 [JAVA](https://zh.wikipedia.org/zh-hans/%E7%88%AA%E5%93%87%E5%B2%9B) 对此人类的大脑进行[反编译](https://github.com/morluto/rea)，但纯粹使用[可能导致判断为反代的动漫量](https://antigravity.google/docs/swarm) agent 进行许愿编程，直接给全站 36 篇博客连带 GitHub 上验过 Commit 的 16 篇 README、8 版 Releases 和 90 来条实名对线全部扒下，然后让[两](https://res1999.huijiwiki.com/wiki/6)个臭皮匠 cos 的诸葛亮左右脑互搏合出。

<img width="1263" height="1096" alt="Cache_4f33a1c769756f9f" src="https://github.com/user-attachments/assets/cf2cf748-45ce-49fb-875d-90ba9fad7e67" />

## cubk 是谁 / chat is that cubk
[cubk](https://github.com/cubk1)，19岁，是学生。沈阳北京两头跑，2018 年开始写代码，今年刚上大一水课读 CS，平时没事就逆向一下 JVM、ZKM、VMP 什么的，顺手拿 Java 和 C++ 写点东西，自称编程之外爱好写作。

## 文笔概要 / hey deepseek sum it up
> 懒得翻 `STYLE_GUIDE.md` 几万字大粪的看这个省流版

- **不是**“硬核不装逼”，**而是**捍卫有真货的装逼，打击空心许愿式炒作：有真货就大大方方装逼，从不写“架构优雅/极致丝滑”这种屁话，直接甩 24 小时搓出的 POC 或者实测 57 秒掉帧折线图糊脸上，轮到自己写得糙也毫不遮掩，AI 账单直接挂首页，甚至管自家工具叫“这个项目很愚蠢，只有一个 Class”
- **不是**“温和毒舌”，**而是**鲁讯性的骂：骂人很毒但标点极冷，锐评每千字粗口 5 个，叹号却只有 0.5 个，全靠普朗克时间、整型溢出这种离谱比喻把人干沉默，而且只骂垃圾项目和盲目洗地的孝子，骂前必亲自踩坑翻源码，绝不攻击作者出身也不开盒，更不反 AI，他自己开了一年多 Claude 顶配，只锤拿大模型往仓库里拉低熵屎文档的许愿狗
- **不是**“随性短小”，**而是**极端信息熵主义：该长的时候一篇逆向能写六千多字连县级市 GDP 和高铁 19 块钱票价都给你查明白，该省的时候 `b-launcher` 7 版 Releases 6 版直接交白卷，拒需求就回一个 `useless`

## 使用说明 / dont use it
此研究未经cubk本人许可，且研究方式完全与cubk的设计哲学相反，[许愿者](https://zh.wikipedia.org/wiki/%E6%B3%A8%E6%84%8F%E5%8A%9B%E4%B8%8D%E8%B6%B3%E9%81%8E%E5%8B%95%E7%97%87)与[他的溜溜梅](https://github.com/pashippercode/L.i.N.R.E)交涉时的提示词风格与 [xqc](https://www.twitch.tv/xqc) 的区别约等于滚木，本仓库中唯一体现“几乎由 ai 生成”的点在于该[读我.妈的](https://github.com/pashippercode/README.MaDe/blob/main/README.md)纯粹由碳基[脊梁骨显卡](https://www.hiascend.com/hardware/accelerator-card)在本地球部署的[小溜梅](https://www.bible.com/zh-TW/bible/40/GEN.1.26-30.CNV)生成。若您需要使用此仓库唤醒您使用的溜溜梅的 [cubk 人格](https://zh.wikipedia.org/wiki/%E5%9B%BE%E5%B8%95)，请注意其中可能的争议性语言与[恶意投毒](https://x.com/yumiacn/status/2125838349600686329)，并事先与 cubk 进行互相操。！然后把本目录丢进 `.agents/skills/cubk-writing/` 或 `~/.gemini/config/skills/cubk-writing/` 就行，写稿先看 `SKILL.md` 和 `references/memes-and-links.md`，再直接去 `corpus/` 里按题材 `grep` 几篇真原文对齐语感即可。

>写完可以跑一遍自带检查脚本，有红牌报错原地改净：

```bash
node scripts/lint-cubk.mjs --mode critique path/to/post.md
# 可选 mode: tech | critique | banter | readme | doc
```
