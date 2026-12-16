# PathLab Design System & Visual Direction (`DESIGN.md`)

> 阶段 2（原型与设计）产物，对应线框原型 [wireframe.svg](./wireframe.svg)。

## 1. 视觉世界与灵感定位

PathLab 定位为 **Operate 模式的高精度交互式算法实验室**，融合三组视觉与动效参考的核心气质：
- **Liquid Glass UI**：分层半透明毛玻璃容器（`backdrop-filter: blur(20px) saturate(180%)`）、1px 折射镜面高光边缘（`inset 0 1px 0` specular highlight）与柔和环境深度阴影，使工具栏与回放 Dock 如光学玻璃片浮于工程网格之上。
- **beUI Pro**：高精度分段胶囊切换器（Motion `layoutId` 弹簧滑动高亮）、微距按压反馈与克制的信息密度。
- **Liquid Type (Motion)**：顶部品牌字标与当前算法读数具备弹簧驱动的柔和字重/伸缩微动效，动效只服务于状态切换与视觉引导，绝不喧宾夺主。

## 2. 双主题色彩 Token（WCAG ≥ 4.5:1 校验）

| 语义角色 | 浅色实验室风（Default Light Lab） | 深色黑曜石玻璃风（Dark Obsidian Glass） | 用途说明 |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#f3f5f8`（冷瓷白 + 工程点阵） | `#090c12`（深黑曜石 + 暗星点阵） | 页面主背景 |
| `--glass-bg` | `rgba(255, 255, 255, 0.72)` | `rgba(17, 23, 35, 0.68)` | 悬浮 Liquid Glass 控制栏 / Dock |
| `--glass-border` | `rgba(15, 23, 42, 0.11)` | `rgba(226, 232, 240, 0.14)` | 玻璃外轮廓 1px 细线 |
| `--glass-rim` | `rgba(255, 255, 255, 0.90)` | `rgba(255, 255, 255, 0.16)` | 顶部 1px 折射镜面高光 |
| `--ink-primary` | `#0f172a` | `#f1f5f9` | 标题、正文与指标数字 |
| `--ink-muted` | `#475569` | `#94a3b8` | 次级标签与图例说明 |
| `--cell-wall` | `#1e293b` | `#334155` | 不可穿越障碍墙 |
| `--cell-weight` | `#fef3c7` / 纹路 `#d97706` | `#451a03` / 纹路 `#f59e0b` | 泥地权重地形（代价 ×5） |
| `--cell-start` | `#059669`（翡翠绿） | `#10b981` | 起点图钉 |
| `--cell-end` | `#e11d48`（珊瑚红） | `#fb7185` | 终点图钉 |
| `--cell-visited` | `#0284c7` / 柔青波前 `#bae6fd` | `#0ea5e9` / 柔蓝 `#0c4a6e` | 算法已探索波前 |
| `--cell-path` | `#d97706`（琥珀金） | `#fbbf24`（暖金高亮） | 最终最短路径轨迹 |

## 3. 排版与交互规范

- **字体组合**：界面正文 `Plus Jakarta Sans` + 中文字体回退（`PingFang SC`, `Microsoft YaHei`）；代码、坐标与数值读数 `IBM Plex Mono` 并全局启用 `font-variant-numeric: tabular-nums`。
- **图标系统**：全部操作图标由 `lucide-react` 统一渲染（`strokeWidth={1.85}`），禁止 Emoji 代替功能图标。
- **可访问性与减动效**：所有按钮均提供可见聚焦环与 `aria-label`；支持键盘快捷键（`Space` 播放/暂停、`ArrowRight` 单步前进）并尊重 `prefers-reduced-motion`。
