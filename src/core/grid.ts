import {
  type CellType,
  type Coord,
  type GridState,
  type MovementMode,
  DEFAULT_COLS,
  DEFAULT_ROWS,
  DIAGONAL_STEP_FACTOR,
  MAX_COLS,
  MAX_ROWS,
  MIN_COLS,
  MIN_ROWS,
  WEIGHT_TERRAIN_COST,
} from './types';

export interface NeighborEdge {
  readonly coord: Coord;
  readonly index: number;
  readonly stepCost: number;
  readonly isDiagonal: boolean;
}

const ORTHOGONAL_DIRS: readonly [number, number][] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

const DIAGONAL_DIRS: readonly [number, number][] = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [1, -1],
];

export function toIndex(coord: Coord, cols: number): number {
  return coord.row * cols + coord.col;
}

export function fromIndex(index: number, cols: number): Coord {
  return { row: Math.floor(index / cols), col: index % cols };
}

export function coordsEqual(a: Coord, b: Coord): boolean {
  return a.row === b.row && a.col === b.col;
}

export function isInBounds(coord: Coord, rows: number, cols: number): boolean {
  return (
    Number.isInteger(coord.row) &&
    Number.isInteger(coord.col) &&
    coord.row >= 0 &&
    coord.row < rows &&
    coord.col >= 0 &&
    coord.col < cols
  );
}

export function createGrid(
  rows = DEFAULT_ROWS,
  cols = DEFAULT_COLS,
  start?: Coord,
  end?: Coord,
): GridState {
  if (rows < MIN_ROWS || rows > MAX_ROWS || cols < MIN_COLS || cols > MAX_COLS) {
    throw new RangeError(`Grid dimensions out of bounds: ${rows}x${cols}`);
  }
  const resolvedStart: Coord = start ?? { row: Math.floor(rows / 2), col: Math.min(3, cols - 2) };
  const resolvedEnd: Coord = end ?? { row: Math.floor(rows / 2), col: Math.max(cols - 4, 1) };
  if (!isInBounds(resolvedStart, rows, cols) || !isInBounds(resolvedEnd, rows, cols)) {
    throw new RangeError('Start or end coordinate is out of grid bounds');
  }
  return {
    rows,
    cols,
    cells: new Array<CellType>(rows * cols).fill('empty'),
    start: resolvedStart,
    end: resolvedEnd,
  };
}

export function setCell(grid: GridState, coord: Coord, type: CellType): GridState {
  if (!isInBounds(coord, grid.rows, grid.cols)) return grid;
  // Never turn the start or end pin into an impassable wall.
  if (type === 'wall' && (coordsEqual(coord, grid.start) || coordsEqual(coord, grid.end))) {
    return grid;
  }
  const idx = toIndex(coord, grid.cols);
  if (grid.cells[idx] === type) return grid;
  const nextCells = grid.cells.slice();
  nextCells[idx] = type;
  return { ...grid, cells: nextCells };
}

export function movePin(grid: GridState, pin: 'start' | 'end', target: Coord): GridState {
  if (!isInBounds(target, grid.rows, grid.cols)) return grid;
  const other = pin === 'start' ? grid.end : grid.start;
  if (coordsEqual(target, other)) return grid;
  const idx = toIndex(target, grid.cols);
  let nextCells = grid.cells;
  if (grid.cells[idx] === 'wall') {
    const copy = grid.cells.slice();
    copy[idx] = 'empty';
    nextCells = copy;
  }
  return pin === 'start'
    ? { ...grid, cells: nextCells, start: target }
    : { ...grid, cells: nextCells, end: target };
}

export function clearGridTerrain(grid: GridState): GridState {
  return {
    ...grid,
    cells: new Array<CellType>(grid.rows * grid.cols).fill('empty'),
  };
}

export function hasWeightedCells(grid: GridState): boolean {
  return grid.cells.includes('weight');
}

export function getStepCost(cellType: CellType, isDiagonal: boolean): number {
  const base = cellType === 'weight' ? WEIGHT_TERRAIN_COST : 1;
  return isDiagonal ? base * DIAGONAL_STEP_FACTOR : base;
}

export function getNeighbors(
  grid: GridState,
  coord: Coord,
  movement: MovementMode,
): NeighborEdge[] {
  const neighbors: NeighborEdge[] = [];

  for (const [dr, dc] of ORTHOGONAL_DIRS) {
    const nr = coord.row + dr;
    const nc = coord.col + dc;
    if (nr < 0 || nr >= grid.rows || nc < 0 || nc >= grid.cols) continue;
    const idx = nr * grid.cols + nc;
    const cell = grid.cells[idx];
    if (!cell || cell === 'wall') continue;
    neighbors.push({
      coord: { row: nr, col: nc },
      index: idx,
      stepCost: getStepCost(cell, false),
      isDiagonal: false,
    });
  }

  if (movement === '8-dir') {
    for (const [dr, dc] of DIAGONAL_DIRS) {
      const nr = coord.row + dr;
      const nc = coord.col + dc;
      if (nr < 0 || nr >= grid.rows || nc < 0 || nc >= grid.cols) continue;
      const idx = nr * grid.cols + nc;
      const cell = grid.cells[idx];
      if (!cell || cell === 'wall') continue;
      // No-Corner-Cutting invariant: block diagonal steps squeezed past any orthogonal wall.
      const adjRowWall = grid.cells[(coord.row + dr) * grid.cols + coord.col] === 'wall';
      const adjColWall = grid.cells[coord.row * grid.cols + (coord.col + dc)] === 'wall';
      if (adjRowWall || adjColWall) continue;
      neighbors.push({
        coord: { row: nr, col: nc },
        index: idx,
        stepCost: getStepCost(cell, true),
        isDiagonal: true,
      });
    }
  }

  return neighbors;
}

const CELL_TO_TOKEN: Record<CellType, string> = {
  empty: 'e',
  wall: 'w',
  weight: 'm',
};

const TOKEN_TO_CELL: Record<string, CellType> = {
  e: 'empty',
  w: 'wall',
  m: 'weight',
};

export function encodeGridState(grid: GridState): string {
  let rle = '';
  let i = 0;
  while (i < grid.cells.length) {
    const cell = grid.cells[i]!;
    const token = CELL_TO_TOKEN[cell];
    let run = 1;
    while (i + run < grid.cells.length && grid.cells[i + run] === cell) {
      run++;
    }
    rle += run > 1 ? `${token}${run}` : token;
    i += run;
  }
  return `v1.${grid.rows}x${grid.cols}.${grid.start.row},${grid.start.col}.${grid.end.row},${grid.end.col}.${rle}`;
}

export function decodeGridState(encoded: string): GridState | null {
  if (typeof encoded !== 'string' || encoded.length === 0 || encoded.length > 4096) {
    return null;
  }
  const parts = encoded.trim().split('.');
  if (parts.length !== 5 || parts[0] !== 'v1') return null;

  const dimMatch = /^(\d+)x(\d+)$/.exec(parts[1] ?? '');
  const startMatch = /^(\d+),(\d+)$/.exec(parts[2] ?? '');
  const endMatch = /^(\d+),(\d+)$/.exec(parts[3] ?? '');
  const rle = parts[4] ?? '';
  if (!dimMatch || !startMatch || !endMatch || !rle) return null;

  const rows = Number(dimMatch[1]);
  const cols = Number(dimMatch[2]);
  if (rows < MIN_ROWS || rows > MAX_ROWS || cols < MIN_COLS || cols > MAX_COLS) return null;

  const start: Coord = { row: Number(startMatch[1]), col: Number(startMatch[2]) };
  const end: Coord = { row: Number(endMatch[1]), col: Number(endMatch[2]) };
  if (!isInBounds(start, rows, cols) || !isInBounds(end, rows, cols)) return null;

  const expectedLen = rows * cols;
  const cells: CellType[] = [];
  const tokenRe = /([ewm])(\d*)/g;
  let consumed = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(rle)) !== null) {
    if (match.index !== consumed) return null;
    consumed += match[0].length;
    const cellType = TOKEN_TO_CELL[match[1]!];
    if (!cellType) return null;
    const count = match[2] ? Number(match[2]) : 1;
    if (!Number.isInteger(count) || count <= 0 || cells.length + count > expectedLen) {
      return null;
    }
    for (let k = 0; k < count; k++) {
      cells.push(cellType);
    }
  }
  if (consumed !== rle.length || cells.length !== expectedLen) return null;
  if (cells[toIndex(start, cols)] === 'wall' || cells[toIndex(end, cols)] === 'wall') {
    return null;
  }

  return { rows, cols, cells, start, end };
}
