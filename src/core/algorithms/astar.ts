import { fromIndex, getNeighbors, toIndex } from '../grid';
import type { Coord, GridState, HeuristicId, MovementMode, SearchResult } from '../types';
import { MinHeap } from './heap';
import { reconstructPath } from './path';

interface AStarNode {
  readonly index: number;
  readonly g: number;
  readonly f: number;
}

export function computeHeuristic(a: Coord, b: Coord, heuristic: HeuristicId): number {
  const dr = Math.abs(a.row - b.row);
  const dc = Math.abs(a.col - b.col);
  switch (heuristic) {
    case 'manhattan':
      return dr + dc;
    case 'euclidean':
      return Math.hypot(dr, dc);
    case 'octile': {
      const min = Math.min(dr, dc);
      const max = Math.max(dr, dc);
      return (max - min) + Math.SQRT2 * min;
    }
  }
}

export function isHeuristicAdmissible(heuristic: HeuristicId, movement: MovementMode): boolean {
  return !(movement === '8-dir' && heuristic === 'manhattan');
}

export function runAStar(
  grid: GridState,
  movement: MovementMode,
  heuristic: HeuristicId = movement === '8-dir' ? 'octile' : 'manhattan',
): SearchResult {
  const t0 = performance.now();
  const total = grid.rows * grid.cols;
  const startIdx = toIndex(grid.start, grid.cols);
  const endIdx = toIndex(grid.end, grid.cols);

  const gScore = new Float64Array(total).fill(Infinity);
  const closed = new Uint8Array(total);
  const prev = new Int32Array(total).fill(-1);

  // Break f-score ties toward lower h (higher g) so exploration focuses toward the goal.
  const heap = new MinHeap<AStarNode>((a, b) => {
    const diff = a.f - b.f;
    if (Math.abs(diff) > 1e-9) return diff;
    return b.g - a.g;
  });

  const h0 = computeHeuristic(grid.start, grid.end, heuristic);
  gScore[startIdx] = 0;
  heap.push({ index: startIdx, g: 0, f: h0 });

  const visitedOrder: Coord[] = [];
  let found = false;

  while (heap.size > 0) {
    const node = heap.pop()!;
    if (closed[node.index]) continue;
    closed[node.index] = 1;

    const current = fromIndex(node.index, grid.cols);
    visitedOrder.push(current);

    if (node.index === endIdx) {
      found = true;
      break;
    }

    for (const edge of getNeighbors(grid, current, movement)) {
      if (closed[edge.index]) continue;
      const tentativeG = node.g + edge.stepCost;
      if (tentativeG + 1e-12 < gScore[edge.index]!) {
        gScore[edge.index] = tentativeG;
        prev[edge.index] = node.index;
        const h = computeHeuristic(edge.coord, grid.end, heuristic);
        heap.push({ index: edge.index, g: tentativeG, f: tentativeG + h });
      }
    }
  }

  const reconstructed = found
    ? reconstructPath(grid, prev, startIdx, endIdx)
    : { path: [] as Coord[], totalCost: Infinity };

  return {
    algorithm: 'astar',
    heuristic,
    movement,
    found,
    visitedOrder,
    path: reconstructed.path,
    totalCost: reconstructed.totalCost,
    visitedCount: visitedOrder.length,
    pathLength: found ? reconstructed.path.length - 1 : 0,
    isOptimalGuaranteed: isHeuristicAdmissible(heuristic, movement),
    computeMs: Math.round((performance.now() - t0) * 1000) / 1000,
  };
}
