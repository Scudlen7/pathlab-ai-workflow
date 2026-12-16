export interface Coord {
  readonly row: number;
  readonly col: number;
}

export type CellType = 'empty' | 'wall' | 'weight';
export type AlgorithmId = 'bfs' | 'dijkstra' | 'astar';
export type HeuristicId = 'manhattan' | 'euclidean' | 'octile';
export type MovementMode = '4-dir' | '8-dir';

export const WEIGHT_TERRAIN_COST = 5;
export const DIAGONAL_STEP_FACTOR = Math.SQRT2;

export const DEFAULT_ROWS = 16;
export const DEFAULT_COLS = 28;
export const MIN_ROWS = 5;
export const MAX_ROWS = 40;
export const MIN_COLS = 5;
export const MAX_COLS = 60;

export interface GridState {
  readonly rows: number;
  readonly cols: number;
  readonly cells: readonly CellType[];
  readonly start: Coord;
  readonly end: Coord;
}

export interface SearchOptions {
  readonly algorithm: AlgorithmId;
  readonly heuristic?: HeuristicId;
  readonly movement: MovementMode;
}

export interface SearchResult {
  readonly algorithm: AlgorithmId;
  readonly heuristic: HeuristicId | null;
  readonly movement: MovementMode;
  readonly found: boolean;
  readonly visitedOrder: readonly Coord[];
  readonly path: readonly Coord[];
  readonly totalCost: number;
  readonly visitedCount: number;
  readonly pathLength: number;
  readonly isOptimalGuaranteed: boolean;
  readonly computeMs: number;
}

export interface MetricsEntry {
  readonly id: string;
  readonly timestamp: string;
  readonly algorithm: AlgorithmId;
  readonly heuristic: HeuristicId | null;
  readonly movement: MovementMode;
  readonly found: boolean;
  readonly visitedCount: number;
  readonly pathLength: number;
  readonly totalCost: number;
  readonly isOptimalGuaranteed: boolean;
  readonly computeMs: number;
}
