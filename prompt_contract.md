# Global AI Collaboration Contract (`prompt_contract.md`)

> 版本：`v1.1.0` · 适用仓库：`Scudlen7/pathlab-ai-workflow`（PathLab）
> 本文件是本项目的**全局可执行 AI 协作契约**，由根目录 `AGENTS.md` 自动引导 AI 编程助手（Antigravity / VS Code AI 助手）在每次代码生成、测试编写与重构前加载并遵守。

---

## 1. 人机职责边界（Human vs. AI Boundary）

| 阶段 | 人类工程师职责（Decision & Gate） | AI 编程助手职责（Contract Execution） | 阶段产物与门禁 |
| :--- | :--- | :--- | :--- |
| **01 需求契约化** | 定义业务目标、划定功能范围、确认 Schema 与 Given-When-Then 验收标准 | 将自然语言拆解为结构化 Issue 契约，补全边界条件与反例 | GitHub Issues（含契约模板）+ Projects 看板 |
| **02 原型与设计** | 确认视觉风格方向、布局取舍与交互优先级 | 生成线框草图 `wireframe.svg` 与设计 Token 文档 `DESIGN.md` | `docs/prototype/{wireframe.svg,DESIGN.md}` |
| **03 核心实现** | 审阅分层边界，拦截过度设计与需求漂移 | 按契约实现 `src/core/` 纯逻辑与 `src/components/` 交互层 | 特性分支小步提交（Conventional Commits） |
| **04 版本与协作** | 审查 PR Diff、核对 AI 贡献比例、执行最终 Merge 决策 | 规范编写 Commit、发起关联 Issue 的 PR、记录 AI 贡献占比 | Pull Request + Review Gate |
| **05 测试与质量** | 验收真实浏览器体验与边界场景，组织复盘与契约迭代 | 编写覆盖 Given-When-Then 的 Vitest 单测、修复 CI 失败 | GitHub Actions 全绿 + GitHub Pages 自动发布 |

---

## 2. 强制架构分层契约（Architecture Boundaries）

1. **领域引擎零污染原则（`src/core/**`）**
   - `src/core/` 下全部代码必须是**纯 TypeScript**，严禁引入 `react`、`react-dom`、`window`、`document`、`localStorage` 或任何浏览器 DOM API。
   - 所有寻路算法、迷宫生成、网格校验与状态编解码必须具备**输入确定性**（随机算法必须支持可选 `seed` 参数），确保 Vitest 在 Node 环境毫秒级 100% 可复现。
2. **UI 层薄委托原则（`src/components/**` & `src/App.tsx`）**
   - 界面组件严禁内置 BFS/Dijkstra/A\* 搜索循环或路径回溯逻辑，必须统一调用 `src/core/algorithms/index.ts` 导出的 `runPathfinding()`。
   - 竞速模式（Compare Race Mode）下左右双画板必须共享同一份 `GridState` 单一事实来源，禁止复制两套独立可编辑网格。
3. **极简工程原则（Ponytail Discipline）**
   - 不引入未经需求论证的抽象工厂、多余状态管理库或死代码；依赖必须先核对 `package.json`，严禁编造不存在的库或 API。

---

## 3. 核心领域 Schema 契约（Executable Data Contract）

所有 `src/core/` 实现与 `tests/` 断言必须严格遵循以下 TypeScript 类型契约：

```ts
export interface Coord {
  readonly row: number;
  readonly col: number;
}

export type CellType = 'empty' | 'wall' | 'weight';
export type AlgorithmId = 'bfs' | 'dijkstra' | 'astar';
export type HeuristicId = 'manhattan' | 'euclidean' | 'octile';
export type MovementMode = '4-dir' | '8-dir';

export const WEIGHT_TERRAIN_COST = 5;
export const DIAGONAL_STEP_FACTOR = Math.SQRT2;

export interface GridState {
  readonly rows: number;
  readonly cols: number;
  readonly cells: readonly CellType[]; // 长度严格等于 rows * cols，行优先索引 row * cols + col
  readonly start: Coord;
  readonly end: Coord;
}

export interface SearchOptions {
  readonly algorithm: AlgorithmId;
  readonly heuristic?: HeuristicId;
  readonly movement: MovementMode;
}

export interface SearchResult {
  readonly algorithm: AlgorithmId;
  readonly heuristic: HeuristicId | null;
  readonly movement: MovementMode;
  readonly found: boolean;
  readonly visitedOrder: readonly Coord[];
  readonly path: readonly Coord[];
  readonly totalCost: number; // 不可达时为 Infinity
  readonly visitedCount: number;
  readonly pathLength: number; // 节点数减 1；不可达时为 0
  readonly isOptimalGuaranteed: boolean;
  readonly computeMs: number;
}
```

---

## 4. 关键算法与边界不变式（Invariants & Anti-Hallucination Checklist）

AI 在生成或修改核心逻辑时，必须逐条自检以下不变式：

1. **加权最优性不变式**：
   - 进入 `empty` 格子的基础步长代价为 `1`（对角移动乘以 `Math.SQRT2`）；进入 `weight`（泥地）格子的基础步长代价为 `WEIGHT_TERRAIN_COST = 5`（对角移动乘以 `Math.SQRT2`）。
   - `dijkstra` 与采用可采纳启发式（4 方向：`manhattan` / `euclidean` / `octile`；8 方向：`octile` / `euclidean`）的 `astar` 必须返回严格最小 `totalCost`；若 8 方向下选择 `manhattan`，须在结果中将 `isOptimalGuaranteed` 标为 `false`（因为 $|dx|+|dy|$ 会高估对角步长 $\sqrt{2}$）。
   - `bfs` 忽略地形权重，当网格包含权重地形时 `isOptimalGuaranteed` 必须为 `false`。
2. **8 方向防穿墙角不变式（No Corner Cutting）**：
   - 在 `8-dir` 模式下，从 `(r, c)` 斜向移动到 `(r + dr, c + dc)` 时，若正交相邻格 `(r + dr, c)` 或 `(r, c + dc)` 中**任意一格**为 `wall`，则该斜向边非法，必须拦截。
3. **不可达与退化边界不变式**：
   - 终点被墙体完全包围时，算法必须在有限步内终止并返回 `found: false`、`path: []`、`totalCost: Infinity`、`pathLength: 0`。
   - `start` 与 `end` 重合时，直接返回 `found: true`、`path: [start]`、`totalCost: 0`、`pathLength: 0`。
4. **URL 地图编解码信任边界**：
   - `decodeGridState(encoded)` 属于外部不可信输入边界：必须校验格式、行列范围（`5 <= rows <= 40`, `5 <= cols <= 60`）、起终点越界与字符合法性；任意非法输入必须返回 `null`，禁止抛出未捕获异常。
5. **UI 审美与无障碍基线**：
   - 交互图标统一使用 `lucide-react`，禁止用 Emoji 替代功能图标。
   - 所有统计数值（访问节点数、路径代价、耗时）必须应用 `tabular-nums` 等宽数字对齐。
   - 浅色实验室与深色黑曜石玻璃双主题下，正文对比度均需满足 WCAG ≥ 4.5:1。
   - **Tailwind CSS v4 手动主题切换契约**：本项目使用 `@tailwindcss/vite` v4，凡通过 `<html class="dark">` 切换深色主题，必须在 `src/index.css` 顶层显式声明 `@custom-variant dark (&:where(.dark, .dark *));`，禁止沿用 Tailwind v3 隐式类切换假设；且首屏初始化算法结果只允许单次求值共享给状态与历史表，避免同一结果出现两套耗时读数。

---

## 5. Git、测试与 PR 协作协议

1. **小步规范提交（Conventional Commits）**：
   - 每次提交必须通过格式校验：`^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9-]+\))?!?: .+`
   - 禁止将多个不相关模块打包为单个巨型 Commit。
2. **先测试、后合入（CI Gate）**：
   - 任何涉及 `src/core/` 的变更必须同步补充或更新 `tests/*.test.ts`。
   - 推送前必须在本地跑通 `npm run check`（`typecheck` + `lint` + `vitest` + `vite build`）。
3. **PR 透明化声明**：
   - 所有特性分支 PR 必须关联对应 Issue（`Closes #<n>`），并在 PR 描述中如实填写 **AI 贡献比例估算表** 与人工审核验证项。

---

## 6. 契约演进日志（Contract Changelog）

| 版本 | 日期 | 关联 Issue / PR / Commit | 变更说明（上下文工程演进） |
| :--- | :--- | :--- | :--- |
| `v1.0.0` | 2026-12-16 | Issue #1 | 初始化全局 AI 协作契约、分层红线、核心 TypeScript Schema 与 4 项算法不变式 |
| `v1.1.0` | 2026-12-16 | Issue #3 / `feat/pathlab-ui` | 实测捕获 Tailwind CSS v4 缺省 `@custom-variant dark` 导致深色模式 `dark:*` 类失效的跨版本习惯偏差，以及 `useState` 重复执行导致首屏耗时不一致问题；将两项约束固化入契约并补充自动化回归单测 |
