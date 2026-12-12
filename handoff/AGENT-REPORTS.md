# 对话引用的子代理回报

以下是各任务在当时返回的正文。旧版缺陷和阶段性判断请对照当前代码复查。第一项执行中断，仅保留已返回的内容。

## Codex V3 Visual & UX Overhaul

我会先用 impeccable 和 interface-design 技能梳理现有界面，再核对 A4 的项目规则与数据结构。验收会覆盖旧数据回退、文献筛选、图谱交互、对比流程及构建结果。

已查阅 A4 项目上下文和公共规则。现有数据包含 57 篇文献、11 个团队分组和 4 篇可直接对比的实证论文，我会用这些记录生成图谱与预设，并为尚未补齐的中文标题、速览要点和实验参数保留回退。验收时会比对受保护文件的哈希，并实测主要交互。

概览和文献库已接入真实数据，速览抽屉也已支持按当前筛选结果用方向键切换。数据里 2026 年实际有 14 篇，年度提示会显示实时统计。学者图谱的连线会依据共同作者和已记录的文献关系绘制。

---

## Codex Visual Reference & Color Harmony Research

我会用 impeccable 技能梳理文献库的视觉方向，先核对 A4 项目背景和公开参考，再把设计判断、CSS 色值与对比度验算写进指定文档。

现有设计规范已确定暖白纸面和深青主色。我会沿着这条基线配五个专题色，把颜色集中在图例、节点和环段，并逐组验算点标、文字与浮层的对比度。

已完成 [VISUAL_DIRECTION.md](<../docs/VISUAL_DIRECTION.md>)。本次只写入这一份文档，两段 CSS 均通过 PostCSS 解析。

**视觉方向**采用暖白纸面、石墨暗房和单一深青主色。五个矿物色集中在点标、图例与细环。关键词星云至少保留 60% 留白，团队星座固定节点位置，交互状态只加强直接关系。文档给出了双主题磨砂浮层和 140–320ms 动效参数。

| 专题 | 浅色 | 暗色 |
|---|---|---|
| 光学与对比度 | `#426C83` | `#8FB5CA` |
| 环境与干扰 | `#826844` | `#C4AE85` |
| 文字与配色 | `#6E6089` | `#B5A5CC` |
| 遮罩与补偿 | `#4D7464` | `#93B6A3` |
| 安全与评测 | `#8A5968` | `#C8A0AB` |

指定色对通过 WCAG 2.2 AA 阈值验算。四级墨色最低 **4.70∶1 / 5.28∶1**，五色实心标记最低 **4.05∶1 / 5.35∶1**，均按浅色／暗色顺序列出。

核心参考覆盖出版排版、研究索引、交互图解、浮层材质与工具界面。小红书公开索引未找到可核实的相关笔记，文档记录了检索范围，并补入可访问的中文《UI 风格图鉴》。[Stripe Press](https://stripe.press/) · [Anthropic Research](https://www.anthropic.com/research) · [Distill](https://distill.pub/2021/gnn-intro/) · [Apple visionOS](https://developer.apple.com/videos/play/wwdc2023/10076/) · [Linear](https://linear.app/now/how-we-redesigned-the-linear-ui) · [UI 风格图鉴](https://blueicx.github.io/ui-style-gallery/)

---

## 企业设计师首访复核与证据措辞审查

以下基于**首次访问视角**（桌面端浅/深色 + 移动端全页面实拍截图）与源码、`data/papers/*.json` 逐一核验，按**落地优先级（P0 → P1 → P2）**整理最值得调整的 UI/交互缺陷及中文过度推论修正方案。

---

## 一、UI 与交互审查（按优先级排序）

### P0｜破版、认知断层与直接误导（必须先修）

1. **【图谱 · 硬伤破版】学者图谱时间轴两端年份在桌面与移动端均被挤成两行（`200 / 6`、`202 / 6`）**
   - **定位**：[global.css:121](../src/styles/global.css#L121) 的 `body { overflow-wrap: anywhere; }` 叠加 [explore.css:91-92](../src/styles/explore.css#L91-L92) `.timeline-range input { width: 100%; }`，把两侧年份 `<span>` 压碎。
   - **建议**：给 `.timeline-range span` 加 `white-space: nowrap; flex-shrink: 0;`，并将 `input` 改为 `flex: 1; min-width: 80px; width: auto;`。

2. **【扫读 · 伪语义高亮误导】速览抽屉与正文的数字高亮按“奇偶顺序”着绿/橙色，破坏数据语义**
   - **定位**：[HighlightedText.tsx:3-27](../src/components/HighlightedText.tsx#L3-L27)（可见于 `desktop-peek.png`）。
   - **问题**：第 1 条恰好 `p = 0.014` 绿、`p = 0.038` 橙，让用户误以为“绿=正向、橙=负向”；但到第 3 条，`3 lx`（反而是视疲劳更高的差条件）被标绿、`3200 lx` 被标橙，`2000 nits` 因正则漏配 `nits` 未标，`p = 0.011` 被 `limit=2` 截断；且原文暴露了代码下划线 `r_rm = 0.05`（[PFXTY23Z.json:107](../data/papers/PFXTY23Z.json#L107)）。
   - **建议**：取消奇偶交替双色，统一使用**单一中性浅高亮色**（或仅对显式语义标记着色）；正则补上 `nits?`；将 `r_rm` 改为排版规范的 `rᵣₘ` 或 `重复测量相关 r = 0.05`。

3. **【实验对比 · 视图割裂与反直觉操作】摘要漏掉 A4 基准、坐标轴翻转 90°、首屏零数据行、添加文献清空预设**
   - **定位**：[CompareView.tsx:38-44](../src/views/CompareView.tsx#L38-L44)、[CompareView.tsx:179-182](../src/views/CompareView.tsx#L179-L182)、[compare.css:10-32](../src/styles/compare.css#L10-L32)（可见于 `desktop-compare.png`）。
   - **问题**：
     1. 勾选「A4 预实验基准」并固定在下方首列，但上方 `ExecutiveSummary` 因 `if (!paper || !exp) return []` 把 A4 基准直接过滤掉了，导致上下列数不一致；且上方是“维度为列、论文为行”，下方突然翻转成“论文为列、维度为行”。
     2. 桌面首屏被「3 预设卡 + 工具栏 + 4 栏摘要 + 超高表头」占满，**首屏一行实验数据都看不到**；`Chapiro et al., 2026` 表头实验下拉框被截断为 `Exp 1: 光学台架主观心理物理i ∨`。
     3. 默认 4 篇态（`isDefault === true`）下从右侧下拉选 1 篇点「+ 添加」，会直接清空默认 4 篇只剩 1 篇。
   - **建议**：
     - 精简或可折叠 `ExecutiveSummary`（并纳入 A4 基准），或直接把核心 4 维高亮置顶在矩阵前 4 行，保持统一坐标轴并让桌面首屏直接露出前 2–3 行对比数据；
     - 表头下拉框仅显示短标签（如 `Exp 1 · 光学台架主观评测`），并压缩表头内边距与期刊名行数；
     - 默认态下把 4 篇视为已选，或在选满 4 篇时明确提示“已选满 4 篇，请先移出一篇再添加”，避免点“添加”反而清空列表。

4. **【扫读 · 列表无法识别已精读内容】文献库卡片缺少一句话结论与“已精读 / 预印本”状态标识**
   - **定位**：[LibraryView.tsx:200-209](../src/views/LibraryView.tsx#L200-L209)、[QuickPeekDrawer.tsx:77](../src/components/QuickPeekDrawer.tsx#L77)（可见于 `desktop-library.png`、`desktop-peek.png`）。
   - **问题**：卡片面积大但信息空，5 篇已全文精读（含原图与实验对比数据）与其余 52 篇仅编目条目在卡片上看不出差别；预印本（Choudhary 2026、Kim 2026）也未在标题旁给出显性「预印本」徽章，只在灰色期刊栏小字里带过。
   - **建议**：在卡片中为已精读文献展示 1–2 行截断的核心摘要或「已精读 · 含原图/参数」轻量标签；对 `itemType === 'preprint'` 统一加显性「预印本（未评审）」弱告警徽章（卡片、速览、详读、对比表头同步）。

---

### P1｜视觉秩序、信息架构与高感知体验打磨

5. **【首屏 · 移动端标题孤字折行 & 桌面首屏图谱底部被裁切】**
   - **定位**：[OverviewView.tsx:183-207](../src/views/OverviewView.tsx#L183-L207)、[explore.css:3-14](../src/styles/explore.css#L3-L14)（可见于 `mobile-overview.png`、`mobile-dark.png`、`desktop-overview.png`）。
   - **问题**：
     1. 移动端主标题断成 `AR 文字可读性与视觉补偿知 / 识库`，“知/识库”被腰斩；
     2. 桌面端 `Hero + 不可点击的三步引导条 + KPI 栏` 垂直占用偏高，把星云图谱压到首屏底边，最底行的「对比度感知 / 暗黑与极性 / 基准与原型」胶囊刚好被首屏裁切一半。
   - **建议**：移动端 `.editorial-hero h1` 降为 `22px` 或拆行控制为 `AR 文字可读性与 / 视觉补偿知识库`；桌面端将 3 步引导并入 Hero 右下/副栏或默认收紧 Hero `padding`（`22px 28px`）与 `.map-section` 上边距（`20px`），让星云图谱完整落入 1440×900 首屏。

6. **【全局顶栏 · 全局控件在非详读页“点了没反应”】**
   - **定位**：[Header.tsx:30-36](../src/components/Header.tsx#L30-L36)。
   - **问题**：「设计视角 / 研究视角」与「术语提示」图标常驻顶栏最醒目位置，但仅在 `PaperDetailView` 生效；首次访问者在概览/文献库/图谱/对比页点击时完全没有视觉变化，极易误判为功能失效。
   - **建议**：要么将其下沉到详读页工具条，要么在切换「研究视角」时于非详读页弹出轻提示（如“已切至研究视角：详读页将展开统计细节与完整实验参数”），或在卡片/对比页也联动显示研究级字段。

7. **【图谱 · 星云图谱文字压线 & 学者图谱两套分类命名冲突】**
   - **定位**：[OverviewView.tsx:17-24, 122-148](../src/views/OverviewView.tsx#L17-L24)、[TeamsView.tsx:129, 146, 195](../src/views/TeamsView.tsx#L129)（可见于 `overview.png`、`desktop-teams.png`）。
   - **问题**：
     1. 星云图谱中，每个领域主圆下方的关键词连线都**直接穿过主领域加粗标题文字**（如「光学与对比度」「文字与配色」正中被弧线贯穿），且底行胶囊距 `viewBox` 底边仅 11px，显得拥挤。
     2. 学者图谱上方图例叫「光学与对比度 / 环境与干扰 / 文字与配色 / 遮罩与补偿 / 安全与评测」，下方 5 个泳道标题却换成了「光学测量 / 户外与工业场景 / 界面与配色 / 补偿与遮挡 / 评测与原型」，同屏两套相近命名制造认知混淆；且双环圆点（已精读）与合作弧线（穿过 `Virginia Tech / MSU` 文字）缺少图例说明。
   - **建议**：星云图谱连线起点改为绕开标题或让标题上移/放圆内下方并扩大 `viewBox` 高度至 `375`；学者图谱泳道名称直接复用全局 5 大领域名，并在图例行末尾补上「双环点=已精读 · 弧线=共同作者/关联版本」，合作弧线控制点往左外扩避开团队文字。

8. **【扫读 · 详读页按钮名实不符 & 速览抽屉边界警示落至折叠区外】**
   - **定位**：[PaperDetailView.tsx:139-142](../src/views/PaperDetailView.tsx#L139-L142)、[QuickPeekDrawer.tsx:85-86](../src/components/QuickPeekDrawer.tsx#L85-L86)（可见于 `desktop-paper.png`、`desktop-peek.png`）。
   - **问题**：
     1. `desktop-paper.png`（Erickson 2020 综述，无实验参数）Hero 右下角仍显示 `∨ 展开完整实验参数`，既与综述身份不符，且点击后不是就地展开，而是跳转到第二个 Tab 底部，违背 `ChevronDown` 的就地展开预期。
     2. `desktop-peek.png` 底部图注被 Footer 拦腰截断且无滚动渐隐提示，最关键的「适用边界提醒（`boundary-alert`）」被完全挤在滚动区下方看不见。
   - **建议**：详读页按钮对非实证文献改称 `查看方法与框架 →`，并把向下箭头改为右箭头（暗示切 Tab 跳转）或改为跳转后自动 `scrollIntoView`；速览抽屉把 `boundary-alert` 上移至要点与配图之间（限 2 行截断），并为 `.peek-body` 底部增加轻柔渐隐阴影提示可滚动。

---

### P2｜移动端与细节打磨

9. **【移动端首屏效率】文献库筛选区 & 详读页 Hero 偏高**
   - `mobile-library.png` 筛选面板占满整屏，建议移动端默认折叠「推荐级别 / 研究主题 / RQ」为可展开筛选抽屉，仅常驻搜索框 + 已选筛选摘要；
   - `mobile-paper.png` 把「下载 PDF / 加入对比」操作条提至摘要之前，减少首屏下翻；
   - `mobile-compare.png` 的 3 个预设卡在移动端改为横向滑动 pill 条，避免把对比表推到第 3 屏；同时修复 `正式实验 40 人，分析 36 / 人` 孤字换行（给数字+单位加不换行空格或改为 `正式 40 人（分析 36 人）`）。
10. **【筛选与卡片一致性】**
    - `desktop-library.png` 「推荐级别」仅「全部 57」带篇数，其余 3 档缺篇数，建议补齐；`RQ1–RQ4` 默认态加极淡边框增强可点击感知；文献库卡片「+ 对比」与抽屉/详读「+ 加入对比」统一文案；详读页「返回文献库」与面包屑第一项「文献库」可合并精简。

---

## 二、中文过度推论风险与简洁替换措辞

以下逐条核对硬编码文案与 5 篇 `data/papers/*.json` 精读数据，重点剔除**“把未评审预印本/小样本/纯色块/台架画质泛化为绝对因果或通用文本规范”**的表述：

| 优先级 | 位置 | 当前措辞（存在过推/欠严谨） | 风险说明 | 建议简洁替换措辞 |
|---|---|---|---|---|
| **高** | [PFXTY23Z.json:108](../data/papers/PFXTY23Z.json#L108)（速览展示） | `暗室满亮才是视疲劳主因：2000 nits 固定满亮度下，3 lx 暗室引发的 CISS 视疲劳显著高于 3200 lx 高亮背景` | 全程锁定 2000 nits、未操纵亮度自变量，且为 N=18 未评审预印本，不可断定“才是主因” | `暗室满亮更易诱发视疲劳：固定 2000 nits 下，3 lx 暗室的 CISS 视疲劳显著高于 3200 lx（diff = 2.18, p = 0.011），提示暗环境需降亮` |
| **高** | [PFXTY23Z.json:154](../data/papers/PFXTY23Z.json#L154) | `视疲劳由暗室满亮驱动，极性调光无影响` | N=18 统计不显著（`p > 0.05`）不等同于证明“无影响” | `3 lx 暗室视疲劳高于 3200 lx，极性与调光主效应未达显著` |
| **高** | [PFXTY23Z.json:215](../data/papers/PFXTY23Z.json#L215) | `应强制将其与 OST 暗黑模式绑定启用……严禁将分区调光直接叠加在浅色白底面板上` | 单机（ML2，透光率 ~10%）、N=18 预印本下用“强制/严禁”过满 | `具备分区调光时建议优先搭配 OST 暗黑模式，慎将其直接用于大面积浅色白底面板（基于 ML2 预印本证据，跨机型待复验）` |
| **高** | [OverviewView.tsx:27](../src/views/OverviewView.tsx#L27)（RQ2 卡片） | `受测头显中，绿色、黄绿和青色的清晰度与舒适度均表现良好。90% HSB 亮度兼顾了两项评分。` | 置于 RQ2（短文本字色与白遮罩）下，却未点明原文测的是**纯色块主观评分**（无细字、无遮罩、无强日照） | `在纯色块主观评测中（250–2000 lx，无遮罩），绿、黄绿、青及 90% HSB 亮度兼顾清晰与舒适；细字文本与强光户外仍待验证。` |
| **高** | [OverviewView.tsx:28](../src/views/OverviewView.tsx#L28)（RQ3 卡片） | `在研究覆盖的 3:1–10:1 加光对比度条件下，色调映射达到同等主观画质所需的显示亮度下降 31%–37%。` | 置于 RQ3（背景对文字补偿的影响）下，未交代是**光学台架上的图像主观画质**，非真实杂乱文字背景的识读绩效 | `在光学台架 3:1–10:1 对比度与静态背景（≤60 cd/m²）下，AROMA 达到同等图像主观画质可降亮 31%–37%；短文本与强杂乱实景待验。` |
| **中** | [NN5AYY2M.json:101, 149, 209](../data/papers/NN5AYY2M.json#L101) | `亮度底线跨场景一致：HSB 亮度低于 60% 基本不可见` / `严禁使用亮度低于 60%` / `跨设备表现一致` | ① 实验仅覆盖 250–2000 lx（不含暗室）；② `p > 0.05` 应称“未检出显著差异”而非证明等价 | `在 250–2000 lx 受测环境下，HSB 亮度低于 60% 辨识度急降，90% 较均衡；两款设备间总体评分未检出显著差异（p > 0.05）。`（建议栏“严禁”改“应避免在常规室内外环境下使用”） |
| **中** | [GSMNGBJ4.json:98, 101-102](../data/papers/GSMNGBJ4.json#L98) | `以 3.99 ms/帧（约 250 FPS）稳定运行` / `客观画质全档位领跑` | 3.99 ms 为 640×640 锁频独立基准中位数（不含 OS 合成器），折算 250 FPS 易误导；“领跑”偏营销腔 | `在 Ray-Ban Display 640×640 锁频基准下异步单帧耗时 3.99 ms（不含系统合成器开销）` / `在 5–50 cd/m² 六档仿真中 CVVDP-TM 均值高于对比基线` |
| **中** | [E7ZLS26Q.json:98, 148, 185](../data/papers/E7ZLS26Q.json#L98) | `三类指标缺一不可：阅读速度达阈值后易饱和，须与图像质量、舒适度并行测量` | 属作者基于既往文献提出的设计依据，并非本文 108 人数据已发表的实证结果；把断言放最前易被误读 | `设计范式强调三类指标并行：作者指出阅读速度达阈值后易饱和，故同步采集画质与舒适度评分（注：本预印本未发表条件间统计结果）。` |
| **中** | [CompareView.tsx:32](../src/views/CompareView.tsx#L32) | `分区调光改善深色模式的可读性，降低浅色模式的可读性。` | 漏掉“预印本”与“客观视标阈值（Landolt C）”限定 | `预印本（ML2）：分区调光改善暗黑模式客观视标阈值，但降低浅色模式阈值（主观体验均上升）。` |
| **低** | [GYULURQT.json:112, 154](../data/papers/GYULURQT.json#L112) | `暗黑模式/负极性总体占优` / `核心文献集中于色彩光照，描边研究偏少` | 仅限 2020 年前 IEEE/ACM 14 篇早期文献，且极性结论本身分歧较大 | `早期 14 篇综述中负极性/暗黑模式多数占优但跨硬件存在分歧` / `所纳 14 篇早期文献集中于色彩与光照，描边研究偏少` |

---

### 建议执行顺序（最快出效果的 4 步）
1. **5 分钟热修**：修时间轴 `2006 / 2026` 折行、移动端 Hero `知/识库` 折行、`HighlightedText` 改为单色高亮并补 `nits`、修正 `r_rm`。
2. **文案纠偏**：按上表替换 4 个 RQ 摘要卡片、对比摘要及 5 篇 JSON 中的强因果/绝对化措辞，全站为 `preprint` 补齐显性「预印本」徽章。
3. **对比页重构**：把 A4 基准纳入摘要或直接折叠摘要让对比矩阵进首屏，缩短表头实验下拉框文本，修默认态「+ 添加」清空预设问题。
4. **扫读与图谱提质**：文献库卡片补“已精读/一句话结论”；星云图谱避开标题压线；学者图谱统一 5 领域泳道名并补齐双环点/合作弧线图例。

---

## 五篇精读的企业展示文案与证据限定

已仅新建 [readingCopy.ts](../src/readingCopy.ts)，未改动 `data/`、`schemas/`、`public/` 及其他源码文件，且 `npx.cmd tsc --noEmit` 检查通过（退出码 0）。

### 实现与润色要点
- **接口与不可变性**：导出纯函数 `export function readingCopy(paper: PaperDetailedJson): PaperDetailedJson`，类型通过 `import type` 引自 `./types`；仅对已收录五篇精读返回局部覆写副本，未知 `zoteroKey` 原样返回；完整保留 `experiments`、`grade`、`sourceType`、`sourceAnchor`、引用及条目顺序。
- **五篇逐篇语义收敛**：
  - `PFXTY23Z`（Magic Leap 2 预印本）：明确预印本与调光×极性交互边界；移除将 CISS 视疲劳直接归因于屏幕亮度/眩光的因果断言（注明显示亮度固定、未作实验操纵，仅观察到 3 lx 高于 3200 lx）；将 `r_rm` 规范化为 `rᵣₘ`；收敛“强制/严禁”等强推论。
  - `NN5AYY2M`（Gu et al., 2025）：限定结论基于室内 250–300 lx 与户外 1500–2000 lx 的纯色块评估；将跨机型与室内外“无显著差异”明确区分于“等价”；收敛“严禁/切忌”等表述并保留细字迁移需另测的提示。
  - `GSMNGBJ4`（AROMA, 2026）：区分光学台架主观画质（JOD）增益与文本识读绩效；移除由 `3.99 ms/帧` 换算的 `250 FPS` 说法，明确该数值为锁频单模块异步处理耗时（不含系统合成开销，不代表实测整机帧率）。
  - `E7ZLS26Q`（Read-AR, 2026）：在摘要、要点、关键指标与核心发现中统一明确本预印本仅发布开源数据集与标定协议，正文未报告条件间统计结果；清除内部核验措辞并收敛强指令措辞。
  - `GYULURQT`（Erickson et al., 2020）：明确综述仅纳入截至 2020 年的 14 篇早期研究（横跨 10 款旧代设备），保留原始出处引用，并将“必须强制”等措辞收敛为可执行建议。
- **长度与展示规范**：五篇 `oneLineTakeaway` 均已精简；15 条 `quickBullets` 每条控制在 42–55 字符；`keyMetrics` 严格匹配 `PaperDetailedJson['keyMetrics']` 类型且无夸大。

---

## 五篇精读重写为企业初读者能独立读懂的中文

已完成 [readingCopy.ts](../src/readingCopy.ts) 的展示层重写，未修改其他任何文件。

### 1. 改动内容

- **保留 API 与原始结构**：保持 `readingCopy(paper: PaperDetailedJson): PaperDetailedJson` 签名不变；扩展内部 patch 覆盖 `researchQuestionBrief`、`experimentOverviewBrief`、`mechanismExplanation`、`mechanismSections`、`figures`（仅改 `caption`、`oneLineRead`、`boundaryNote`）以及 `GYULURQT` 的 `nonEmpiricalCompareCard`，避免原始 JSON 的术语堆砌漏到速览与详读 UI。
- **主展示去术语、去 p 值堆砌、禁自造词**：
  - 5 篇的 `oneLineTakeaway`、`quickBullets`（每篇 3 条短句）、`keyMetrics`、核心发现的 `headline`/`claim`/`metricAndUnit`、机制解释、研究问题与实验概况、适用边界、设计参考及图注均按“通俗、直接、严谨”重写，必要术语（如分区电致调光、加光显示、HSB 亮度/饱和度、加光对比度、MTF 等）在首次出现时直接解释。
  - 原有 F 值、p 值、ηp²、置信区间、具体均分和消融参数全部保留在二级 `researchDetail` 与原始 `experiments` 参数中，未丢失研究数据。
  - 全部原始 `sourceAnchor`、`grade`、`dimension`、`sourceType`、条目数量与顺序、`figures[].id/tier/src/formulaLatex/formulaVariables` 以及 `experiments` 结构均完整保留。
- **五类关键事实区分**：
  - **PFXTY23Z（视标 vs 阅读）**：明确客观阈值（logMAR）测的是 C 字缺口视标（Landolt C）辨认，而非连续阅读速度或理解率；明确屏幕全程固定 2000 nits、暗室眼疲劳不能直接归因于亮度本身，且属未经同行评审的 SSRN 预印本。
  - **NN5AYY2M（色块 vs 字）**：明确主实验测的是视野中央纯色块（不含黑白灰）的主观排序与 5 分评分，不是细笔画文字的客观阅读测试；户外仅测 1500–2000 lx（多云/阴凉），未测晴天直射光；区分“未检出显著差异”与“跨设备/强光完全等价”。
  - **GSMNGBJ4（画质 vs 功耗）**：明确台架实验测的是静态图像主观画质保真度与“同等画质下可调低屏幕亮度 31%–37%”，而非整机实测功耗/续航/温控，也未测文字阅读速度或误读率；明确 3.99 ms/帧为锁频下单模块算法耗时（不含系统合成器开销）。
  - **E7ZLS26Q（未报告比较结果 vs 零效果）**：明确本 arXiv 预印本仅发布开源数据集、光学标定与三指标采集协议，正文尚未报告条件间统计比较（不代表参数无效，须下载 `data.csv` 自行分析）；明确实验装置为桌面三屏固定分束立体镜而非穿戴式波导眼镜。
  - **GYULURQT（综述年份）**：全文锚定为“2020 年综述 / 截至 2020 年的 14 篇早期研究（横跨 10 款旧代纯加光设备）”，明确其未覆盖 2020 年后的新光波导、电致调光与色调映射研究。

### 2. 类型检查与一致性校验

- **TypeScript 类型检查**：在 `a4-literature-hub` 运行 `node .\node_modules\typescript\bin\tsc --noEmit`，退出码 `0`，无报错。
- **结构与数据泄露校验**：对 5 篇 JSON 运行 `readingCopy()` 检查，确认每篇 `quickBullets` 为 3 条，findings/boundaries/implications/figures/mechanismSections 数量与顺序、所有 `sourceAnchor`/`grade`/`dimension`/`sourceType`/`src`/`formulaLatex` 全部一致，主展示字段的 `p`/`F`/`ηp²`/`rᵣₘ` 泄露数为 `0`。

### 3. 证据限制说明

- 本次核查依据 `a4-literature-hub/data/papers/*.json` 中已逐页全文核验（`full_text_verified`）的摘录与审校记录，未重新解析原始 PDF 文件。
- `PFXTY23Z`（SSRN 2026-02）与 `E7ZLS26Q`（arXiv 2026-04）均为未经同行评审的预印本，其中 `E7ZLS26Q` 正文无条件间统计结果，具体参数阈值需后续基于其开源 `data.csv` 自行统计。
- `NN5AYY2M` 原始论文 p.7 存在一处文字笔误（与同页实测分值及 Fig.6–8 矛盾），展示层延续以实测数据与图表为准的处理，并在 `researchDetail` 中保留勘误说明。

---

## 核对 A4 网站交接事实与证据边界

以下为对 [a4-literature-hub](本机用户目录/Desktop/A4虚实融合/a4-literature-hub) 当前源码与数据的只读核验事实清单（未改动任何文件、未启动服务）。

---

### 一、已完成 vs 待做

**已完成**
- **前端站点骨架与核心功能**：基于 React 18 + TypeScript + Vite 6（纯静态构建，无后端），已实现 5 个视图（概览、文献库三栏工作台+速览抽屉、单篇精读驾驶舱+3 Tab、学者与课题组原生 SVG 双图、22 项实验横切对比）及全站/单篇双视角（企业默认 / 内部研究增量展开）、50 词受控术语首现微虚线浮层、Light/Dark 双主题、可选 SHA-256 前端口令门禁（[PassphraseGate.tsx](../src/components/PassphraseGate.tsx)）、PDF/配图 URL 抽象（[assets.ts](../src/config/assets.ts)）与离线便携启动脚本（[postbuild.mjs](../scripts/postbuild.mjs)）。
- **57 篇目录基座与数据契约**：[papers_master.json](../data/papers_master.json)（57 篇，P0 32 / P1 23 / P2 2，全部映射到 `public/pdfs/<key>.pdf`，共 57 份 259.5 MB）、[taxonomy.json](../data/taxonomy.json)（5 大类 × 14 标签 + RQ1–RQ4 + 22 项对比维度）、[teams.json](../data/teams.json)（11 个研究团队）、[glossary.json](../data/glossary.json)（50 词）、[paper.schema.json](../schemas/paper.schema.json)。
- **5 篇首批全文精读 + 配图落盘**：[data/papers/](../data/papers) 下已落盘 5 篇 `full_text_verified` JSON，并配套 [readingCopy.ts](../src/readingCopy.ts) 精修阅读文案及 [public/figures/](../public/figures) 下 10 张 Tier A 原文截图（经核验全部存在且无断链）；[presets.ts](../src/data/presets.ts) 已配置 3 套基于现成 4 篇实证的预设对比包 + `A4_PILOT_1` 基准列。
- **构建期脱敏投影**：[vite.config.ts](../vite.config.ts) 内置 `public-literature-catalog` 插件，打包时自动白名单过滤 `papers_master`、`papers/*`、`taxonomy`、`teams` 中的私人集合/批注统计/内部字段。

**待做**
- **剩余 52 篇全文精读与配图**：当前 57 篇中仅 5 篇为 `full_text_verified`，其余 52 篇仍为 `metadata_only`（无详版 JSON 与配图）。
- **自动化校验与交付产物缺失**：SPEC 要求的 `scripts/validate_data.py`、`scripts/build_portable_pack.py`、`docs/QA_REPORT.md` 尚未建立；当前目录尚未初始化 Git 仓库（无 `.git`）。
- **对比预设扩展**：SPEC 规划 4 套预设对比包，当前 [presets.ts](../src/data/presets.ts) 仅含 3 套（受限于仅 4 篇实证已精读），后续精读推进后需补齐遮罩/透明度与安全/非注意盲视专题包。
- **轻量工程清理**：[package.json](../package.json) 中的 `three` 和 `katex` 在 `src/` 中实际未被导入，后续可按需移除或启用；`.gitignore` 仅忽略 `public/pdfs/`，若开源/推送 GitHub 前需补充排除私人原始数据与内部文档。

---

### 二、五篇已精读文献的适用边界速览

| Zotero Key | 年份 / 类型 / 可对比 | 核心适用边界（摘要） |
| :--- | :--- | :--- |
| **`E7ZLS26Q`**（Read-AR 数据集） | 2026 · arXiv 预印本（未同行评审）· 可对比（1 实验） | ① 正文仅为数据集/装置说明，无统计结论曲线，须以 `data.csv` 实测为准；② 桌面分束立体镜（虚像 0.85 m、无波导彩虹纹），与消费级波导眼镜有别；③ 仅纯白字无遮罩负极性；④ 最高背景 248.1 cd/m²（未覆户外强光/高杂乱文档）；⑤ 长篇英文小说静坐默读，非短通知扫视或移动双任务。 |
| **`GSMNGBJ4`**（AROMA 色调映射） | 2026 · ACM TOG · 可对比（2 实验） | ① 主观验证仅 3/10/60 cd/m² 室内亮度，户外强光仍需硬件调光；② 仅用单标量 ALS，不感知逐像素局部强光或高频文字纹理；③ 双 Eizo 分束台架验证（未含波导色散/不均，且算法无法凭空生成纯黑）；④ 目标为自然图/人脸感知等价，未以短文本阅读速度或同时对比色偏为核心指标；⑤ 静态头位验证，缺步行/快速转头实测。 |
| **`GYULURQT`**（OST 视觉感知综述） | 2020 · ICAT-EGVE 综述 · 非实验（对照卡） | ① 仅检索 IEEE/ACM 截止 2020 年共 14 篇，不含视觉科学期刊及 2020 年后波导/电致调光新进展；② 覆盖 10 款老代加光设备，不可脱离光学参数照搬；③ 93% 样本为年轻正常视力/色觉人群，老花/色弱外推风险高；④ 几乎全为静态场景（仅 1/14 含背景视频）。 |
| **`NN5AYY2M`**（多色 OST 配色实证） | 2025 · IEEE TVCG · 可对比（2 实验） | ① “户外”仅 1500–2000 lx（阴天/阴凉），未测晴天直射（10k–100k lx），不可外推“室内外无差异”；② 刺激为居中纯色块，排除黑白灰且未测细笔画文本或遮罩组合；③ 全为主观排序/5 分评分，缺客观视敏度或误读率；④ 刺激限中央视野，未报设备实测入眼亮度/透光率及周边色散；⑤ 样本 N=30 均年轻正常色觉（22.9 岁）。 |
| **`PFXTY23Z`**（分区调光 × 暗黑模式） | 2026 · SSRN 预印本（未同行评审）· 可对比（1 实验） | ① 预印本未同行评审且稿内有少量文本/表格数值细节不一致；② Magic Leap 2 本底透光率极低（~10%）且锁定 2000 nits、分区调光有 ~3° 边缘滚降/光晕，不可直接照搬至高透光轻量化波导眼镜；③ 最高 3200 lx 室内 LED 墙（非户外直射），固定满亮放大了暗室眩光；④ 均匀纯色发光墙背景，无真实纹理/色偏/动态干扰；⑤ N=18 且性别失衡（15 男 3 女）、静坐 1 小时内，未覆盖老花或长时移动佩戴。 |

---

### 三、容易误传或已过时的旧文档 / 内部文件

推送 GitHub 或外部交接前需警惕以下文件，**切勿直接原样提交**：
1. **[FOR_AUTHOR_PRIORITY_READING.md](../docs/FOR_AUTHOR_PRIORITY_READING.md)**：明确标注“仅限作者内部查阅”，含本机绝对路径（`file:///C:/Users/...`）、个人 Zotero 批注数及原 PDF 文件名。
2. **[PAPERS_INVENTORY.md](../docs/PAPERS_INVENTORY.md)**：含本机路径线索、Zotero 集合/批注统计与内部审计记录；且反映的是早期盘点快照，不含当前 5 篇精读完成状态。
3. **[SPEC.md](../docs/SPEC.md)**：冻结于 Phase 0 的初版总规格，含本机绝对路径与旧目录约定（如 `docs/DESIGN.md` 实际已迁至根目录 [DESIGN.md](../DESIGN.md)；`data/presets.json` 实际在 [src/data/presets.ts](../src/data/presets.ts)；“0 批注强推”和批注排序已按产品迭代从前端界面剥离）。
4. **[extract_zotero_a4.py](../scripts/extract_zotero_a4.py)**：本地一次性抓取脚本，含本机用户名/Zotero SQLite 路径及内部预实验映射，**不应入仓**。
5. **[data/raw_annotations/](../data/raw_annotations)**（31 份，1.16 MB）：作者个人 Zotero 批注原文导出，**严禁上传**。
6. **[public/pdfs/](../public/pdfs)**（57 份，259.5 MB）：受版权保护的论文 PDF 原件，已在 `.gitignore` 排除，保持不入仓。

---

### 四、可安全用于 GitHub 续接的源码与数据

**可直接安全用于续接（经核验无本机路径、无个人 Zotero 隐私）**
- **前端源码与配置**：`src/` 全部源码（注：[presets.ts](../src/data/presets.ts)、[readingCopy.ts](../src/readingCopy.ts)、[CompareView.tsx](../src/views/CompareView.tsx) 含脱敏后的 `A4 预实验基准` 摘要，如对外公开需确认该摘要是否允许展示）、[index.html](../index.html)、[package.json](../package.json)、[tsconfig.json](../tsconfig.json)、[vite.config.ts](../vite.config.ts)、[.env.example](../.env.example)、[postbuild.mjs](../scripts/postbuild.mjs)、[open_portable.bat](../scripts/open_portable.bat)。
- **设计规范与 Schema / 词表 / 团队**：[DESIGN.md](../DESIGN.md)、[VISUAL_DIRECTION.md](../docs/VISUAL_DIRECTION.md)、[paper.schema.json](../schemas/paper.schema.json)、[glossary.json](../data/glossary.json)、[public/figures/](../public/figures)（10 张论文截图，须保留版权声明）。

**须经字段脱敏后再提交 GitHub 的数据文件**
- [papers_master.json](../data/papers_master.json) 与 [data/papers/*.json](../data/papers)：原始 JSON 中仍残留 `zoteroCollections`、`zoteroTags`、`annotationCount`、`annotationsFile`、`reviewerNotes`、`sourcePdfFilename`、`source`（含本机路径）等字段。当前仅靠 [vite.config.ts](../vite.config.ts) 在**构建期**剔除；若源码仓推上 GitHub，应先按 `vite.config.ts` 的白名单对这批 JSON 做一次清洗再入仓（同理清理 [teams.json](../data/teams.json) 中的 `totalAnnotations` 及确认 [taxonomy.json](../data/taxonomy.json) 的 `a4ResearchFramework.pilot1BaselineSummary` 是否保留）。

---

## 撰写新窗口续接任务书与可复制提示词

已创建交接提示词文件 [NEXT.md](本机用户目录/Desktop/A4虚实融合/a4-literature/handoff/NEXT.md)（汉字约 750 字，中英词数约 780 字）。未改动其他文件、未执行 Git 操作或派发任务。