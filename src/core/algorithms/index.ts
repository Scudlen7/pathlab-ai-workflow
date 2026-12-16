import { coordsEqual } from '../grid';
import type {
  AlgorithmId,
  GridState,
  HeuristicId,
  SearchOptions,
  SearchResult,
} from '../types';
import { runAStar } from './astar';
import { runBfs } from './bfs';
import { runDijkstra } from './dijkstra';

export interface AlgorithmMeta {
  readonly id: AlgorithmId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly supportsWeights: boolean;
  readonly usesHeuristic: boolean;
}

export const ALGORITHM_META: Record<AlgorithmId, AlgorithmMeta> = {
  bfs: {
    id: 'bfs',
    label: 'Breadth-First Search',
    shortLabel: 'BFS',
    description: '逐层等权扩散，无权 4 方向最短路，忽略泥地权重',
    supportsWeights: false,
    usesHeuristic: false,
  },
  dijkstra: {
    id: 'dijkstra',
    label: 'Dijkstra',
    shortLabel: 'Dijkstra',
    description: '按累计代价展开波前，严格保证加权图全局最优',
    supportsWeights: true,
    usesHeuristic: false,
  },
  astar: {
    id: 'astar',
    label: 'A* Search',
    shortLabel: 'A*',
    description: '结合启发函数定向剪枝，可采纳启发式下兼顾最优与高效',
    supportsWeights: true,
    usesHeuristic: true,
  },
};

export const HEURISTIC_LABELS: Record<HeuristicId, string> = {
  octile: 'Octile（8向最优）',
  manhattan: 'Manhattan（4向最优）',
  euclidean: 'Euclidean（直线距离）',
};

export function runPathfinding(grid: GridState, options: SearchOptions): SearchResult {
  if (coordsEqual(grid.start, grid.end)) {
    return {
      algorithm: options.algorithm,
      heuristic: options.algorithm === 'astar' ? (options.heuristic ?? 'manhattan') : null,
      movement: options.movement,
      found: true,
      visitedOrder: [grid.start],
      path: [grid.start],
      totalCost: 0,
      visitedCount: 1,
      pathLength: 0,
      isOptimalGuaranteed: true,
      computeMs: 0,
    };
  }

  switch (options.algorithm) {
    case 'bfs':
      return runBfs(grid, options.movement);
    case 'dijkstra':
      return runDijkstra(grid, options.movement);
    case 'astar':
      return runAStar(grid, options.movement, options.heuristic);
  }
}

export { computeHeuristic, isHeuristicAdmissible } from './astar';
