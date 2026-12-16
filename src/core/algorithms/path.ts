import { fromIndex, getStepCost } from '../grid';
import type { Coord, GridState } from '../types';

export function reconstructPath(
  grid: GridState,
  prev: Int32Array,
  startIdx: number,
  endIdx: number,
): { path: Coord[]; totalCost: number } {
  const path: Coord[] = [];
  let cursor = endIdx;
  while (cursor !== -1) {
    path.push(fromIndex(cursor, grid.cols));
    if (cursor === startIdx) break;
    cursor = prev[cursor] ?? -1;
  }
  path.reverse();

  let totalCost = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const isDiagonal = a.row !== b.row && a.col !== b.col;
    const cell = grid.cells[b.row * grid.cols + b.col] ?? 'empty';
    totalCost += getStepCost(cell, isDiagonal);
  }

  return { path, totalCost: Math.round(totalCost * 1000) / 1000 };
}
