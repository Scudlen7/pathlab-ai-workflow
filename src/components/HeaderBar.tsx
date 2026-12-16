import { Check, Columns2, Compass, Layers, Moon, Share2, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ALGORITHM_META } from '../core/algorithms';
import type { AlgorithmId, MovementMode } from '../core/types';
import { LiquidTitle } from './LiquidTitle';

export type WorkspaceMode = 'single' | 'race';

interface HeaderBarProps {
  mode: WorkspaceMode;
  algorithm: AlgorithmId;
  leftAlgorithm: AlgorithmId;
  rightAlgorithm: AlgorithmId;
  movement: MovementMode;
  theme: 'light' | 'dark';
  shareCopied: boolean;
  onModeChange: (mode: WorkspaceMode) => void;
  onShareMap: () => void;
  onToggleTheme: () => void;
}

export function HeaderBar({
  mode,
  algorithm,
  leftAlgorithm,
  rightAlgorithm,
  movement,
  theme,
  shareCopied,
  onModeChange,
  onShareMap,
  onToggleTheme,
}: HeaderBarProps) {
  const statusText =
    mode === 'single'
      ? `${ALGORITHM_META[algorithm].label} · ${movement === '8-dir' ? '8 方向防穿墙角' : '4 方向正交'}`
      : `${ALGORITHM_META[leftAlgorithm].shortLabel} vs ${ALGORITHM_META[rightAlgorithm].shortLabel} 同步竞速`;

  return (
    <header className="liquid-glass rounded-2xl px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="h-9 w-9 rounded-xl flex items-center justify-center bg-sky-600/12 dark:bg-sky-400/15 border border-sky-600/25 dark:border-sky-400/25 text-sky-700 dark:text-sky-300 shrink-0"
          aria-hidden="true"
        >
          <Compass className="h-5 w-5" strokeWidth={1.85} />
        </div>
        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
          <LiquidTitle />
          <span className="h-4 w-px bg-[var(--glass-outline)] hidden lg:inline-block" />
          <AnimatePresence mode="wait">
            <motion.span
              key={`${mode}-${statusText}`}
              initial={{ opacity: 0, y: 4, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(4px)' }}
              transition={{ duration: 0.18 }}
              className="text-xs sm:text-sm font-medium text-[var(--ink-muted)] truncate"
            >
              {statusText}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {/* Mode segmented glass switcher */}
      <div
        className="glass-track p-1 rounded-full inline-flex items-center gap-0.5"
        role="tablist"
        aria-label="实验模式切换"
      >
        {(
          [
            { id: 'single', label: '单算法实验' },
            { id: 'race', label: '双算法竞速' },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(tab.id)}
              className="relative px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className="absolute inset-0 rounded-full glass-active-pill"
                />
              )}
              <span
                className={`relative z-10 inline-flex items-center gap-1.5 ${
                  active
                    ? 'text-sky-700 dark:text-sky-300'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.id === 'single' ? (
                  <Layers className="h-3.5 w-3.5" strokeWidth={1.85} />
                ) : (
                  <Columns2 className="h-3.5 w-3.5" strokeWidth={1.85} />
                )}
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Utility actions */}
      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onShareMap}
          aria-label="复制当前地图分享链接"
          className="glass-track hover:bg-white/60 dark:hover:bg-white/10 transition-colors rounded-xl px-3 py-2 text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          {shareCopied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} />
              <span className="text-emerald-700 dark:text-emerald-300">已复制链接</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" strokeWidth={1.85} />
              <span>分享地图</span>
            </>
          )}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? '切换到深色黑曜石模式' : '切换到浅色实验室模式'}
          className="glass-track hover:bg-white/60 dark:hover:bg-white/10 transition-colors rounded-xl px-3 py-2 text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          {theme === 'light' ? (
            <>
              <Moon className="h-3.5 w-3.5 text-slate-600" strokeWidth={1.85} />
              <span>深色玻璃</span>
            </>
          ) : (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-400" strokeWidth={1.85} />
              <span>浅色实验室</span>
            </>
          )}
        </motion.button>
      </div>
    </header>
  );
}
