import { fromIndex, getNeighbors, toIndex } from '../grid';
import type { Coord, GridState, MovementMode, SearchResult } from '../types';
import { MinHeap } from './heap';
import { reconstructPath } from './path';

interface QueueNode {
  readonly index: number;
  readonly dist: number;
}

export function runDijkstra(grid: GridState, movement: MovementMode): SearchResult {
  const t0 = performance.now();
  const total = grid.rows * grid.cols;
  const startIdx = toIndex(grid.start, grid.cols);
  const endIdx = toIndex(grid.end, grid.cols);

  const dist = new Float64Array(total).fill(Infinity);
  const settled = new Uint8Array(total);
  const prev = new Int32Array(total).fill(-1);
  const heap = new MinHeap<QueueNode>((a, b) => a.dist - b.dist);

  dist[startIdx] = 0;
  heap.push({ index: startIdx, dist: 0 });

  const visitedOrder: Coord[] = [];
  let found = false;

  while (heap.size > 0) {
    const node = heap.pop()!;
    if (settled[node.index]) continue;
    settled[node.index] = 1;

    const current = fromIndex(node.index, grid.cols);
    visitedOrder.push(current);

    if (node.index === endIdx) {
      found = true;
      break;
    }

    for (const edge of getNeighbors(grid, current, movement)) {
      if (settled[edge.index]) continue;
      const nextDist = node.dist + edge.stepCost;
      if (nextDist + 1e-12 < dist[edge.index]!) {
        dist[edge.index] = nextDist;
        prev[edge.index] = node.index;
        heap.push({ index: edge.index, dist: nextDist });
      }
    }
  }

  const reconstructed = found
    ? reconstructPath(grid, prev, startIdx, endIdx)
    : { path: [] as Coord[], totalCost: Infinity };

  return {
    algorithm: 'dijkstra',
    heuristic: null,
    movement,
    found,
    visitedOrder,
    path: reconstructed.path,
    totalCost: reconstructed.totalCost,
    visitedCount: visitedOrder.length,
    pathLength: found ? reconstructed.path.length - 1 : 0,
    isOptimalGuaranteed: true,
    computeMs: Math.round((performance.now() - t0) * 1000) / 1000,
  };
}
