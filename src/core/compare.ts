import { ALGORITHM_META } from './algorithms';
import type { SearchResult } from './types';

export interface RaceSummary {
  readonly bothFound: boolean;
  readonly equalCost: boolean;
  readonly fewerNodesSide: 'left' | 'right' | 'tie';
  readonly nodeReductionPct: number;
  readonly lowerCostSide: 'left' | 'right' | 'tie';
  readonly headline: string;
}

export function summarizeRace(left: SearchResult, right: SearchResult): RaceSummary {
  const leftName = ALGORITHM_META[left.algorithm].shortLabel;
  const rightName = ALGORITHM_META[right.algorithm].shortLabel;

  if (!left.found && !right.found) {
    return {
      bothFound: false,
      equalCost: true,
      fewerNodesSide:
        left.visitedCount === right.visitedCount
          ? 'tie'
          : left.visitedCount < right.visitedCount
            ? 'left'
            : 'right',
      nodeReductionPct: 0,
      lowerCostSide: 'tie',
      headline: `${leftName} 与 ${rightName} 均判定目标不可达（已安全终止）`,
    };
  }

  const maxVisited = Math.max(left.visitedCount, right.visitedCount);
  const diffVisited = Math.abs(left.visitedCount - right.visitedCount);
  const nodeReductionPct =
    maxVisited > 0 ? Math.round((diffVisited / maxVisited) * 1000) / 10 : 0;

  const fewerNodesSide: 'left' | 'right' | 'tie' =
    left.visitedCount === right.visitedCount
      ? 'tie'
      : left.visitedCount < right.visitedCount
        ? 'left'
        : 'right';

  const equalCost = Math.abs(left.totalCost - right.totalCost) < 1e-3;
  const lowerCostSide: 'left' | 'right' | 'tie' = equalCost
    ? 'tie'
    : left.totalCost < right.totalCost
      ? 'left'
      : 'right';

  const formatCost = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

  let headline: string;
  if (!equalCost && lowerCostSide !== 'tie') {
    const winner = lowerCostSide === 'left' ? leftName : rightName;
    const loser = lowerCostSide === 'left' ? rightName : leftName;
    const winCost = formatCost(lowerCostSide === 'left' ? left.totalCost : right.totalCost);
    const loseCost = formatCost(lowerCostSide === 'left' ? right.totalCost : left.totalCost);
    headline = `${winner} 找到更优路径（总代价 ${winCost} vs ${loser} 的 ${loseCost}）`;
  } else if (fewerNodesSide === 'tie') {
    headline = `${leftName} 与 ${rightName} 探索节点数相同（${left.visitedCount}），路径总代价一致（${formatCost(left.totalCost)}）`;
  } else {
    const faster = fewerNodesSide === 'left' ? leftName : rightName;
    const slower = fewerNodesSide === 'left' ? rightName : leftName;
    headline = `${faster} 相比 ${slower} 少探索 ${nodeReductionPct}% 节点，且路径总代价完全一致（${formatCost(left.totalCost)}）`;
  }

  return {
    bothFound: left.found && right.found,
    equalCost,
    fewerNodesSide,
    nodeReductionPct,
    lowerCostSide,
    headline,
  };
}
