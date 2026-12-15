# A4 虚实融合文献库

a4-review-library 保存 A4 综述网站的设计过程，也是文献库的数据与精读真源。书目数据在 [data/](data/)，精读入口在 [docs/reading/](docs/reading/)。综述正文在 [a4-review](https://github.com/zjut-id-research/a4-review)，另一个配套网页是 [OST 字色实验室](https://github.com/zjut-id-research/a4-review-colorlab)。

A4 研究一个具体问题：真实背景不断变化时，怎样让人读清眼镜上的短文字，也能看清眼前的事物？网站面向企业设计师和研究团队。企业读者可以查结论、看适用条件、追溯论文。研究人员还可以比较实验设备、任务和测量方法。

## V6 桌面版

概览的星云和核心结论共用页面底色。57 篇论文可按研究领域或团队浏览，核心结论可按主题切换并跳转至论文。首屏默认深色，浅色偏好会保留。星图支持键盘和列表，关闭 WebGL 或启用减少动态效果时可使用静态版本。

文献库默认打开核心 26 篇，包括重点阅读 14 篇、算法与模型 3 篇、略读 9 篇。可按阅读类别筛选，或切换到全部 57 篇。单篇详情呈现研究问题、中文摘要和发现，重点篇目按设计或研究视角展开。图表与参数可在同页查看，同组图可切换和放大。原稿与出处见[逐篇阅读目录](docs/reading/README.md)。

文献库中的研究问题有独立解释入口，测光指南、AROMA 和 Read-AR 的公式由本地 KaTeX 排版。完整离线包由维护者从含 PDF 和原图的工程构建，在包内运行「双击打开离线知识库.bat」。

## 接手开发

读 [AI 接手入口与代码地图](AGENTS.md)、[共用设计规则](docs/design-rules.md)和[两轮需求与验收进度](REQUIREMENTS.md)。用户提过的需求和修改按条记在 [需求与修改日志](docs/history/requests.md)。论文按 key 查 [论文索引](docs/PAPER-INDEX.md)，历史文档在 `docs/history/`。维护者本机的 a4-literature-hub 是本仓库的克隆，PDF、原图、批注和内部资料放在被忽略的目录里（见 AGENTS.md）。下方备份为 V3 历史版本。

## 运行工程

仓库根目录即 React、TypeScript、Vite 工程。使用 Node.js 与 npm，Windows PowerShell 可将 npm 写为 npm.cmd。

~~~sh
npm ci
npm run dev
~~~

运行 `npm run build` 完成类型检查、生产构建和离线启动脚本复制。仓库提供 57 篇书目和对应精读的展示字段。PDF、论文截图和个人批注收在维护者备份中。直接克隆可以检视和构建界面，验证原图和下载需要先恢复资源。

## 恢复完整工作资料

维护者登录 GitHub 后在 [Releases](https://github.com/zjut-id-research/a4-review-library/releases) 打开名为「A4 完整交接备份」的草稿，标签为 `a4-handoff-20261213`。保留草稿状态，内含仅供内部使用的研究资料。可在空目录执行以下命令取回三个文件。

~~~sh
gh release download a4-handoff-20261213 -R zjut-id-research/a4-review-library -p "A4-*.zip"
~~~

| 文件 | 内容 | SHA-256 |
|---|---|---|
| A4-conversation.zip | 主对话逐条 JSON、可读原文、子代理回报、9 张原图。分享凭证已移除 | `449d74b45fceca60e2892bd1036ad4f25c374ebaebe310ae2e6977d1ce5cf02c` |
| A4-workspace.zip | 228 个文件，含完整源码、历史文档、原始数据、31 份批注文件、57 份 PDF、10 张论文截图、当时的 dist 包。依赖由锁文件恢复 | `8f054dd67e0b76d46f79f24762ac56a04d150b147fd3a872e74f4313a18735c7` |
| A4-reading-materials.zip | 47 个文件，含最初的文献调研、附件和草稿压缩包 | `668cb808a9f1c820cddd86c36b52d141b30b0e9623eba04f799efc59ee28c300` |

解压到新的独立目录，从 `a4-literature-hub` 运行 `npm ci`。压缩包内的 dist 是用户上次看到的 V3，源码还含之后的文案修改和新增依赖。先留好该版本，再构建新版。仅需恢复图片与下载时，把完整工程中的 `public/figures` 和 `public/pdfs` 放到本地工程的对应目录即可。企业离线交付只给验收后的 dist 整包。
