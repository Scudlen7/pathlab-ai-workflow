import { useCallback, useEffect, useRef, useState } from 'react';
import { ALGORITHM_META, runPathfinding } from './core/algorithms';
import { clearGridTerrain, createGrid, movePin, setCell } from './core/grid';
import {
  generateRandomTerrain,
  generateRecursiveMaze,
  generateWeightedCanyon,
} from './core/maze';
import type {
  AlgorithmId,
  CellType,
  Coord,
  GridState,
  HeuristicId,
  MetricsEntry,
  MovementMode,
  SearchResult,
} from './core/types';
import { ControlDeck, type PresetId } from './components/ControlDeck';
import { GridBoard } from './components/GridBoard';
import { HeaderBar } from './components/HeaderBar';
import { MetricsComparePanel } from './components/MetricsComparePanel';
import { PlaybackBar, type PlaybackSpeed } from './components/PlaybackBar';

const THEME_STORAGE_KEY = 'pathlab-theme';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === 'dark' ? 'dark' : 'light';
}

function createMetricsEntry(result: SearchResult): MetricsEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    algorithm: result.algorithm,
    heuristic: result.heuristic,
    movement: result.movement,
    found: result.found,
    visitedCount: result.visitedCount,
    pathLength: result.pathLength,
    totalCost: result.totalCost,
    isOptimalGuaranteed: result.isOptimalGuaranteed,
    computeMs: result.computeMs,
  };
}

function getStepsPerTick(speed: PlaybackSpeed): { intervalMs: number; batch: number } {
  switch (speed) {
    case 0.5:
      return { intervalMs: 42, batch: 1 };
    case 1:
      return { intervalMs: 22, batch: 2 };
    case 2:
      return { intervalMs: 16, batch: 4 };
    case 4:
      return { intervalMs: 16, batch: 10 };
    case 'instant':
      return { intervalMs: 0, batch: 99999 };
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [grid, setGrid] = useState<GridState>(() => generateWeightedCanyon(createGrid()));
  const [brush, setBrush] = useState<CellType>('wall');
  const [algorithm, setAlgorithm] = useState<AlgorithmId>('astar');
  const [heuristic, setHeuristic] = useState<HeuristicId>('octile');
  const [movement, setMovement] = useState<MovementMode>('4-dir');
  const [speed, setSpeed] = useState<PlaybackSpeed>(2);

  // Run an initial demonstration on Weighted Mud Canyon so visitors immediately see optimal routing.
  const [result, setResult] = useState<SearchResult | null>(() =>
    runPathfinding(generateWeightedCanyon(createGrid()), {
      algorithm: 'astar',
      heuristic: 'octile',
      movement: '4-dir',
    }),
  );
  const [step, setStep] = useState<number>(() => {
    const initial = runPathfinding(generateWeightedCanyon(createGrid()), {
      algorithm: 'astar',
      heuristic: 'octile',
      movement: '4-dir',
    });
    return initial.visitedOrder.length + initial.path.length;
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState<MetricsEntry[]>(() => {
    const initial = runPathfinding(generateWeightedCanyon(createGrid()), {
      algorithm: 'astar',
      heuristic: 'octile',
      movement: '4-dir',
    });
    return [createMetricsEntry(initial)];
  });

  const seedCounterRef = useRef(42);
  const maxStep = result ? result.visitedOrder.length + result.path.length : 0;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const executeRun = useCallback(
    (
      targetGrid: GridState,
      targetAlgo: AlgorithmId,
      targetHeuristic: HeuristicId,
      targetMovement: MovementMode,
      targetSpeed: PlaybackSpeed,
      recordHistory = true,
    ) => {
      const next = runPathfinding(targetGrid, {
        algorithm: targetAlgo,
        heuristic: targetHeuristic,
        movement: targetMovement,
      });
      const totalTicks = next.visitedOrder.length + next.path.length;
      setResult(next);
      if (recordHistory) {
        setHistory((prev) => [createMetricsEntry(next), ...prev].slice(0, 12));
      }
      if (targetSpeed === 'instant') {
        setStep(totalTicks);
        setIsPlaying(false);
      } else {
        setStep(0);
        setIsPlaying(true);
      }
    },
    [],
  );

  // Playback timer
  useEffect(() => {
    if (!isPlaying || !result) return;
    if (step >= maxStep) {
      setIsPlaying(false);
      return;
    }
    const { intervalMs, batch } = getStepsPerTick(speed);
    if (intervalMs === 0) {
      setStep(maxStep);
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStep((prev) => {
        const next = Math.min(maxStep, prev + batch);
        if (next >= maxStep) setIsPlaying(false);
        return next;
      });
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, step, maxStep, speed, result]);

  // Keyboard shortcuts: Space to play/pause, Left/Right arrows to step
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!result || step >= maxStep) {
          executeRun(grid, algorithm, heuristic, movement, speed);
        } else {
          setIsPlaying((p) => !p);
        }
      } else if (e.code === 'ArrowRight' && maxStep > 0) {
        e.preventDefault();
        setIsPlaying(false);
        setStep((s) => Math.min(maxStep, s + 1));
      } else if (e.code === 'ArrowLeft' && maxStep > 0) {
        e.preventDefault();
        setIsPlaying(false);
        setStep((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [algorithm, executeRun, grid, heuristic, maxStep, movement, result, speed, step]);

  const invalidateVisuals = () => {
    setIsPlaying(false);
    setResult(null);
    setStep(0);
  };

  const handlePaintCell = (coord: Coord, type: CellType) => {
    setGrid((prev) => setCell(prev, coord, type));
    invalidateVisuals();
  };

  const handleMovePin = (pin: 'start' | 'end', target: Coord) => {
    setGrid((prev) => movePin(prev, pin, target));
    invalidateVisuals();
  };

  const handleAlgorithmChange = (nextAlgo: AlgorithmId) => {
    setAlgorithm(nextAlgo);
    executeRun(grid, nextAlgo, heuristic, movement, speed);
  };

  const handleHeuristicChange = (nextHeuristic: HeuristicId) => {
    setHeuristic(nextHeuristic);
    if (algorithm === 'astar') {
      executeRun(grid, algorithm, nextHeuristic, movement, speed);
    }
  };

  const handleMovementChange = (nextMovement: MovementMode) => {
    setMovement(nextMovement);
    executeRun(grid, algorithm, heuristic, nextMovement, speed);
  };

  const handleApplyPreset = (preset: PresetId) => {
    let nextGrid: GridState;
    if (preset === 'canyon') {
      nextGrid = generateWeightedCanyon(createGrid());
    } else if (preset === 'maze') {
      seedCounterRef.current += 17;
      nextGrid = generateRecursiveMaze(createGrid(), seedCounterRef.current);
    } else if (preset === 'random') {
      seedCounterRef.current += 23;
      nextGrid = generateRandomTerrain(createGrid(), seedCounterRef.current);
    } else {
      nextGrid = clearGridTerrain(grid);
    }
    setGrid(nextGrid);
    if (preset === 'clear') {
      invalidateVisuals();
    } else {
      executeRun(nextGrid, algorithm, heuristic, movement, speed);
    }
  };

  const handleTogglePlay = () => {
    if (!result || step >= maxStep) {
      executeRun(grid, algorithm, heuristic, movement, speed);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleReplay = () => {
    if (!result) {
      executeRun(grid, algorithm, heuristic, movement, speed);
      return;
    }
    setStep(0);
    setIsPlaying(true);
  };

  return (
    <div className="lab-backdrop">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col gap-3.5">
        <HeaderBar
          algorithm={algorithm}
          movement={movement}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        />

        <ControlDeck
          brush={brush}
          algorithm={algorithm}
          heuristic={heuristic}
          movement={movement}
          onBrushChange={setBrush}
          onAlgorithmChange={handleAlgorithmChange}
          onHeuristicChange={handleHeuristicChange}
          onMovementChange={handleMovementChange}
          onApplyPreset={handleApplyPreset}
        />

        <main className="flex flex-col gap-3.5">
          <GridBoard
            title={`${ALGORITHM_META[algorithm].label} 实验画板`}
            subtitle={ALGORITHM_META[algorithm].description}
            badge={algorithm === 'astar' ? `${movement} · ${heuristic}` : movement}
            grid={grid}
            result={result}
            step={step}
            brush={brush}
            onPaintCell={handlePaintCell}
            onMovePin={handleMovePin}
          />

          <PlaybackBar
            isPlaying={isPlaying}
            step={step}
            maxStep={maxStep}
            speed={speed}
            onTogglePlay={handleTogglePlay}
            onStepChange={(next) => {
              setIsPlaying(false);
              setStep(next);
            }}
            onReplay={handleReplay}
            onClearVisuals={invalidateVisuals}
            onSpeedChange={(nextSpeed) => {
              setSpeed(nextSpeed);
              if (nextSpeed === 'instant' && result) {
                setStep(maxStep);
                setIsPlaying(false);
              }
            }}
          />

          <MetricsComparePanel
            currentResult={result}
            history={history}
            onClearHistory={() => setHistory([])}
          />
        </main>
      </div>
    </div>
  );
}
