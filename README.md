# PathLab — AI 原生软件开发工作流构建与实践

[![CI Quality Gate](https://github.com/Scudlen7/pathlab-ai-workflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Scudlen7/pathlab-ai-workflow/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/Scudlen7/pathlab-ai-workflow/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Scudlen7/pathlab-ai-workflow/actions/workflows/deploy-pages.yml)

> **在线体验（GitHub Pages）**：[https://scudlen7.github.io/pathlab-ai-workflow/](https://scudlen7.github.io/pathlab-ai-workflow/)
> **任务看板（GitHub Projects）**：[PathLab — AI-Native SE Workflow](https://github.com/users/Scudlen7/projects/1)

本项目是软件工程课程大作业《AI 原生时代的软件开发工作流构建与实践》的完整落地实践。项目围绕一套**契约驱动、人机边界清晰的五阶段 AI 原生开发工作流**，以纯前端交互式寻路算法实验室 **PathLab**（支持 BFS / Dijkstra / A\*、加权地形、4/8 方向防穿墙角、双算法同屏同步竞速与 URL 地图分享）为验证载体，在公开 GitHub 仓库中打通从需求契约到自动化部署的全链路闭环。

---

## 一、AI 原生五阶段软件工程工作流架构

![AI 原生软件开发五阶段人机协同闭环工作流](docs/assets/ai-workflow-architecture.png)

> 架构图提供矢量版 [ai-workflow-architecture.svg](docs/assets/ai-workflow-architecture.svg) 与可二次编辑源文件 [ai-workflow-architecture.drawio](docs/assets/ai-workflow-architecture.drawio)。

### 五个核心阶段与人机边界设计

| 阶段 | AI 编程助手角色 | 人类工程师审核 / 决策点（Human Gate） | 阶段契约与工程产物 |
| :--- | :--- | :--- | :--- |
| **01 需求分析与契约化** | 将自然语言拆解为 TypeScript Schema、不变量与 Given-When-Then 验收用例 | **Gate 1：契约签收**——划定范围、确认数据结构与不可逾越的边界禁区 | [prompt_contract.md](prompt_contract.md)、GitHub Issues（`#1`–`#5`） |
| **02 原型与设计** | 生成布局线框草图、设计系统 Token 与交互规范文档 | **Gate 2：原型拍板**——确定 Liquid Glass 视觉方向、浅/深双主题与交互优先级 | [wireframe.svg](docs/prototype/wireframe.svg)、[DESIGN.md](docs/prototype/DESIGN.md) |
| **03 核心开发实现** | 在 VS Code 中按分层红线实现纯 TS 算法引擎与 React 交互界面 | 监控分层解耦（`src/core/` 零 DOM 依赖），拦截过度设计与需求漂移 | `src/core/`、`src/components/` |
| **04 版本控制与协作** | 按小步原子粒度编写 Conventional Commits，发起特性分支 PR 并透明声明 AI 占比 | **Gate 3：PR 合并门禁**——核查 Diff、AI 贡献声明与看板联动状态后批准合入 | Feature Branches、PRs、GitHub Projects 看板 |
| **05 测试与质量保障** | 生成覆盖边界条件的 Vitest 单元测试；遇 CI 报错或幻觉时修订契约再修复 | 验收线上真实体验并沉淀上下文工程复盘 | `tests/`、GitHub Actions CI/CD、[Reflection.md](docs/Reflection.md) |

---

## 二、工具链组合与闭环配置

| 环节 | 选用工具 | 落地方式与联动位置 |
| :--- | :--- | :--- |
| **需求与任务管理** | GitHub Issues + GitHub Projects | 结构化契约模板 [.github/ISSUE_TEMPLATE/feature_contract.yml](.github/ISSUE_TEMPLATE/feature_contract.yml)，公开看板 [Projects #1](https://github.com/users/Scudlen7/projects/1) 与 PR `Closes #N` 自动联动 |
| **开发与 AI 协作** | VS Code + Git + GitHub + Antigravity | 全局契约 [prompt_contract.md](prompt_contract.md) 通过 [AGENTS.md](AGENTS.md) 自动生效；[.vscode/settings.json](.vscode/settings.json) 统一代码检查与行尾规范 |
| **版本与 PR 门禁** | GitHub PR Template + Actions Commit Check | [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) 强制填写 AI 贡献比例估算表；CI 自动校验 PR 标题与每次 Commit 符合 Conventional Commits |
| **测试与持续部署** | TypeScript + ESLint + Vitest + GitHub Actions + GitHub Pages | [.github/workflows/ci.yml](.github/workflows/ci.yml) 执行类型、Lint、单测覆盖率与生产构建四重校验；[.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) 在合并 `main` 后自动发布上线 |

---

## 三、微型实践项目：PathLab 核心特性

- **纯算法核心与界面彻底解耦（`src/core/`）**：支持 **BFS**、**Dijkstra**、**A\***（Octile / Euclidean / Manhattan 启发式），完整实现加权泥地地形（代价 ×5）、4/8 方向切换与 **8 方向防斜向穿墙角（No Corner Cutting）**、可传种子的递归回溯迷宫生成器与安全 URL 地图编解码。
- **双算法同屏同步竞速模式**：左右双画板共享同一底层地图状态，同步按 Tick 推进波前，直观对比不同算法的探索节点数与加权路径最优性。
- **Liquid Glass 交互与双主题**：采用悬浮毛玻璃控制甲板、Motion 弹簧动效与浅色实验室 / 深色黑曜石一键主题切换，支持播放/暂停/单步调试/倍速调节与等宽数字指标对比表。

---

## 四、本地开发与验证

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 一键运行完整质量门禁（typecheck + eslint + vitest + vite build）
npm run check
```

---

## 五、交付物导航

1. **项目与工作流总览**：[README.md](README.md) · [工作流架构图](docs/assets/ai-workflow-architecture.png)
2. **全局 AI 协作契约**：[prompt_contract.md](prompt_contract.md) · [AGENTS.md](AGENTS.md)
3. **原型设计与自主决策录**：[wireframe.svg](docs/prototype/wireframe.svg) · [DESIGN.md](docs/prototype/DESIGN.md) · [DECISIONS.md](docs/DECISIONS.md)
4. **应用源码与单元测试**：`src/` · `tests/`
5. **反思与总结报告**：[docs/Reflection.md](docs/Reflection.md)（待 Stage 5 实测收尾合入）
