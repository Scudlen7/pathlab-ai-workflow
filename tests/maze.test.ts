import { describe, expect, it } from 'vitest';
import { runPathfinding } from '../src/core/algorithms';
import { createGrid, toIndex } from '../src/core/grid';
import {
  generateRandomTerrain,
  generateRecursiveMaze,
  generateWeightedCanyon,
} from '../src/core/maze';

describe('Seeded maze and preset terrain generators', () => {
  it('generates deterministic recursive mazes for identical seeds', () => {
    const base = createGrid(16, 28);
    const first = generateRecursiveMaze(base, 2026);
    const second = generateRecursiveMaze(base, 2026);
    const different = generateRecursiveMaze(base, 9999);

    expect(first.cells).toEqual(second.cells);
    expect(first.cells).not.toEqual(different.cells);
  });

  it('keeps start and end passable and generates a solvable maze even on odd-odd corner pins', () => {
    const defaultMaze = generateRecursiveMaze(createGrid(16, 28), 42);
    expect(defaultMaze.cells[toIndex(defaultMaze.start, defaultMaze.cols)]).toBe('empty');
    expect(defaultMaze.cells[toIndex(defaultMaze.end, defaultMaze.cols)]).toBe('empty');
    expect(
      runPathfinding(defaultMaze, {
        algorithm: 'astar',
        heuristic: 'manhattan',
        movement: '4-dir',
      }).found,
    ).toBe(true);

    // Even-odd / odd-odd edge corner pins on even-dimension 16x28 grid must stay connected to the carved lattice.
    const edgeCorners = [
      createGrid(16, 28, { row: 1, col: 1 }, { row: 15, col: 27 }),
      createGrid(16, 28, { row: 0, col: 27 }, { row: 15, col: 0 }),
    ];
    for (const cornerGrid of edgeCorners) {
      for (let seed = 1; seed <= 20; seed++) {
        const cornerMaze = generateRecursiveMaze(cornerGrid, seed);
        const solvedCorner = runPathfinding(cornerMaze, {
          algorithm: 'astar',
          heuristic: 'manhattan',
          movement: '4-dir',
        });
        expect(solvedCorner.found).toBe(true);
      }
    }
  });

  it('creates weighted cells in both canyon and random terrain presets', () => {
    const canyon = generateWeightedCanyon(createGrid(16, 28));
    const random = generateRandomTerrain(createGrid(16, 28), 7);

    expect(canyon.cells.includes('weight')).toBe(true);
    expect(random.cells.includes('weight')).toBe(true);
    expect(random.cells[toIndex(random.start, random.cols)]).toBe('empty');
    expect(random.cells[toIndex(random.end, random.cols)]).toBe('empty');
  });
});
