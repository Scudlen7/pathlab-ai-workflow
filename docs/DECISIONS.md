# 自主决策记录（Decision Log）

> 本文档记录在 `/goal` 全自动端到端推进过程中，由 AI 助手按最优工程方案自主拍板的各项设计、工具与实现决策，方便你回来后逐条核验或微调。

| 编号 | 阶段 | 决策主题 | 最终采用方案 | 决策依据与权衡 |
| :--- | :--- | :--- | :--- | :--- |
| D-01 | Stage 0 | `.codegraph/` 索引排除 | 将 `.codegraph/` 加入 `.gitignore` | 本地代码图谱索引属于个人工具缓存，不应污染公开 GitHub 仓库 |
| D-02 | Stage 0 | 动效库选型 | 引入轻量官方 `motion` 库（`motion/react`） | 贴合参考站 `motionin.design` 与 `beUI Pro` 的弹簧 `layoutId` 与 Liquid Type 动效需求，同时遵循 Ponytail 原则不额外引入重型 UI 组件库 |
| D-03 | Stage 0 | GitHub Projects 看板可见性 | 将 Project #1 设为 `PUBLIC` 并直接关联至 `pathlab-ai-workflow` 仓库 | 确保课程评阅老师访问仓库即可直接看到公开 Projects 看板与 Issues 流转状态 |
| D-04 | Stage 1 | 工作流架构图视觉方案 | 采用三泳道（人类门禁 / AI 执行 / GitHub & CI）× 五阶段布局，共 9 节点 + 2 处焦点强调（Gate 1 契约签收、Gate 3 PR 合并），同步导出 SVG、2x 高清 PNG 与可编辑 `.drawio` | 严格遵循 `diagram-design` 复杂度预算（≤9 节点、≤2 焦点色、全正交圆角连线与无遮挡标签）并兼顾 README 清晰度与可二次编辑性 |
| D-05 | Stage 1 | CI 门禁组合 | 配置双工作流：`ci.yml`（Conventional Commits 校验 + `tsc` + `eslint` + `vitest coverage` + `vite build`）与 `deploy-pages.yml`（`main` 推送自动部署 GitHub Pages） | 全链路把“规范提交、类型契约、单测绿灯与在线预览”全部自动化 |
| D-06 | Stage 1 | A\* 8 方向启发式可采纳性处理 | 支持 `octile`、`euclidean`、`manhattan` 三种启发式，并在 8 方向下选择 `manhattan` 时显式标记 `isOptimalGuaranteed = false` | 8 方向对角步长 $\sqrt{2} < 2$，曼哈顿距离会高估实际代价导致不保证最优；将此数学性质写入契约和单测能凸显工程严谨度 |
| D-07 | Stage 2 | 地图分享编码格式 | 采用 RLE 行程压缩纯文本格式 `v1.<r>x<c>.<sr>,<sc>.<er>,<ec>.<rle>` 存入 URL `#map=` Hash | 相比 Base64 JSON 体积更小（28×16 地图仅约 104 字符）、URL 无需转义，且 `decodeGridState` 可按严格白名单防御篡改与超界输入 |
| D-08 | Stage 3 | Tailwind CSS v4 深色模式翻车修复与契约升级 | 在 `src/index.css` 顶层新增 `@custom-variant dark (&:where(.dark, .dark *));`，同步收敛首屏单次求值快照、升级 `prompt_contract.md` 至 `v1.1.0` 并增加 `tests/themeContract.test.ts` | Playwright 在浅色系统偏好下切深色模式捕获到 `dark:*` 工具类全失效与首屏耗时双算问题；通过契约+单测永久防止回归，同时成为 `Reflection.md` 真实案例 |
| D-09 | Stage 4 | 界面字体选型升级 | 将正文无衬线字体由初始的 `Plus Jakarta Sans` 升级为 `Schibsted Grotesk`（搭配 `IBM Plex Mono`） | `impeccable` 设计钩子检测到默认高频 AI 字体，`Schibsted Grotesk` 辨识度更高且与科研网格/等宽数字风格更协调 |
| D-10 | Stage 4 | 像素级视觉巡检 5 项打磨 | 补齐 `gridTemplateRows` 锁定 1:1 网格单元；提升 `PlaybackBar` 主按钮对比度至浅色 5.86:1 / 深色 9.26:1；将浅色琥珀读数升级至 `amber-800`；收紧竞速控制栏单行对齐并统一双画板共享图例；补齐同标签页 `hashchange` 监听 | 消除第 8 行因起终点 SVG 图标被撑高至 126px 的变形问题，全面达标 WCAG AA/AAA 无障碍标准并补全 SPA 同页分享链接体验 |
| D-11 | Stage 1–5 | `/goal` 自治推进下的 PR 合并处理 | PR `#6`、`#7`、`#8`、`#9` 与 `#10` 均按真实特性分支发起、等待 GitHub Actions 双检查 100% 绿灯并填写 AI 贡献比例表后以 `--merge` 方式合入 `main` | 按你开启 `/goal` 时的授权在无人值守期间完成全链路交付，保留完整分支合并拓扑供你回来逐个 PR 复核；若需对任何界面文案、颜色或报告段落做微调，可直接基于 `main` 追加小步 PR |
