# PathLab — AI 原生软件开发工作流构建与实践

[![CI Quality Gate](https://github.com/Scudlen7/pathlab-ai-workflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Scudlen7/pathlab-ai-workflow/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/Scudlen7/pathlab-ai-workflow/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Scudlen7/pathlab-ai-workflow/actions/workflows/deploy-pages.yml)

> **在线体验（GitHub Pages）**：[https://scudlen7.github.io/pathlab-ai-workflow/](https://scudlen7.github.io/pathlab-ai-workflow/)
> **任务看板（GitHub Projects）**：[PathLab — AI-Native SE Workflow](https://github.com/users/Scudlen7/projects/1)

本项目是软件工程课程大作业《AI 原生时代的软件开发工作流构建与实践》的完整落地实践。项目围绕一套**契约驱动、人机边界清晰的五阶段 AI 原生开发工作流**，以纯前端交互式寻路算法实验室 **PathLab**（支持 BFS / Dijkstra / A\*、加权泥地地形、4/8 方向防穿墙角、双算法同屏同步竞速与 URL Hash 地图分享）为验证载体，在公开 GitHub 仓库中完整打通从需求契约、原型设计、特性分支 PR 到 GitHub Actions 质量门禁与 GitHub Pages 自动部署的全链路闭环。

---

## 一、AI 原生五阶段软件工程工作流架构

![AI 原生软件开发五阶段人机协同闭环工作流](docs/assets/ai-workflow-architecture.png)

> 架构图同时提供矢量版 [ai-workflow-architecture.svg](docs/assets/ai-workflow-architecture.svg) 与可二次编辑的 Draw.io 源文件 [ai-workflow-architecture.drawio](docs/assets/ai-workflow-architecture.drawio)。

### 五个核心阶段与人机边界设计

| 阶段 | AI 编程助手角色 | 人类工程师审核 / 决策点（Human Gate） | 阶段契约与工程产物 |
| :--- | :--- | :--- | :--- |
| **01 需求分析与契约化** | 将自然语言拆解为 TypeScript Schema、不变量与 Given-When-Then 验收用例 | **Gate 1：契约签收**——划定范围、确认数据结构与不可逾越的边界禁区 | [prompt_contract.md](prompt_contract.md)、GitHub Issues（`#1`–`#5`） |
| **02 原型与设计** | 生成布局线框草图、设计系统 Token 与交互规范文档 | **Gate 2：原型拍板**——确定 Liquid Glass 视觉方向、浅/深双主题与交互优先级 | [wireframe.svg](docs/prototype/wireframe.svg)、[DESIGN.md](docs/prototype/DESIGN.md) |
| **03 核心开发实现** | 在 VS Code 中按分层红线实现纯 TS 算法引擎与 React 交互界面 | 监控分层解耦（`src/core/` 零 DOM 依赖），拦截过度设计与需求漂移 | `src/core/`、`src/components/` |
| **04 版本控制与协作** | 按小步原子粒度编写 Conventional Commits，发起特性分支 PR 并透明声明 AI 占比 | **Gate 3：PR 合并门禁**——核查 Diff、AI 贡献声明与看板联动状态后批准合入 | Feature Branches、PR `#6`–`#10`、GitHub Projects 看板 |
| **05 测试与质量保障** | 生成覆盖边界条件的 Vitest 单元测试；遇 CI 报错或幻觉时修订契约再修复 | 验收线上真实体验与视觉对比度，沉淀上下文工程复盘 | `tests/`（21 项单测）、GitHub Actions、[Reflection.md](docs/Reflection.md) |

---

## 二、工具链组合与闭环配置

| 环节 | 选用工具 | 落地方式与联动位置 |
| :--- | :--- | :--- |
| **需求与任务管理** | GitHub Issues + GitHub Projects | 结构化契约模板 [.github/ISSUE_TEMPLATE/feature_contract.yml](.github/ISSUE_TEMPLATE/feature_contract.yml)，公开看板 [Projects #1](https://github.com/users/Scudlen7/projects/1) 与 PR `Closes #N` 自动联动 |
| **开发与 AI 协作** | VS Code + Git + GitHub + Antigravity | 全局契约 [prompt_contract.md](prompt_contract.md)（已演进至 `v1.1.0`）通过 [AGENTS.md](AGENTS.md) 自动生效；[.vscode/settings.json](.vscode/settings.json) 统一代码检查与行尾规范 |
| **版本与 PR 门禁** | GitHub PR Template + Actions Commit Check | [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) 强制填写 AI 贡献比例估算表；CI 自动校验 PR 标题与每次 Commit 符合 Conventional Commits |
| **测试与持续部署** | TypeScript + ESLint + Vitest + GitHub Actions + GitHub Pages | [.github/workflows/ci.yml](.github/workflows/ci.yml) 执行类型、Lint、单测覆盖率与生产构建四重校验；[.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) 在合并 `main` 后自动发布上线 |

---

## 三、PathLab 实测界面与核心特性

### 核心能力
- **纯算法核心与界面彻底解耦（`src/core/`，语句覆盖率 >96%）**：支持 **BFS**、**Dijkstra**、**A\***（Octile / Manhattan / Euclidean 启发式），完整实现加权泥地地形（代价 ×5）、4/8 方向切换与 **8 方向防斜向穿墙角（No Corner Cutting）**、可传种子的递归回溯迷宫生成器与 RLE URL 地图编解码器。
- **双算法同屏同步竞速模式**：左右双画板共享同一底层 `GridState` 单一事实来源，同步按 Tick 推进波前，直观对比节点探索缩减率与路径最优性（如默认泥地峡谷下 A\* 比 Dijkstra 少探索 **31.8%** 节点且路径总代价均为 **33**）。
- **Liquid Glass 交互与无障碍双主题**：融合悬浮毛玻璃控制甲板、`motion/react` 弹簧胶囊与 Liquid Type 字标、浅色实验室 / 深色黑曜石一键切换（经实测对比度达 WCAG AA/AAA）、键盘快捷键（`Space` / `←` / `→`）与 `#map=...` URL 链接分享。

### 实测预览

**1. 浅色实验室风（加权泥地峡谷最优绕行）**
![PathLab 浅色实验室模式](docs/assets/demo-light.png)

**2. 双算法同屏同步竞速（Dijkstra vs A\*）**
![PathLab 双算法同屏同步竞速](docs/assets/demo-race.png)

**3. 深色黑曜石玻璃风（Tailwind v4 `@custom-variant dark` 契约修复后实测）**
![PathLab 深色黑曜石玻璃模式](docs/assets/demo-dark.png)

---

## 四、特性分支与 PR 工程追溯记录

| PR | 分支 | 关联 Issue | 核心内容 | AI 贡献估算 | CI 状态 |
| :--- | :--- | :---: | :--- | :---: | :---: |
| [#6](https://github.com/Scudlen7/pathlab-ai-workflow/pull/6) | `chore/workflow-and-ci` | Closes #1 | 五阶段工作流图、`prompt_contract.md`、原型文档与双 Actions 流水线 | ~85% | Pass |
| [#7](https://github.com/Scudlen7/pathlab-ai-workflow/pull/7) | `feat/core-engine` | Closes #2 | 纯 TS 寻路引擎（BFS / Dijkstra / A\*）、防穿墙角、迷宫与 16 项核心单测 | ~88% | Pass |
| [#8](https://github.com/Scudlen7/pathlab-ai-workflow/pull/8) | `feat/pathlab-ui` | Closes #3 | Liquid Glass 双主题交互工作台 + Tailwind v4 深色翻车契约修复（`v1.1.0`） | ~84% | Pass |
| [#9](https://github.com/Scudlen7/pathlab-ai-workflow/pull/9) | `feat/compare-race-mode` | Closes #4 | 双算法同屏竞速、URL Hash 地图分享、视觉巡检 5 项打磨与 21 项单测 | ~86% | Pass |
| [#10](https://github.com/Scudlen7/pathlab-ai-workflow/pull/10) | `docs/reflection-and-release` | Closes #5 | 线上 Pages 实测截图、README 终版完善与反思报告 `docs/Reflection.md` | ~80% | Pass |

---

## 五、本地开发与验证

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 一键运行完整质量门禁（typecheck + eslint + vitest + vite build）
npm run check

# 查看 src/core 单元测试覆盖率
npm run test:coverage
```

---

## 六、作业交付物导航

1. **项目与工作流总览**：[README.md](README.md) · [工作流架构图](docs/assets/ai-workflow-architecture.png)
2. **全局 AI 协作契约**：[prompt_contract.md](prompt_contract.md) · [AGENTS.md](AGENTS.md)
3. **原型设计与自主决策录**：[wireframe.svg](docs/prototype/wireframe.svg) · [DESIGN.md](docs/prototype/DESIGN.md) · [DECISIONS.md](docs/DECISIONS.md)
4. **应用源码与单元测试**：`src/` · `tests/`（共 5 个测试文件、21 个单元测试）
5. **反思与总结报告**：[docs/Reflection.md](docs/Reflection.md)
