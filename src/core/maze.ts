import { coordsEqual, toIndex } from './grid';
import type { CellType, Coord, GridState } from './types';

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function clearPinNeighborhood(cells: CellType[], grid: GridState, pin: Coord): void {
  cells[toIndex(pin, grid.cols)] = 'empty';
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const;
  for (const [dr, dc] of dirs) {
    const r = pin.row + dr;
    const c = pin.col + dc;
    if (r >= 0 && r < grid.rows && c >= 0 && c < grid.cols) {
      if (cells[r * grid.cols + c] === 'empty') return;
    }
  }
  for (const [dr, dc] of dirs) {
    const r = pin.row + dr;
    const c = pin.col + dc;
    if (r >= 0 && r < grid.rows && c >= 0 && c < grid.cols) {
      cells[r * grid.cols + c] = 'empty';
      return;
    }
  }
}

export function generateRecursiveMaze(grid: GridState, seed = 42): GridState {
  const rand = mulberry32(seed);
  const cells = new Array<CellType>(grid.rows * grid.cols).fill('wall');

  const startR = grid.start.row % 2 === 0 ? grid.start.row : Math.max(0, grid.start.row - 1);
  const startC = grid.start.col % 2 === 0 ? grid.start.col : Math.max(0, grid.start.col - 1);

  const stack: Coord[] = [{ row: startR, col: startC }];
  cells[toIndex({ row: startR, col: startC }, grid.cols)] = 'empty';

  const steps: [number, number][] = [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ];

  while (stack.length > 0) {
    const curr = stack[stack.length - 1]!;
    const candidates: [number, number][] = [];
    for (const [dr, dc] of steps) {
      const nr = curr.row + dr;
      const nc = curr.col + dc;
      if (nr >= 0 && nr < grid.rows && nc >= 0 && nc < grid.cols) {
        if (cells[nr * grid.cols + nc] === 'wall') {
          candidates.push([dr, dc]);
        }
      }
    }

    if (candidates.length === 0) {
      stack.pop();
      continue;
    }

    const [dr, dc] = candidates[Math.floor(rand() * candidates.length)]!;
    const midR = curr.row + dr / 2;
    const midC = curr.col + dc / 2;
    const nextR = curr.row + dr;
    const nextC = curr.col + dc;
    cells[midR * grid.cols + midC] = 'empty';
    cells[nextR * grid.cols + nextC] = 'empty';
    stack.push({ row: nextR, col: nextC });
  }

  // Open ~8% extra braid passages so multiple route lengths exist for Dijkstra vs A* comparison.
  for (let r = 1; r < grid.rows - 1; r++) {
    for (let c = 1; c < grid.cols - 1; c++) {
      const idx = r * grid.cols + c;
      if (cells[idx] === 'wall' && rand() < 0.08) {
        cells[idx] = 'empty';
      }
    }
  }

  clearPinNeighborhood(cells, grid, grid.start);
  clearPinNeighborhood(cells, grid, grid.end);
  return { ...grid, cells };
}

export function generateWeightedCanyon(grid: GridState): GridState {
  const cells = new Array<CellType>(grid.rows * grid.cols).fill('empty');
  const midRow = Math.floor(grid.rows / 2);
  const startCol = Math.min(3, grid.cols - 2);
  const endCol = Math.max(grid.cols - 4, 1);

  const wallCol1 = Math.floor(grid.cols * 0.36);
  const wallCol2 = Math.floor(grid.cols * 0.64);

  // Two partial slate barriers with a mud-filled shortcut through the middle and clear bypass above/below.
  for (let r = 2; r < grid.rows - 2; r++) {
    if (Math.abs(r - midRow) <= 1) continue;
    cells[r * grid.cols + wallCol1] = 'wall';
    cells[r * grid.cols + wallCol2] = 'wall';
  }

  for (let r = Math.max(1, midRow - 2); r <= Math.min(grid.rows - 2, midRow + 2); r++) {
    for (let c = wallCol1; c <= wallCol2; c++) {
      const idx = r * grid.cols + c;
      if (cells[idx] === 'empty') {
        cells[idx] = 'weight';
      }
    }
  }

  const start: Coord = { row: midRow, col: startCol };
  const end: Coord = { row: midRow, col: endCol };
  cells[toIndex(start, grid.cols)] = 'empty';
  cells[toIndex(end, grid.cols)] = 'empty';
  return { ...grid, cells, start, end };
}

export function generateRandomTerrain(grid: GridState, seed = 2026): GridState {
  const rand = mulberry32(seed);
  const cells = new Array<CellType>(grid.rows * grid.cols).fill('empty');

  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      const coord = { row: r, col: c };
      if (coordsEqual(coord, grid.start) || coordsEqual(coord, grid.end)) continue;
      const roll = rand();
      if (roll < 0.24) {
        cells[r * grid.cols + c] = 'wall';
      } else if (roll < 0.42) {
        cells[r * grid.cols + c] = 'weight';
      }
    }
  }

  clearPinNeighborhood(cells, grid, grid.start);
  clearPinNeighborhood(cells, grid, grid.end);
  return { ...grid, cells };
}
