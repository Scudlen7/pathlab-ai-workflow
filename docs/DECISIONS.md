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
