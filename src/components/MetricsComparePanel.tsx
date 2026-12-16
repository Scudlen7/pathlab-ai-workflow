import { AlertTriangle, CheckCircle2, Trash2, XCircle } from 'lucide-react';
import { ALGORITHM_META } from '../core/algorithms';
import type { MetricsEntry, SearchResult } from '../core/types';

interface MetricsComparePanelProps {
  currentResult: SearchResult | null;
  history: readonly MetricsEntry[];
  onClearHistory: () => void;
}

function formatCost(cost: number): string {
  if (!Number.isFinite(cost)) return '∞';
  return Number.isInteger(cost) ? String(cost) : cost.toFixed(2);
}

export function MetricsComparePanel({
  currentResult,
  history,
  onClearHistory,
}: MetricsComparePanelProps) {
  return (
    <section aria-label="实验指标与历史对比" className="liquid-glass rounded-2xl p-4 flex flex-col gap-3.5">
      {/* Live single-run summary bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--glass-outline)]">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">实验指标与历史对比</h2>
          {currentResult && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                !currentResult.found
                  ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                  : currentResult.isOptimalGuaranteed
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
              }`}
            >
              {!currentResult.found ? (
                <>
                  <XCircle className="h-3.5 w-3.5" strokeWidth={2} />
                  目标不可达
                </>
              ) : currentResult.isOptimalGuaranteed ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                  严格最优解
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2} />
                  非加权最优（忽略地形或启发不可采纳）
                </>
              )}
            </span>
          )}
        </div>

        {currentResult && (
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap text-xs">
            <div>
              <span className="text-[var(--ink-muted)] mr-1.5">访问节点</span>
              <span className="font-mono-num font-semibold text-[var(--ink-primary)]">
                {currentResult.visitedCount}
              </span>
            </div>
            <div>
              <span className="text-[var(--ink-muted)] mr-1.5">路径步数</span>
              <span className="font-mono-num font-semibold text-[var(--ink-primary)]">
                {currentResult.found ? currentResult.pathLength : '—'}
              </span>
            </div>
            <div>
              <span className="text-[var(--ink-muted)] mr-1.5">路径总代价</span>
              <span className="font-mono-num font-semibold text-amber-700 dark:text-amber-400">
                {formatCost(currentResult.totalCost)}
              </span>
            </div>
            <div>
              <span className="text-[var(--ink-muted)] mr-1.5">计算耗时</span>
              <span className="font-mono-num font-semibold text-[var(--ink-primary)]">
                {currentResult.computeMs.toFixed(2)} ms
              </span>
            </div>
          </div>
        )}
      </div>

      {/* History comparison table */}
      {history.length === 0 ? (
        <p className="text-xs text-[var(--ink-muted)] py-2">
          运行任意算法后，此处将自动记录并横向对比访问节点数、总代价与最优性状态。
        </p>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-[var(--ink-muted)]">
              最近 {history.length} 次实验记录（切换 BFS / Dijkstra / A* 可直观对比剪枝效率）
            </span>
            <button
              type="button"
              onClick={onClearHistory}
              className="text-[11px] text-[var(--ink-muted)] hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Trash2 className="h-3 w-3" strokeWidth={1.85} />
              清空记录
            </button>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--glass-outline)] text-[11px] text-[var(--ink-muted)]">
                <th className="py-1.5 pr-3 font-medium">算法</th>
                <th className="py-1.5 px-3 font-medium">方向 / 启发式</th>
                <th className="py-1.5 px-3 font-medium text-right">访问节点</th>
                <th className="py-1.5 px-3 font-medium text-right">路径步数</th>
                <th className="py-1.5 px-3 font-medium text-right">路径总代价</th>
                <th className="py-1.5 px-3 font-medium text-right">耗时</th>
                <th className="py-1.5 pl-3 font-medium text-right">最优性</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--glass-outline)]">
              {history.map((row) => (
                <tr key={row.id} className="hover:bg-sky-500/[0.04] transition-colors">
                  <td className="py-2 pr-3 font-semibold text-[var(--ink-primary)]">
                    {ALGORITHM_META[row.algorithm].shortLabel}
                  </td>
                  <td className="py-2 px-3 text-[var(--ink-muted)] font-mono-num">
                    {row.movement}
                    {row.heuristic ? ` · ${row.heuristic}` : ''}
                  </td>
                  <td className="py-2 px-3 text-right font-mono-num font-medium text-[var(--ink-primary)]">
                    {row.visitedCount}
                  </td>
                  <td className="py-2 px-3 text-right font-mono-num text-[var(--ink-secondary)]">
                    {row.found ? row.pathLength : '—'}
                  </td>
                  <td className="py-2 px-3 text-right font-mono-num font-semibold text-amber-700 dark:text-amber-400">
                    {formatCost(row.totalCost)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono-num text-[var(--ink-muted)]">
                    {row.computeMs.toFixed(2)} ms
                  </td>
                  <td className="py-2 pl-3 text-right">
                    {!row.found ? (
                      <span className="text-rose-600 dark:text-rose-400 font-medium">不可达</span>
                    ) : row.isOptimalGuaranteed ? (
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium">保证最优</span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-400 font-medium">非最优保证</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
