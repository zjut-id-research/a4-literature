# A4 文献库视觉方向 · Optical Mineral Harmony

沿用 `DESIGN.md` 的光学研究手记气质、暖白纸面和深青主色。首屏先读出研究主题，再看到节点关系。两张主图共用同一套矿物色和图例顺序，导航、正文、面板与工具条继续以纸面和墨色为主。以下色值与构图为视觉提案，数值仅用于网页呈现。

## 1. 五项参考与落地取舍

| 核心参考 | 首屏 0–3 秒的视觉判断 | A4 可借鉴的细节 | 避开 |
| --- | --- | --- | --- |
| [Stripe Press](https://stripe.press/) · [Siena Film Foundation / Awwwards](https://www.awwwards.com/sites/siena-film-foundation) | Stripe Press 让书脊成为视线落点。Siena 的暖白与黑色使档案素材主体明确。 | 把星云或星座本身作为页面唯一主视觉。图注左对齐，四周留同一尺度的纸边。 | 开屏表演、营销大标题、卷轴特效。 |
| [Anthropic Research](https://www.anthropic.com/research) | 研究题名和分类提供两个清楚的扫描入口。 | 用紧凑元数据行管理年份与来源。主题导航保留简短的文字名称。 | 同等权重的卡片墙、徽标抢过题名。 |
| [Distill · A Gentle Introduction to Graph Neural Networks](https://distill.pub/2021/gnn-intro/) | 小型图示与图注贴近，读者很快能把图形和研究问题对应起来。 | 图例固定在图边，点选时只加强当前关系，位置保持稳定。 | 发光全连线、无标签聚类、依赖悬停才能读懂图。 |
| [Apple · Design for spatial user interfaces](https://developer.apple.com/videos/play/wwdc2023/10076/) | 窗体边缘的高光勾出空间层级，内容面保持足够安静。 | 只在术语释义和图表速览借用单层磨砂。用一条内高光和两层偏移阴影。 | 全页玻璃、嵌套模糊、彩虹描边。 |
| [Linear · How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) | 侧栏与内容边界清楚，控件结构退到内容后面。 | 搜索、图例与时间轴共用 4px 网格。深青集中在当前操作和焦点。 | 发光侧栏、五种主题按钮底色、过多强分隔线。 |

- **图形与归档补充对照。** Dribbble 的知识图案例用于核对局部聚焦和多簇导航。Behance 的 visionOS 项目索引只作玻璃材质线索，案例正文未能读回。Cosmos 用于参考低干扰的收藏界面。Read.cv 主站当前无法读回，仅保留团队公开目录作历史线索。[Dribbble 作者案例](https://dribbble.com/shots/27796641-Design-Case-Study-9-Knowledge-Graph) · [Behance 项目索引](https://www.behance.net/gallery/234203739/VisionOS-Liquid-Glass-Apple-inspired-3D-Motion) · [Cosmos](https://www.cosmos.so/) · [Read.cv 团队目录](https://linktr.ee/readcv)
- **小红书公开检索记录。** 对 `xiaohongshu.com/explore` 与 `xiaohongshu.com/discovery/item` 做域名限定的文字和图片检索，覆盖极简网页配色、科研知识库 UI、聚类图低饱和配色、磨砂玻璃与编辑排版。公开索引未找到可核实的相关笔记，站点入口也未能读回。中文视觉对照补看公开的《UI 风格图鉴》，本案仅借它对照玻璃和极简的处理差异，具体材质与配色以本文件数值为准。[小红书公开入口](https://www.xiaohongshu.com/explore) · [UI 风格图鉴](https://blueicx.github.io/ui-style-gallery/)

## 2. 双主题 CSS 色值

五个色相共享灰底，颜色面积集中在 **8px 点标、图例和 5px 环段**。钢蓝、烟晶棕、灰紫、玉灰、蔷薇灰保持相近视觉重量，由同一套纸面与墨色贯穿。图内有色实心面积控制在绘图区 8% 以内。`--brand` 用于导航选中、操作、焦点和时间游标。专题色用在数据标记，文字用墨色。阈值与边界高亮只标短语，分别带「阈值」和「边界」字样，并沿用现有证据状态标签。

| 图例顺序 | 用途 | Light Paper | Darkroom |
| --- | --- | --- | --- |
| 1 | 光学与对比度 · 钢蓝 | `#426C83` | `#8FB5CA` |
| 2 | 环境与干扰 · 烟晶棕 | `#826844` | `#C4AE85` |
| 3 | 文字与配色 · 灰紫 | `#6E6089` | `#B5A5CC` |
| 4 | 遮罩与补偿 · 玉灰 | `#4D7464` | `#93B6A3` |
| 5 | 安全与评测 · 蔷薇灰 | `#8A5968` | `#C8A0AB` |

```css
:root {
  --bg-canvas: #FAF9F6;
  --bg-sheet: #FFFFFF;
  --bg-recessed: #F3F1EC;
  --ink-primary: #171A1F;
  --ink-secondary: #444B55;
  --ink-tertiary: #545E69;
  --ink-muted: #5C636C;
  --brand: #0F4C5C;
  --brand-fg: #FFFFFF;
  --cat-1: #426C83;
  --cat-2: #826844;
  --cat-3: #6E6089;
  --cat-4: #4D7464;
  --cat-5: #8A5968;
  --mark-threshold: #E6EEE5;
  --mark-boundary: #F5E7D9;
  --graph-stroke: #777C84;
  --glass-bg: rgba(252, 250, 246, 0.94);
  --glass-rim: rgba(23, 26, 31, 0.14);
  --glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85),
    0 2px 6px rgba(23, 26, 31, 0.08), 0 14px 32px -8px rgba(23, 26, 31, 0.17);
  --glass-filter: blur(18px) saturate(85%);
  --halo-alpha: 0.08;
  --link-alpha: 0.18;
}

:root[data-theme='dark'] {
  --bg-canvas: #111418;
  --bg-sheet: #171B21;
  --bg-recessed: #1E242C;
  --ink-primary: #ECEFF4;
  --ink-secondary: #C9D1DA;
  --ink-tertiary: #B0B9C6;
  --ink-muted: #A0AABA;
  --brand: #4EB2C7;
  --brand-fg: #0B1417;
  --cat-1: #8FB5CA;
  --cat-2: #C4AE85;
  --cat-3: #B5A5CC;
  --cat-4: #93B6A3;
  --cat-5: #C8A0AB;
  --mark-threshold: #283A34;
  --mark-boundary: #3D332A;
  --graph-stroke: #8390A1;
  --glass-bg: rgba(28, 33, 40, 0.94);
  --glass-rim: rgba(236, 239, 244, 0.16);
  --glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.13),
    0 2px 8px rgba(0, 0, 0, 0.24), 0 16px 36px -8px rgba(0, 0, 0, 0.52);
  --glass-filter: blur(20px) saturate(80%);
  --halo-alpha: 0.12;
  --link-alpha: 0.24;
}

.optical-popover {
  background: var(--bg-sheet);
  color: var(--ink-primary);
  border: 1px solid var(--glass-rim);
  border-radius: var(--radius-lg, 12px);
  box-shadow: var(--glass-shadow);
}

@supports (backdrop-filter: blur(1px)) {
  .optical-popover {
    background: var(--glass-bg);
    backdrop-filter: var(--glass-filter);
  }
}

@media (prefers-reduced-transparency: reduce) {
  .optical-popover { background: var(--bg-sheet); backdrop-filter: none; }
}
```

### WCAG 2.2 AA 色对验算

按 sRGB 相对亮度公式计算。玻璃在浅色取纯黑最坏背板，在深色取纯白最坏背板，先按 0.94 不透明度逐通道合成再计算。普通文字门槛为 4.5∶1，识别所需的图形与控件边界为 3∶1。下表适用于指定前景和底色的配对。[W3C · 文字对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [W3C · 非文本对比度](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

| 配对（各列取最低值，约） | Light Paper | Darkroom |
| --- | ---: | ---: |
| 四级墨色对三层基底、现有行 hover/active 纯底、最坏玻璃（主 → 弱） | 13.48 / 6.81 / 5.10 / 4.70∶1 | 10.75 / 8.03 / 6.25 / 5.28∶1 |
| 主色文字对三层基底、现有行 hover/active 纯底、最坏玻璃 | 7.35∶1 | 5.02∶1 |
| 主按钮文字对主色 | 9.51∶1 | 7.56∶1 |
| 五个实色点／环段对三层基底、现有行 hover/active 纯底、最坏玻璃 | 4.05∶1 | 5.35∶1 |
| 主墨对阈值底／边界底 | 14.72 / 14.38∶1 | 10.44 / 10.68∶1 |
| `--graph-stroke` 实线对三层基底及现有行 hover/active 纯底 | 3.25∶1 | 3.82∶1 |
| 品牌染底上的主墨／实色主色焦点环（浅 12%／暗 20% 主色混合） | 11.16 / 6.08∶1 | 7.63 / 3.57∶1 |

行 hover/active 沿用 `tokens.css` 的浅色 `#EFECE5`／`#E6E2D8`、深色 `#252C36`／`#2C3542`。有品牌染底的选区用主墨标题与实色主色焦点环，避免深色染底压低同色文字的对比。点标和环段用 `opacity: 1`，与光晕之间保留实色纸面衬底。环段之间留纸色间隔，焦点环外扩 2px 到同款纸面上。低透明连线和光晕只作总览提示，关系明细用明确的文字和实线承载。五域按固定序号加全称提供图例、键盘焦点和等价列表，因此灰度下仍可辨认。玻璃高光只描材质轮廓，交互边界和焦点用已验算的实色。

## 3. 两张主图

### Overview · 关键词星云

- 图框用 `--bg-sheet`，内距 `clamp(24px, 4vw, 56px)`。五簇围绕一个开放中心做非对称布局。以 `16 × 10` 网格检查节点、文字、连线及可见光晕，至少 **60% 格子留空**。每簇先露 2–3 个关键词，其他词由选中态或等价列表展开。手机端空间不足时切换到同顺序的五域列表。
- 光晕用单一专题色的径向渐变，`0%` 至 `25%` 使用 `--halo-alpha`（浅 `0.08`／暗 `0.12`），`100%` 为透明。半径 `clamp(42px, 7vw, 86px)`，任意像素最多一层光晕。主节点用 28–36px 的实色纸面圆底与 8–10px 专题色点。簇名使用 `14px/1.35`、`650`、主墨。关键词 pill 使用 `12px/1.35`、`500`、次墨、实色纸底与 `4px 8px` 内距。数字延用 `tabular-nums`。
- 贝塞尔线用 `--graph-stroke`，宽 `1px`，浅/暗 `stroke-opacity: var(--link-alpha)`（`0.18`／`0.24`）。默认每簇最多 2 条有数据依据的连线。选中后把直接相连路径升一级至 `1.5px`、`1.0`，并在图注列出对应关系。让路径绕开标签，强边最多显示 3 条，其余关系继续在明细中可查。避免均分五只大气泡、粗彩边、中心大光球和五彩渐变。

### Scholars & Teams · 团队星座

- 桌面首屏构图按 **10 个可见团队 orb** 预留位置，保持 28–36px 的中性纸面。当前 `TeamsView.tsx` 文案标为 11 组。11 组全量仍用真实数据计数和同步团队清单访问，首屏外团队由「全部团队」入口或图内切换显示。构图容量只控制可见范围。相同时间范围下固定各团队锚点，保留至少 24px 标签间隙。
- 环宽 `5px`，从 12 点起顺时针按主题 1→5 排。各段角度按已归类文献数，零值省略，超短段保留真实占比并由明细报数。段间扣最多 `2px` 空隙，极小段可缩小间隙。纸面同时位于环内和环外，禁止彩色描边叠第二圈。选中明细按固定顺序列出五项名称及计数，注明计数口径。
- 合作弧沿用星云的中性 `1px` 线和浅/暗 `0.18`／`0.24`。默认仅画有记录的主关系，首屏上限 6 条。焦点状态最多强调 3 条直接弧，实色 `1.5px`，所有已记录关系仍可由明细读取。无数据关系留白。以线型区分关系时，图例同步注明名称。时间轴置于图框底部独立一行，亚光轨道 `1px`、主色游标 `2px`、年份 `12px` 等宽数字。图上节点与边随所选时间显隐，保留空位。时间轴提供可聚焦范围控件及可见年份区间，方向键可逐步调整。

## 4. 动效与交互

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --dur-fast: 140ms;
  --dur-med: 220ms;
  --dur-figure: 280ms;
  --dur-view: 320ms;
}

@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast: 0ms; --dur-med: 0ms; --dur-figure: 0ms; --dur-view: 0ms; }
}
```

- **140ms** 用于悬停底色与关闭浮层，关闭走 `--ease-in`。键盘焦点环即时出现。**220ms** 用于浮层进入（`opacity` 加 `translateY(4px → 0)`）和关系高亮。**280ms** 用于时间轴松手后关系淡入。**320ms** 仅用于主动切换图表视图时交叉淡入。进入、关系变化和视图切换均用 `--ease-out`。
- 固定节点坐标、标签字号、图例、刻度和光晕尺寸。拖动时间轴时游标即时跟手，标签与关系同步更新。首屏直接展示稳定图形。关闭循环脉冲、视差、入场排队、弹簧回弹与布局过渡。低动态模式立即切换并取消位移，保留焦点和状态提示。
