import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { motion } from 'motion/react';

export type PlaybackSpeed = 0.5 | 1 | 2 | 4 | 'instant';

interface PlaybackBarProps {
  isPlaying: boolean;
  step: number;
  maxStep: number;
  speed: PlaybackSpeed;
  onTogglePlay: () => void;
  onStepChange: (nextStep: number) => void;
  onReplay: () => void;
  onClearVisuals: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
}

const SPEEDS: readonly { value: PlaybackSpeed; label: string }[] = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
  { value: 4, label: '4×' },
  { value: 'instant', label: '瞬时' },
];

export function PlaybackBar({
  isPlaying,
  step,
  maxStep,
  speed,
  onTogglePlay,
  onStepChange,
  onReplay,
  onClearVisuals,
  onSpeedChange,
}: PlaybackBarProps) {
  return (
    <section
      aria-label="播放与单步控制条"
      className="liquid-glass rounded-2xl sm:rounded-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
    >
      {/* Transport controls */}
      <div className="flex items-center gap-1.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={onTogglePlay}
          aria-label={isPlaying ? '暂停播放' : '开始或继续播放'}
          className="rounded-full px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-slate-950 shadow-sm inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 fill-current" strokeWidth={2} />
              <span>暂停</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" strokeWidth={2} />
              <span>{step > 0 && step < maxStep ? '继续' : '运行'}</span>
            </>
          )}
        </motion.button>

        <button
          type="button"
          disabled={step <= 0}
          onClick={() => onStepChange(Math.max(0, step - 1))}
          aria-label="单步后退"
          title="单步后退 (←)"
          className="glass-track disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/60 dark:hover:bg-white/10 rounded-full p-2 text-[var(--ink-primary)] cursor-pointer transition-colors"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2} />
        </button>

        <button
          type="button"
          disabled={maxStep === 0 || step >= maxStep}
          onClick={() => onStepChange(Math.min(maxStep, step + 1))}
          aria-label="单步前进"
          title="单步前进 (→)"
          className="glass-track disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/60 dark:hover:bg-white/10 rounded-full p-2 text-[var(--ink-primary)] cursor-pointer transition-colors"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={onReplay}
          aria-label="重新播放动画"
          title="重新播放"
          className="glass-track hover:bg-white/60 dark:hover:bg-white/10 rounded-full p-2 text-[var(--ink-primary)] cursor-pointer transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={onClearVisuals}
          aria-label="清除搜索轨迹"
          title="仅清除波前与路径，保留地形"
          className="glass-track hover:bg-white/60 dark:hover:bg-white/10 rounded-full px-2.5 py-2 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Eraser className="h-3.5 w-3.5" strokeWidth={1.85} />
          <span className="hidden sm:inline">清轨迹</span>
        </button>
      </div>

      {/* Scrubber */}
      <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
        <input
          type="range"
          min={0}
          max={Math.max(1, maxStep)}
          value={Math.min(step, Math.max(1, maxStep))}
          disabled={maxStep === 0}
          onChange={(e) => onStepChange(Number(e.target.value))}
          aria-label="搜索步进时间轴"
          className="lab-scrubber flex-1"
        />
        <span className="font-mono-num text-[11px] font-medium text-[var(--ink-muted)] min-w-[74px] text-right">
          {step} / {maxStep}
        </span>
      </div>

      {/* Speed segmented selector */}
      <div className="glass-track p-0.5 rounded-full inline-flex items-center gap-0.5" role="radiogroup" aria-label="播放倍速">
        {SPEEDS.map((item) => {
          const active = speed === item.value;
          return (
            <button
              key={String(item.value)}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSpeedChange(item.value)}
              className="relative px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer"
            >
              {active && (
                <motion.span
                  layoutId="speed-pill"
                  transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                  className="absolute inset-0 rounded-full glass-active-pill"
                />
              )}
              <span className={`relative z-10 font-mono-num ${active ? 'text-[var(--ink-primary)] font-semibold' : 'text-[var(--ink-muted)]'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
