import { describe, expect, it } from 'vitest';
import { runPathfinding } from '../src/core/algorithms';
import { createGrid, setCell } from '../src/core/grid';
import { generateWeightedCanyon } from '../src/core/maze';

describe('Pathfinding algorithm contracts (BFS, Dijkstra, A*)', () => {
  it('matches identical shortest path cost across BFS, Dijkstra, and A* on unweighted 4-dir grids', () => {
    let grid = createGrid(10, 12, { row: 5, col: 1 }, { row: 5, col: 10 });
    for (let r = 2; r <= 8; r++) {
      grid = setCell(grid, { row: r, col: 5 }, 'wall');
    }

    const bfs = runPathfinding(grid, { algorithm: 'bfs', movement: '4-dir' });
    const dijkstra = runPathfinding(grid, { algorithm: 'dijkstra', movement: '4-dir' });
    const astar = runPathfinding(grid, {
      algorithm: 'astar',
      heuristic: 'manhattan',
      movement: '4-dir',
    });

    expect(bfs.found).toBe(true);
    expect(bfs.isOptimalGuaranteed).toBe(true);
    expect(dijkstra.totalCost).toBe(bfs.totalCost);
    expect(astar.totalCost).toBe(dijkstra.totalCost);
    expect(astar.visitedCount).toBeLessThanOrEqual(dijkstra.visitedCount);
  });

  it('guarantees strict minimum cost for Dijkstra and A* on weighted mud canyon while flagging BFS non-optimal', () => {
    const canyon = generateWeightedCanyon(createGrid(14, 24));

    const bfs = runPathfinding(canyon, { algorithm: 'bfs', movement: '4-dir' });
    const dijkstra = runPathfinding(canyon, { algorithm: 'dijkstra', movement: '4-dir' });
    const astarOctile = runPathfinding(canyon, {
      algorithm: 'astar',
      heuristic: 'octile',
      movement: '4-dir',
    });
    const astarManhattan = runPathfinding(canyon, {
      algorithm: 'astar',
      heuristic: 'manhattan',
      movement: '4-dir',
    });

    expect(bfs.found).toBe(true);
    expect(bfs.isOptimalGuaranteed).toBe(false);
    expect(dijkstra.isOptimalGuaranteed).toBe(true);
    expect(astarOctile.isOptimalGuaranteed).toBe(true);

    // Dijkstra and admissible A* detour around mud for strictly lower total cost than BFS.
    expect(dijkstra.totalCost).toBeLessThan(bfs.totalCost);
    expect(astarOctile.totalCost).toBe(dijkstra.totalCost);
    expect(astarManhattan.totalCost).toBe(dijkstra.totalCost);
  });

  it('prunes strictly fewer nodes with A* than Dijkstra on open grids while preserving exact cost', () => {
    const grid = createGrid(16, 28, { row: 8, col: 3 }, { row: 8, col: 24 });

    const dijkstra = runPathfinding(grid, { algorithm: 'dijkstra', movement: '8-dir' });
    const astar = runPathfinding(grid, {
      algorithm: 'astar',
      heuristic: 'octile',
      movement: '8-dir',
    });

    expect(astar.found).toBe(true);
    expect(astar.totalCost).toBeCloseTo(dijkstra.totalCost, 3);
    expect(astar.visitedCount).toBeLessThan(dijkstra.visitedCount);
  });

  it('flags 8-dir A* with Manhattan heuristic as non-guaranteed optimal due to inadmissibility', () => {
    const grid = createGrid(10, 10, { row: 1, col: 1 }, { row: 8, col: 8 });
    const astarManhattan = runPathfinding(grid, {
      algorithm: 'astar',
      heuristic: 'manhattan',
      movement: '8-dir',
    });
    const astarOctile = runPathfinding(grid, {
      algorithm: 'astar',
      heuristic: 'octile',
      movement: '8-dir',
    });

    expect(astarManhattan.isOptimalGuaranteed).toBe(false);
    expect(astarOctile.isOptimalGuaranteed).toBe(true);
  });

  it('terminates gracefully when the target is completely enclosed by walls', () => {
    let grid = createGrid(8, 8, { row: 1, col: 1 }, { row: 5, col: 5 });
    for (let r = 4; r <= 6; r++) {
      for (let c = 4; c <= 6; c++) {
        if (r === 5 && c === 5) continue;
        grid = setCell(grid, { row: r, col: c }, 'wall');
      }
    }

    for (const algorithm of ['bfs', 'dijkstra', 'astar'] as const) {
      const result = runPathfinding(grid, { algorithm, movement: '8-dir' });
      expect(result.found).toBe(false);
      expect(result.path).toEqual([]);
      expect(result.totalCost).toBe(Infinity);
      expect(result.pathLength).toBe(0);
    }
  });

  it('prevents diagonal squeeze through an anti-diagonal wall barrier in 8-dir search', () => {
    // Wall barrier from (0,2) to (2,0) forms an airtight diagonal wall when corner-cutting is forbidden.
    let grid = createGrid(6, 6, { row: 0, col: 0 }, { row: 5, col: 5 });
    grid = setCell(grid, { row: 0, col: 2 }, 'wall');
    grid = setCell(grid, { row: 1, col: 1 }, 'wall');
    grid = setCell(grid, { row: 2, col: 0 }, 'wall');

    const result = runPathfinding(grid, {
      algorithm: 'dijkstra',
      movement: '8-dir',
    });
    expect(result.found).toBe(false);
  });

  it('handles degenerate start === end grids with zero cost', () => {
    const grid = createGrid(6, 6, { row: 2, col: 2 }, { row: 2, col: 2 });
    const result = runPathfinding(grid, { algorithm: 'astar', movement: '4-dir' });

    expect(result.found).toBe(true);
    expect(result.path).toEqual([{ row: 2, col: 2 }]);
    expect(result.totalCost).toBe(0);
    expect(result.pathLength).toBe(0);
  });
});
