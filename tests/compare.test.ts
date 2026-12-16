import { describe, expect, it } from 'vitest';
import { runPathfinding } from '../src/core/algorithms';
import { summarizeRace } from '../src/core/compare';
import { createGrid, setCell } from '../src/core/grid';
import { generateWeightedCanyon } from '../src/core/maze';
import { buildShareHash, parseShareHash } from '../src/core/share';

describe('Dual-algorithm race summary and URL share hash codec', () => {
  it('quantifies A* node reduction percentage against Dijkstra at identical optimal cost', () => {
    const grid = createGrid(16, 28, { row: 8, col: 3 }, { row: 8, col: 24 });
    const dijkstra = runPathfinding(grid, { algorithm: 'dijkstra', movement: '8-dir' });
    const astar = runPathfinding(grid, {
      algorithm: 'astar',
      heuristic: 'octile',
      movement: '8-dir',
    });

    const summary = summarizeRace(dijkstra, astar);
    expect(summary.bothFound).toBe(true);
    expect(summary.equalCost).toBe(true);
    expect(summary.fewerNodesSide).toBe('right');
    expect(summary.nodeReductionPct).toBeGreaterThan(50);
    expect(summary.headline).toContain('A*');
  });

  it('highlights cost optimality advantage of Dijkstra over BFS on weighted mud canyon', () => {
    const canyon = generateWeightedCanyon(createGrid(16, 28));
    const bfs = runPathfinding(canyon, { algorithm: 'bfs', movement: '4-dir' });
    const dijkstra = runPathfinding(canyon, { algorithm: 'dijkstra', movement: '4-dir' });

    const summary = summarizeRace(bfs, dijkstra);
    expect(summary.bothFound).toBe(true);
    expect(summary.equalCost).toBe(false);
    expect(summary.lowerCostSide).toBe('right');
    expect(summary.headline).toContain('Dijkstra');
  });

  it('handles unreachable targets gracefully in race comparison', () => {
    let grid = createGrid(8, 8, { row: 1, col: 1 }, { row: 6, col: 6 });
    for (let r = 5; r <= 7; r++) {
      for (let c = 5; c <= 7; c++) {
        if (r === 6 && c === 6) continue;
        grid = setCell(grid, { row: r, col: c }, 'wall');
      }
    }
    const left = runPathfinding(grid, { algorithm: 'dijkstra', movement: '4-dir' });
    const right = runPathfinding(grid, { algorithm: 'astar', movement: '4-dir' });

    const summary = summarizeRace(left, right);
    expect(summary.bothFound).toBe(false);
    expect(summary.headline).toContain('不可达');
  });

  it('roundtrips GridState via URL hash and rejects corrupted map hashes safely', () => {
    let grid = createGrid(12, 16, { row: 2, col: 2 }, { row: 9, col: 13 });
    grid = setCell(grid, { row: 4, col: 6 }, 'wall');
    grid = setCell(grid, { row: 5, col: 6 }, 'weight');

    const hash = buildShareHash(grid);
    expect(hash.startsWith('#map=v1.')).toBe(true);

    const parsed = parseShareHash(hash);
    expect(parsed.hadMapParam).toBe(true);
    expect(parsed.grid).toEqual(grid);

    expect(parseShareHash('')).toEqual({ hadMapParam: false, grid: null });
    expect(parseShareHash('#map=corrupted-payload')).toEqual({
      hadMapParam: true,
      grid: null,
    });
  });
});
