# A4 文献网站 · AI 接手入口

先读本文件，再读 [需求与验收](REQUIREMENTS.md)，然后从本轮开始做。企业读者要能讲清研究发现、适用条件和依据，研究者要能追到具体实验。有新反馈时更新需求表里对应的那一行，其他仍然有效的需求保留不动。

## 规则与收尾

- 本仓库维护综述网站设计及文献库的数据与精读。综述写作在 a4-review，字色实验室的设计过程在 a4-review-colorlab。
- 开工先读用户规则：本机 `../a4-review/context/rules.md`，没有就看 <https://github.com/zjut-id-research/a4-review/blob/main/context/rules.md>。两个网站共用的交付与交互准则见 [docs/design-rules.md](docs/design-rules.md)，本站专用需求见 [REQUIREMENTS.md](REQUIREMENTS.md)。
- 收尾按 a4-review 的 `.agents/skills/a4-wrapup/SKILL.md` 执行：在 [docs/history/requests.md](docs/history/requests.md) 记录本次的需求和修改，按需更新通用规则、[网站设计规则](docs/design-rules.md)和 REQUIREMENTS.md，然后提交并推送。本仓库是公开仓库，提交前确认内容能公开。

## 仓库是什么

- 本仓库就是工程本身，本机同级的 `a4-literature-hub` 是它的 git 克隆，不再单向复制。本机改完 `git push`，云端改完本机 `git pull`。开工前先 `git pull`，保存当前改动后再构建。
- 私有资料放在本机被 `.gitignore` 排除的位置，绝不提交：`public/pdfs/`、`public/figures/`、`data/raw_annotations/`、`private/`（内部清单、本机记录等）、`.env`。云端克隆里没有这些，原图和 PDF 下载只能在本机验证。
- 提交前用 `git status` 确认没有带进私有文件，也不要把论文内部字段写进 `data/`。

## 分工规矩

主代理掌握整张需求表，按独立产物分工，每个子代理只拿到相关的行和文件。优先用经济模型，并说明实际用了哪个模型。收回子代理的结果时要看改动和真实页面，合并后按读者路径走一遍。每批结束都更新同一张表的状态、证据和下一步；能继续就直接推进。历史文档只在需要查某个编号的疑点时才看。

## 读取预算（省额度）

| 不要整篇读 | 大小 | 改用 |
|---|---|---|
| `docs/history/` | 约 190 KB | 只按 REQUIREMENTS 引用的编号查，例如 `rg -n 'm063' docs/history` |
| `docs/images/` | 3 MB | 只在要对照九张参考图时看单张 |
| `data/papers_master.json` | 76 KB | 先看 [论文索引](docs/PAPER-INDEX.md)，再 `rg -n '<key>' data/papers_master.json` |
| `data/papers/*.json` | 5–33 KB/篇 | 只读要改的那一篇；字段定义见 `src/types.ts` 或 `schemas/paper.schema.json` |
| `src/readingCopy.ts` | 83 KB | 看索引的 `copy:L` 列，直接跳到那一篇对应的行 |
| `data/glossary.json`、`data/taxonomy.json` | 25 KB+ | 用 `rg` 按术语或标签 id 找 |
| `package-lock.json` | — | 不用读 |

## 代码地图

React 18 + TypeScript + Vite，单页应用，用 hash 路由，没有后端。数据都是构建时打包进去的 JSON。

**入口与状态**
- `src/main.tsx`：挂载页面，引入全局 CSS。`src/App.tsx`：口令门 → 页头、视图、速览抽屉、对比托盘。
- `src/state/AppContext.tsx`：路由（`#/overview`、`#/library`、`#/paper/<KEY>`、`#/compare`；`#/teams` 是带 `mode=teams` 的概览）、主题、读者视角、术语开关、对比篮。这些状态存在 localStorage 的 `a4hub_*` 键里。

**数据流**（论文内容分散在三层，改文案前先弄清楚改哪一层）
1. `data/papers_master.json`：57 条书目（元数据、领域、标签、团队、PDF 文件名）。
2. `data/papers/<KEY>.json`：精读详版，结构由 `schemas/paper.schema.json` 和 `src/types.ts` 定义。
3. `src/readingCopy.ts`：按 key 覆盖详版里的展示文案（一句话结论、要点、发现、边界、图注），在 `src/dataLoader.ts` 加载时合并。
4. `src/phaseOneReading.ts`：三篇论文的原文研究问题、分点中文摘要、方法说明，由 `PaperDetailView` 和 `StudyPanels` 使用。
- `src/dataLoader.ts`：合并以上几层，导出 `allPapers`、`papersByKey`、分类、团队、术语。
- `src/editorial.ts`：领域和关键词的中文名、优先级标签、引用格式、文案拆句工具。
- `src/data/presets.ts`：A4 Pilot 1 基线数据和对比预设。`data/teams.json`、`data/taxonomy.json`、`data/glossary.json`：团队、五类十四标签、术语表。
- `src/config/assets.ts`：PDF、配图基础 URL 和口令哈希，来自 `.env` 的 `VITE_*` 变量，见 `.env.example`。

**视图（`src/views/`）与对应组件**
| 页面 | 视图 | 主要组件和样式 |
|---|---|---|
| 概览：星云 + 核心结论 | `OverviewView.tsx` | `components/LiteratureGalaxy.tsx`（交互）、`literatureGalaxyLayout.ts`（聚类布局）、`literatureGalaxyScene.ts`（three.js 场景与辉光）、`styles/overview.css` |
| 文献库：检索、筛选、列表 | `LibraryView.tsx` | `QuickPeekDrawer.tsx`（速览抽屉）、`Badges.tsx`、`styles/explore.css` |
| 详读 | `PaperDetailView.tsx` | `PaperReadingBrief.tsx`、`StudyPanels.tsx`、`FigureStack.tsx`、`Lightbox.tsx`、`ReadingFormula.tsx`（KaTeX）、`PdfDownloadButton.tsx`、`styles/reading.css` |
| 对比 | `CompareView.tsx` | `CompareTray.tsx`、`data/presets.ts`、`styles/compare.css` |
| 全站 | — | `Header.tsx`、`Footer.tsx`、`PassphraseGate.tsx`、`GlossaryText.tsx`（术语悬停解释，配 `reading-explanations.css`）、`HighlightedText.tsx` |

- 设计令牌在 `src/styles/tokens.css`，全局样式在 `src/styles/global.css`。早期设计规范在 `docs/history/V3-DESIGN.md`，仅作历史参考。

## 命令

```sh
npm ci
npm run dev            # 本地开发
npm run typecheck
npm run build          # 类型检查 + 构建 + 复制离线启动器到 dist/
npm run index:papers   # 书目或精读内容变动后重新生成 docs/PAPER-INDEX.md
```

Windows PowerShell 里写 `npm.cmd`。验收路径和检查项见 REQUIREMENTS.md 的「交付检查」。

## 目录

```
AGENTS.md / CLAUDE.md   AI 入口（CLAUDE.md 只是引用本文件）
REQUIREMENTS.md         现行需求、验收和进度（唯一的需求来源）
README.md               面向人的项目介绍、运行方法、完整资料恢复
docs/PAPER-INDEX.md     论文索引（自动生成）
docs/history/           历史：T1 对话原文、子代理回报、V2 规格、V3 交接、视觉调研、早期设计规范
docs/images/            T1 九张视觉参考图
data/  schemas/         内容数据及其 schema
src/                    前端源码，结构见上文
scripts/                构建后处理、离线启动器、索引生成
private/                （仅本机，已忽略）内部清单与本机记录
```
