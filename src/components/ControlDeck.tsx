import {
  BrickWall,
  Compass,
  Eraser,
  Grid2x2,
  Mountain,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ALGORITHM_META, HEURISTIC_LABELS } from '../core/algorithms';
import type { AlgorithmId, CellType, HeuristicId, MovementMode } from '../core/types';
import type { WorkspaceMode } from './HeaderBar';

export type PresetId = 'canyon' | 'maze' | 'random' | 'clear';

interface ControlDeckProps {
  mode: WorkspaceMode;
  brush: CellType;
  algorithm: AlgorithmId;
  leftAlgorithm: AlgorithmId;
  rightAlgorithm: AlgorithmId;
  heuristic: HeuristicId;
  movement: MovementMode;
  onBrushChange: (brush: CellType) => void;
  onAlgorithmChange: (algo: AlgorithmId) => void;
  onLeftAlgorithmChange: (algo: AlgorithmId) => void;
  onRightAlgorithmChange: (algo: AlgorithmId) => void;
  onHeuristicChange: (heuristic: HeuristicId) => void;
  onMovementChange: (movement: MovementMode) => void;
  onApplyPreset: (preset: PresetId) => void;
}

const BRUSHES: readonly { id: CellType; label: string; hint: string }[] = [
  { id: 'wall', label: '障碍墙', hint: '不可穿越' },
  { id: 'weight', label: '泥地 ×5', hint: '高代价地形' },
  { id: 'empty', label: '橡皮擦', hint: '恢复空地' },
];

const ALGORITHMS: readonly AlgorithmId[] = ['bfs', 'dijkstra', 'astar'];
const HEURISTICS: readonly HeuristicId[] = ['octile', 'manhattan', 'euclidean'];

export function ControlDeck({
  mode,
  brush,
  algorithm,
  leftAlgorithm,
  rightAlgorithm,
  heuristic,
  movement,
  onBrushChange,
  onAlgorithmChange,
  onLeftAlgorithmChange,
  onRightAlgorithmChange,
  onHeuristicChange,
  onMovementChange,
  onApplyPreset,
}: ControlDeckProps) {
  const showHeuristic =
    mode === 'single'
      ? algorithm === 'astar'
      : leftAlgorithm === 'astar' || rightAlgorithm === 'astar';

  return (
    <section
      aria-label="实验控制甲板"
      className="liquid-glass rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
    >
      {/* Brush tools */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[11px] font-medium text-[var(--ink-muted)] mr-0.5">画笔</span>
        <div
          className="glass-track p-1 rounded-xl inline-flex items-center gap-0.5"
          role="radiogroup"
          aria-label="地图画笔"
        >
          {BRUSHES.map((item) => {
            const active = brush === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                title={item.hint}
                onClick={() => onBrushChange(item.id)}
                className="relative px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="brush-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                    className="absolute inset-0 rounded-lg glass-active-pill"
                  />
                )}
                <span
                  className={`relative z-10 inline-flex items-center gap-1.5 ${
                    active
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {item.id === 'wall' && <BrickWall className="h-3.5 w-3.5" strokeWidth={1.85} />}
                  {item.id === 'weight' && (
                    <Mountain
                      className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400"
                      strokeWidth={1.85}
                    />
                  )}
                  {item.id === 'empty' && <Eraser className="h-3.5 w-3.5" strokeWidth={1.85} />}
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Algorithm(s), Heuristic & Movement */}
      <div className="flex items-center gap-2.5 flex-wrap">
        {mode === 'single' ? (
          <div
            className="glass-track p-1 rounded-xl inline-flex items-center gap-0.5"
            role="radiogroup"
            aria-label="寻路算法"
          >
            {ALGORITHMS.map((algo) => {
              const active = algorithm === algo;
              return (
                <button
                  key={algo}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  title={ALGORITHM_META[algo].description}
                  onClick={() => onAlgorithmChange(algo)}
                  className="relative px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="algo-pill"
                      transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                      className="absolute inset-0 rounded-lg glass-active-pill"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      active
                        ? 'text-sky-700 dark:text-sky-300'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {ALGORITHM_META[algo].shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 flex-wrap">
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <span>左</span>
              <select
                value={leftAlgorithm}
                onChange={(e) => onLeftAlgorithmChange(e.target.value as AlgorithmId)}
                aria-label="左画板竞速算法"
                className="glass-track rounded-xl px-2.5 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 bg-transparent cursor-pointer"
              >
                {ALGORITHMS.map((a) => (
                  <option
                    key={a}
                    value={a}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {ALGORITHM_META[a].shortLabel}
                  </option>
                ))}
              </select>
            </label>
            <span className="text-[11px] font-mono-num font-semibold text-[var(--ink-muted)]">
              VS
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <span>右</span>
              <select
                value={rightAlgorithm}
                onChange={(e) => onRightAlgorithmChange(e.target.value as AlgorithmId)}
                aria-label="右画板竞速算法"
                className="glass-track rounded-xl px-2 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-transparent cursor-pointer"
              >
                {ALGORITHMS.map((a) => (
                  <option
                    key={a}
                    value={a}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {ALGORITHM_META[a].shortLabel}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {showHeuristic && (
          <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
            <span className="sr-only">A* 启发函数</span>
            <select
              value={heuristic}
              onChange={(e) => onHeuristicChange(e.target.value as HeuristicId)}
              aria-label="A* 启发函数"
              className="glass-track rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-transparent cursor-pointer"
            >
              {HEURISTICS.map((h) => (
                <option
                  key={h}
                  value={h}
                  className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  {HEURISTIC_LABELS[h]}
                </option>
              ))}
            </select>
          </label>
        )}

        <div
          className="glass-track p-1 rounded-xl inline-flex items-center gap-0.5"
          role="radiogroup"
          aria-label="移动方向"
        >
          {(['4-dir', '8-dir'] as const).map((dir) => {
            const active = movement === dir;
            return (
              <button
                key={dir}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onMovementChange(dir)}
                className="relative px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
              >
                {active && (
                  <motion.span
                    layoutId="move-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                    className="absolute inset-0 rounded-lg glass-active-pill"
                  />
                )}
                <span
                  className={`relative z-10 inline-flex items-center gap-1 ${
                    active ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {dir === '4-dir' ? (
                    <Grid2x2 className="h-3.5 w-3.5" strokeWidth={1.85} />
                  ) : (
                    <Compass className="h-3.5 w-3.5" strokeWidth={1.85} />
                  )}
                  {dir === '4-dir' ? '4 向' : '8 向'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Presets */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onApplyPreset('canyon')}
          className="glass-track hover:bg-white/60 dark:hover:bg-white/10 transition-colors rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Mountain className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" strokeWidth={1.85} />
          泥地峡谷
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onApplyPreset('maze')}
          className="glass-track hover:bg-white/60 dark:hover:bg-white/10 transition-colors rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" strokeWidth={1.85} />
          递归迷宫
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onApplyPreset('random')}
          className="glass-track hover:bg-white/60 dark:hover:bg-white/10 transition-colors rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Shuffle
            className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
            strokeWidth={1.85}
          />
          随机地形
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onApplyPreset('clear')}
          title="清空所有墙体与泥地"
          className="glass-track hover:bg-rose-500/12 hover:text-rose-700 dark:hover:text-rose-300 transition-colors rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] inline-flex items-center gap-1 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.85} />
          清空
        </motion.button>
      </div>
    </section>
  );
}
