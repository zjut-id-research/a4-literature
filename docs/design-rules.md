# A4 两个网站共用的设计规则

- **R1 a4-review 维护综述写作与引用证据，a4-review-library 维护综述网站设计和文献库，a4-review-colorlab 维护字色实验室的完整设计过程。** — chat 12-15

通用协作和仓库规则见 [a4-review](https://github.com/zjut-id-research/a4-review/blob/main/context/rules.md)。本站的具体需求与验收见 [REQUIREMENTS.md](../REQUIREMENTS.md)，字色实验室的项目约定见 [a4-review-colorlab](https://github.com/zjut-id-research/a4-review-colorlab)。用户当次的反馈优先。收尾时先把反馈记入对应仓库的需求日志，再按 a4-wrapup 判断是否修订本页。

library#mNNN 对应[综述网站对话](history/T1-网站构思-对话原文.md)，library#REQ 对应 [REQUIREMENTS.md](../REQUIREMENTS.md)，colorlab#mNNN 对应[字色实验室对话索引](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/README.md)。

## 网页设计与交互

- **U1 页面先给结论和引导，只留核心文字，长解释折叠或悬浮展开，不要满屏密字。** — colorlab#m237, [colorlab#m994](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m994), library#m003, library#m023, library#m063（重复 5 次）
- **U2 控件紧贴它影响的内容。能就地操作就不跳转，同一控件只留一个入口。** — colorlab#m339, colorlab#m387, [colorlab#m1078](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m1078), [colorlab#m1708](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m1708)（重复 4 次）
- **U3 用字号、底纹、加粗和灰色区分主次，只强调真正关键的短语；版面要留足间距。** — colorlab#m237, colorlab#m387, library#m023, library#m063
- **U4 提示和标注要一眼看懂好坏，简洁，不要密密麻麻。** — colorlab#m339
- **U5 切换页面或控件时布局不能跳动。** — colorlab#m437, [colorlab#m1708](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m1708)
- **U6 选中一个对象，所有相关信息联动；多个页面用一条主线串起来。** — colorlab#m0, colorlab#m90, colorlab#m215
- **U7 可调参数同时提供滑杆和数值输入；用户保存的档案就是初始值。** — colorlab#m237, colorlab#m339, colorlab#m556, [colorlab#m994](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m994)
- **U8 美观决定企业读者的第一印象。做视觉之前先找真实参考，比如演示作品和高星项目。** — library#m003, library#m023, library#m032, library#m069
- **U9 动效要有降级：关闭 WebGL 或开启"减少动态效果"时页面仍可读。公式必须正常排版。** — library#REQ, library#m063
- **U10 素材要逼真；用户给的最终素材原样使用，不自行替换。** — colorlab#m675, colorlab#m680, colorlab#m689, colorlab#m693
- **U11 返回键要醒目；返回后保留筛选条件和滚动位置。** — library#m023, library#REQ
- **U12 按真实读者的路径，在桌面、手机、深色和浅色模式下实测，以挑剔的初次访问者视角走查。** — library#m023, library#REQ
- **U13 标明参考值的适用任务与条件，区分离散实测点和规范阈值。** — [colorlab#m1393](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m1393), [colorlab#m1415](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m1415), [colorlab#m1708](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m1708)
- **U14 让预览与读数共用参数，并标明取值来源和测量条件。** — [colorlab#m907](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m907), [colorlab#m1775](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m1775), [colorlab#m1781](https://github.com/zjut-id-research/a4-review-colorlab/blob/main/history/messages-v8-v13.md#m1781)

## 网页命名与交付

- **W10 界面和标题的命名要简洁直白，不用 AI 腔或生造词。** — library#m023, library#m063
- **D5 网页交付给一个免登录、能直接贴进飞书打开的链接。** — colorlab#m67, library#m001, library#REQ
- **D6 对外页面不出现任何自用信息，如批次、批注、核验记录、补读标记。** — library#m001, library#m023
- **D7 保存和导出必须真能用，失败时有退路；保存文件前先让用户选位置。** — colorlab#m387, colorlab#m465, colorlab#m556

## 已被取代

- ~~场景预览做成折叠视图~~ — colorlab#m237 → 被 colorlab#m339 取代
