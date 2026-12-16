import { fromIndex, getNeighbors, hasWeightedCells, toIndex } from '../grid';
import type { Coord, GridState, MovementMode, SearchResult } from '../types';
import { reconstructPath } from './path';

export function runBfs(grid: GridState, movement: MovementMode): SearchResult {
  const t0 = performance.now();
  const total = grid.rows * grid.cols;
  const startIdx = toIndex(grid.start, grid.cols);
  const endIdx = toIndex(grid.end, grid.cols);

  const visited = new Uint8Array(total);
  const prev = new Int32Array(total).fill(-1);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  visited[startIdx] = 1;
  queue[tail++] = startIdx;

  const visitedOrder: Coord[] = [];
  let found = false;

  while (head < tail) {
    const currentIdx = queue[head++]!;
    const current = fromIndex(currentIdx, grid.cols);
    visitedOrder.push(current);

    if (currentIdx === endIdx) {
      found = true;
      break;
    }

    for (const edge of getNeighbors(grid, current, movement)) {
      if (visited[edge.index]) continue;
      visited[edge.index] = 1;
      prev[edge.index] = currentIdx;
      queue[tail++] = edge.index;
    }
  }

  const reconstructed = found
    ? reconstructPath(grid, prev, startIdx, endIdx)
    : { path: [] as Coord[], totalCost: Infinity };

  return {
    algorithm: 'bfs',
    heuristic: null,
    movement,
    found,
    visitedOrder,
    path: reconstructed.path,
    totalCost: reconstructed.totalCost,
    visitedCount: visitedOrder.length,
    pathLength: found ? reconstructed.path.length - 1 : 0,
    // BFS guarantees shortest hop count only on unweighted 4-dir grids.
    isOptimalGuaranteed: movement === '4-dir' && !hasWeightedCells(grid),
    computeMs: Math.round((performance.now() - t0) * 1000) / 1000,
  };
}
