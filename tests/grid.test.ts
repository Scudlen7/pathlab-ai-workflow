import { describe, expect, it } from 'vitest';
import {
  createGrid,
  decodeGridState,
  encodeGridState,
  getNeighbors,
  movePin,
  setCell,
} from '../src/core/grid';
import { DIAGONAL_STEP_FACTOR, WEIGHT_TERRAIN_COST } from '../src/core/types';

describe('Grid schema, No-Corner-Cutting, and URL codec', () => {
  it('protects start and end pins from being overwritten by walls', () => {
    const grid = createGrid(8, 8, { row: 1, col: 1 }, { row: 6, col: 6 });
    const afterStartWall = setCell(grid, grid.start, 'wall');
    const afterEndWall = setCell(afterStartWall, grid.end, 'wall');

    expect(afterEndWall.cells[1 * 8 + 1]).toBe('empty');
    expect(afterEndWall.cells[6 * 8 + 6]).toBe('empty');
  });

  it('clears wall terrain when moving a pin onto it and prevents pin overlap', () => {
    let grid = createGrid(8, 8, { row: 1, col: 1 }, { row: 6, col: 6 });
    grid = setCell(grid, { row: 2, col: 2 }, 'wall');
    grid = movePin(grid, 'start', { row: 2, col: 2 });

    expect(grid.start).toEqual({ row: 2, col: 2 });
    expect(grid.cells[2 * 8 + 2]).toBe('empty');

    const overlapped = movePin(grid, 'start', grid.end);
    expect(overlapped.start).toEqual({ row: 2, col: 2 });
  });

  it('blocks diagonal corner-cutting when an orthogonal adjacent cell is a wall', () => {
    let grid = createGrid(6, 6, { row: 0, col: 0 }, { row: 5, col: 5 });
    // Place an orthogonal wall at (1, 2): moving from (1, 1) diagonally to (2, 2) must be blocked.
    grid = setCell(grid, { row: 1, col: 2 }, 'wall');

    const neighbors = getNeighbors(grid, { row: 1, col: 1 }, '8-dir');
    const coords = neighbors.map((n) => `${n.coord.row},${n.coord.col}`);

    expect(coords).not.toContain('2,2');
    expect(coords).not.toContain('0,2');
    expect(coords).toContain('2,0');
  });

  it('applies weighted terrain cost and diagonal factor accurately', () => {
    let grid = createGrid(6, 6, { row: 0, col: 0 }, { row: 5, col: 5 });
    grid = setCell(grid, { row: 2, col: 2 }, 'weight');

    const neighbors = getNeighbors(grid, { row: 1, col: 1 }, '8-dir');
    const diagMud = neighbors.find((n) => n.coord.row === 2 && n.coord.col === 2);

    expect(diagMud).toBeDefined();
    expect(diagMud!.stepCost).toBeCloseTo(WEIGHT_TERRAIN_COST * DIAGONAL_STEP_FACTOR, 6);
  });

  it('roundtrips valid GridState through encodeGridState and decodeGridState', () => {
    let grid = createGrid(10, 12, { row: 1, col: 2 }, { row: 8, col: 10 });
    grid = setCell(grid, { row: 3, col: 4 }, 'wall');
    grid = setCell(grid, { row: 3, col: 5 }, 'wall');
    grid = setCell(grid, { row: 5, col: 6 }, 'weight');

    const encoded = encodeGridState(grid);
    const decoded = decodeGridState(encoded);

    expect(decoded).toEqual(grid);
  });

  it('rejects malformed, out-of-bounds, or tampered map encodings safely', () => {
    expect(decodeGridState('')).toBeNull();
    expect(decodeGridState('v2.10x10.0,0.9,9.e100')).toBeNull();
    expect(decodeGridState('v1.99x99.0,0.1,1.e9801')).toBeNull();
    expect(decodeGridState('v1.6x6.0,0.5,5.e35')).toBeNull();
    expect(decodeGridState('v1.6x6.0,0.5,5.e30z6')).toBeNull();
    // Start cell encoded as wall must be rejected.
    expect(decodeGridState('v1.5x5.0,0.4,4.we24')).toBeNull();
  });
});
