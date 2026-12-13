# A4 虚实融合文献库

A4 研究一个具体问题：真实背景不断变化时，怎样让人读清眼镜上的短文字，也能看清眼前的事物？网站面向企业设计师和研究团队。企业读者可以查结论、看适用条件、追溯论文。研究人员还可以比较实验设备、任务和测量方法。

## V4 页面

概览的星云和核心结论共用页面底色。57 篇论文可按研究领域或团队浏览，核心结论可按主题切换并跳转至论文。首屏默认深色，浅色偏好会保留。星图支持键盘和列表，关闭 WebGL 或启用减少动态效果时可使用静态版本。

已有 9 篇全文精读，提供速览、详读、出处和研究细节。新增的 4 篇覆盖眼位对比度测量、虚拟人脸的透明感、驾驶视频中的道路事件漏报，以及色块尺寸与偏色。文献库中的 RQ 有独立解释入口，测光指南、AROMA 和 Read-AR 的公式由本地 KaTeX 排版。完整离线包由维护者从含 PDF 和原图的工程构建。下方交接文档记录 V3 至 V4 的原始需求。

## 换窗口从这里开始

1. [当前状态和下一轮验收](handoff/STATE.md) 写明了 V3 已实现的功能、用户看完后的修改要求，以及哪些结论容易被误读。
2. [对话原文](handoff/CONVERSATION.md) 包含 22 条用户发言、57 条助手消息记录、7 条任务回执，按原位置展开了 16 条引用批注和 9 张图片。可直接跳到[九图改版要求](handoff/CONVERSATION.md#m063)、[动效参考](handoff/CONVERSATION.md#m069)和[新窗口委托](handoff/CONVERSATION.md#m085)。另有[子代理返回的正文](handoff/AGENT-REPORTS.md)。
3. [可复制的续接提示词](handoff/NEXT.md) 可以直接交给新窗口。优先使用本机同级目录 `a4-literature-hub` 内的完整工程。此仓库是交接时的公开快照。

**交接时点为 2026-12-13 06:24:28（北京时间）。** V3 经用户试读后仍需大改。首屏星云、动态聚类、核心结论轮换、速览解释和公式排版均列入下一轮。旧的 [SPEC](docs/SPEC.md)、[设计规范](DESIGN.md) 和 [视觉调研](docs/VISUAL_DIRECTION.md) 用于追溯历史决定，遇到冲突优先读后续用户反馈。

## 运行工程

仓库根目录即 React、TypeScript、Vite 工程。使用 Node.js 与 npm，Windows PowerShell 可将 npm 写为 npm.cmd。

~~~sh
npm ci
npm run dev
~~~

运行 `npm run build` 完成类型检查、生产构建和离线启动脚本复制。仓库提供 57 篇目录和 5 篇精读的展示字段。PDF、论文截图和个人批注收在维护者备份中。直接克隆可以检视和构建界面，验证原图和下载需要先恢复资源。

## 恢复完整工作资料

维护者登录 GitHub 后在 [Releases](https://github.com/WhateverKing/a4-literature/releases) 打开名为「A4 完整交接备份」的草稿，标签为 `a4-handoff-20261213`。保留草稿状态，内含仅供内部使用的研究资料。可在空目录执行以下命令取回三个文件。

~~~sh
gh release download a4-handoff-20261213 -R WhateverKing/a4-literature -p "A4-*.zip"
~~~

| 文件 | 内容 | SHA-256 |
|---|---|---|
| A4-conversation.zip | 主对话逐条 JSON、可读原文、子代理回报、9 张原图。分享凭证已移除 | `449d74b45fceca60e2892bd1036ad4f25c374ebaebe310ae2e6977d1ce5cf02c` |
| A4-workspace.zip | 228 个文件，含完整源码、历史文档、原始数据、31 份批注文件、57 份 PDF、10 张论文截图、当时的 dist 包。依赖由锁文件恢复 | `8f054dd67e0b76d46f79f24762ac56a04d150b147fd3a872e74f4313a18735c7` |
| A4-reading-materials.zip | 47 个文件，含最初的文献调研、附件和草稿压缩包 | `668cb808a9f1c820cddd86c36b52d141b30b0e9623eba04f799efc59ee28c300` |

解压到新的独立目录，从 `a4-literature-hub` 运行 `npm ci`。压缩包内的 dist 是用户上次看到的 V3，源码还含之后的文案修改和新增依赖。先留好该版本，再构建新版。仅需恢复图片与下载时，把完整工程中的 `public/figures` 和 `public/pdfs` 放到本地工程的对应目录即可。企业离线交付只给验收后的 dist 整包。
