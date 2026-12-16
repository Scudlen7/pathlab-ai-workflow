import { Compass, Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ALGORITHM_META } from '../core/algorithms';
import type { AlgorithmId, MovementMode } from '../core/types';
import { LiquidTitle } from './LiquidTitle';

interface HeaderBarProps {
  algorithm: AlgorithmId;
  movement: MovementMode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function HeaderBar({
  algorithm,
  movement,
  theme,
  onToggleTheme,
}: HeaderBarProps) {
  const meta = ALGORITHM_META[algorithm];

  return (
    <header className="liquid-glass rounded-2xl px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div
          className="h-9 w-9 rounded-xl flex items-center justify-center bg-sky-600/12 dark:bg-sky-400/15 border border-sky-600/25 dark:border-sky-400/25 text-sky-700 dark:text-sky-300"
          aria-hidden="true"
        >
          <Compass className="h-5 w-5" strokeWidth={1.85} />
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <LiquidTitle />
          <span className="h-4 w-px bg-[var(--glass-outline)] hidden sm:inline-block" />
          <AnimatePresence mode="wait">
            <motion.span
              key={`${algorithm}-${movement}`}
              initial={{ opacity: 0, y: 4, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(4px)' }}
              transition={{ duration: 0.18 }}
              className="text-xs sm:text-sm font-medium text-[var(--ink-muted)]"
            >
              {meta.label} · {movement === '8-dir' ? '8 方向防穿墙角' : '4 方向正交'}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center gap-2">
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
