import { CheckCircle2, Gauge, Trophy } from 'lucide-react';
import { ALGORITHM_META } from '../core/algorithms';
import { summarizeRace } from '../core/compare';
import type { SearchResult } from '../core/types';

interface RaceCompareBannerProps {
  leftResult: SearchResult | null;
  rightResult: SearchResult | null;
  step: number;
}

function formatCost(cost: number): string {
  if (!Number.isFinite(cost)) return '∞';
  return Number.isInteger(cost) ? String(cost) : cost.toFixed(2);
}

export function RaceCompareBanner({
  leftResult,
  rightResult,
  step,
}: RaceCompareBannerProps) {
  if (!leftResult || !rightResult) {
    return (
      <div className="liquid-glass rounded-2xl px-4 py-3 text-xs text-[var(--ink-muted)] flex items-center gap-2">
        <Gauge className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" strokeWidth={1.85} />
        <span>
          左右画板共享同一份地图状态：在任意一侧绘制障碍墙或拖拽起终点，另一侧即时同步；点击「运行」开始同屏同步竞速。
        </span>
      </div>
    );
  }

  const summary = summarizeRace(leftResult, rightResult);
  const leftVisitedNow = Math.min(step, leftResult.visitedOrder.length);
  const rightVisitedNow = Math.min(step, rightResult.visitedOrder.length);
  const maxVisited = Math.max(leftResult.visitedCount, rightResult.visitedCount, 1);

  return (
    <section
      aria-label="双算法竞速实时对比"
      className="liquid-glass rounded-2xl px-4 py-3.5 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--ink-primary)]">
          <Trophy className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={2} />
          <span>{summary.headline}</span>
        </div>
        {summary.bothFound && summary.equalCost && (
          <div className="flex items-center gap-3 flex-wrap">
            <div className="hidden sm:flex items-center gap-2.5 text-[11px] text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500 inline-block" />
                起点
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500 inline-block" />
                终点
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm cell-wall inline-block" />
                障碍
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm cell-mud border border-amber-500/40 inline-block" />
                泥地 ×5
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/55 inline-block" />
                波前
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500 inline-block" />
                最短路
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
              双侧最优代价校验一致
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {[
          { label: '左画板', res: leftResult, liveVisited: leftVisitedNow, barColor: 'bg-sky-500' },
          { label: '右画板', res: rightResult, liveVisited: rightVisitedNow, barColor: 'bg-amber-500' },
        ].map(({ label, res, liveVisited, barColor }) => {
          const pct = Math.round((liveVisited / maxVisited) * 100);
          return (
            <div key={label} className="glass-track rounded-xl px-3 py-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--ink-primary)]">
                  {label} · {ALGORITHM_META[res.algorithm].shortLabel}
                  {res.heuristic ? ` (${res.heuristic})` : ''}
                </span>
                <div className="flex items-center gap-3 font-mono-num">
                  <span className="text-[var(--ink-muted)]">
                    节点 <strong className="text-[var(--ink-primary)]">{liveVisited}</strong>/{res.visitedCount}
                  </span>
                  <span className="text-[var(--ink-muted)]">
                    总代价 <strong className="text-amber-800 dark:text-amber-400">{formatCost(res.totalCost)}</strong>
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-150 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
