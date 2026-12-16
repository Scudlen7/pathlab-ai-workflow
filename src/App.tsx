import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { ALGORITHM_META, runPathfinding } from './core/algorithms';
import { clearGridTerrain, createGrid, movePin, setCell } from './core/grid';
import {
  generateRandomTerrain,
  generateRecursiveMaze,
  generateWeightedCanyon,
} from './core/maze';
import { buildShareHash, parseShareHash } from './core/share';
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
import { HeaderBar, type WorkspaceMode } from './components/HeaderBar';
import { MetricsComparePanel } from './components/MetricsComparePanel';
import { PlaybackBar, type PlaybackSpeed } from './components/PlaybackBar';
import { RaceCompareBanner } from './components/RaceCompareBanner';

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

function createInitialSnapshot() {
  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  const parsed = parseShareHash(hash);
  const initialGrid = parsed.grid ?? generateWeightedCanyon(createGrid());
  const hashWarning =
    parsed.hadMapParam && !parsed.grid
      ? '分享链接中的地图编码无效或已被截断，已安全回退至默认泥地峡谷地图。'
      : null;

  const initialResult = runPathfinding(initialGrid, {
    algorithm: 'astar',
    heuristic: 'octile',
    movement: '4-dir',
  });

  return {
    grid: initialGrid,
    result: initialResult,
    step: initialResult.visitedOrder.length + initialResult.path.length,
    history: [createMetricsEntry(initialResult)],
    hashWarning,
  };
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  // Single initial evaluation ensures live summary and history table report identical computeMs.
  const [initialSnapshot] = useState(createInitialSnapshot);
  const [mode, setMode] = useState<WorkspaceMode>('single');
  const [grid, setGrid] = useState<GridState>(initialSnapshot.grid);
  const [hashWarning, setHashWarning] = useState<string | null>(initialSnapshot.hashWarning);
  const [shareCopied, setShareCopied] = useState(false);

  const [brush, setBrush] = useState<CellType>('wall');
  const [algorithm, setAlgorithm] = useState<AlgorithmId>('astar');
  const [leftAlgorithm, setLeftAlgorithm] = useState<AlgorithmId>('dijkstra');
  const [rightAlgorithm, setRightAlgorithm] = useState<AlgorithmId>('astar');
  const [heuristic, setHeuristic] = useState<HeuristicId>('octile');
  const [movement, setMovement] = useState<MovementMode>('4-dir');
  const [speed, setSpeed] = useState<PlaybackSpeed>(2);

  const [result, setResult] = useState<SearchResult | null>(initialSnapshot.result);
  const [leftResult, setLeftResult] = useState<SearchResult | null>(null);
  const [rightResult, setRightResult] = useState<SearchResult | null>(null);
  const [step, setStep] = useState<number>(initialSnapshot.step);
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState<MetricsEntry[]>(initialSnapshot.history);

  const seedCounterRef = useRef(42);
  const maxStep =
    mode === 'single'
      ? result
        ? result.visitedOrder.length + result.path.length
        : 0
      : Math.max(
          leftResult ? leftResult.visitedOrder.length + leftResult.path.length : 0,
          rightResult ? rightResult.visitedOrder.length + rightResult.path.length : 0,
        );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  // Sync map state when users paste or navigate to a different #map= hash in the same tab.
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseShareHash(window.location.hash);
      if (!parsed.hadMapParam) return;
      if (parsed.grid) {
        setGrid(parsed.grid);
        setHashWarning(null);
        setIsPlaying(false);
        setResult(null);
        setLeftResult(null);
        setRightResult(null);
        setStep(0);
      } else {
        setHashWarning('分享链接中的地图编码无效或已被截断，已安全回退至当前有效地图。');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const executeSingleRun = useCallback(
    (
      targetGrid: GridState,
      targetAlgo: AlgorithmId,
      targetHeuristic: HeuristicId,
      targetMovement: MovementMode,
      targetSpeed: PlaybackSpeed,
    ) => {
      const next = runPathfinding(targetGrid, {
        algorithm: targetAlgo,
        heuristic: targetHeuristic,
        movement: targetMovement,
      });
      const totalTicks = next.visitedOrder.length + next.path.length;
      setResult(next);
      setHistory((prev) => [createMetricsEntry(next), ...prev].slice(0, 12));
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

  const executeRaceRun = useCallback(
    (
      targetGrid: GridState,
      leftAlgo: AlgorithmId,
      rightAlgo: AlgorithmId,
      targetHeuristic: HeuristicId,
      targetMovement: MovementMode,
      targetSpeed: PlaybackSpeed,
    ) => {
      const nextLeft = runPathfinding(targetGrid, {
        algorithm: leftAlgo,
        heuristic: targetHeuristic,
        movement: targetMovement,
      });
      const nextRight = runPathfinding(targetGrid, {
        algorithm: rightAlgo,
        heuristic: targetHeuristic,
        movement: targetMovement,
      });
      const totalTicks = Math.max(
        nextLeft.visitedOrder.length + nextLeft.path.length,
        nextRight.visitedOrder.length + nextRight.path.length,
      );
      setLeftResult(nextLeft);
      setRightResult(nextRight);
      setHistory((prev) =>
        [createMetricsEntry(nextRight), createMetricsEntry(nextLeft), ...prev].slice(0, 12),
      );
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

  const runActiveMode = useCallback(
    (
      targetMode: WorkspaceMode,
      targetGrid: GridState,
      opts?: {
        algo?: AlgorithmId;
        leftAlgo?: AlgorithmId;
        rightAlgo?: AlgorithmId;
        heur?: HeuristicId;
        move?: MovementMode;
        spd?: PlaybackSpeed;
      },
    ) => {
      const a = opts?.algo ?? algorithm;
      const la = opts?.leftAlgo ?? leftAlgorithm;
      const ra = opts?.rightAlgo ?? rightAlgorithm;
      const h = opts?.heur ?? heuristic;
      const m = opts?.move ?? movement;
      const s = opts?.spd ?? speed;

      if (targetMode === 'single') {
        executeSingleRun(targetGrid, a, h, m, s);
      } else {
        executeRaceRun(targetGrid, la, ra, h, m, s);
      }
    },
    [algorithm, executeRaceRun, executeSingleRun, heuristic, leftAlgorithm, movement, rightAlgorithm, speed],
  );

  // Playback timer
  useEffect(() => {
    if (!isPlaying || maxStep === 0) return;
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
  }, [isPlaying, step, maxStep, speed]);

  // Keyboard shortcuts: Space to play/pause, Left/Right arrows to step
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (maxStep === 0 || step >= maxStep) {
          runActiveMode(mode, grid);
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
  }, [grid, maxStep, mode, runActiveMode, step]);

  const invalidateVisuals = () => {
    setIsPlaying(false);
    setResult(null);
    setLeftResult(null);
    setRightResult(null);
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

  const handleModeChange = (nextMode: WorkspaceMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    runActiveMode(nextMode, grid);
  };

  const handleShareMap = async () => {
    const hash = buildShareHash(grid);
    window.history.replaceState(null, '', hash);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      // Clipboard API may be blocked in non-secure contexts; URL hash is still updated.
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2000);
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
      runActiveMode(mode, nextGrid);
    }
  };

  const handleTogglePlay = () => {
    if (maxStep === 0 || step >= maxStep) {
      runActiveMode(mode, grid);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleReplay = () => {
    if (maxStep === 0) {
      runActiveMode(mode, grid);
      return;
    }
    setStep(0);
    setIsPlaying(true);
  };

  return (
    <div className="lab-backdrop">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col gap-3.5">
        <HeaderBar
          mode={mode}
          algorithm={algorithm}
          leftAlgorithm={leftAlgorithm}
          rightAlgorithm={rightAlgorithm}
          movement={movement}
          theme={theme}
          shareCopied={shareCopied}
          onModeChange={handleModeChange}
          onShareMap={handleShareMap}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        />

        {hashWarning && (
          <div
            role="status"
            className="liquid-glass rounded-xl px-4 py-2.5 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
              {hashWarning}
            </span>
            <button
              type="button"
              onClick={() => setHashWarning(null)}
              aria-label="关闭提示"
              className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <ControlDeck
          mode={mode}
          brush={brush}
          algorithm={algorithm}
          leftAlgorithm={leftAlgorithm}
          rightAlgorithm={rightAlgorithm}
          heuristic={heuristic}
          movement={movement}
          onBrushChange={setBrush}
          onAlgorithmChange={(nextAlgo) => {
            setAlgorithm(nextAlgo);
            runActiveMode('single', grid, { algo: nextAlgo });
          }}
          onLeftAlgorithmChange={(nextLeft) => {
            setLeftAlgorithm(nextLeft);
            runActiveMode('race', grid, { leftAlgo: nextLeft });
          }}
          onRightAlgorithmChange={(nextRight) => {
            setRightAlgorithm(nextRight);
            runActiveMode('race', grid, { rightAlgo: nextRight });
          }}
          onHeuristicChange={(nextHeur) => {
            setHeuristic(nextHeur);
            runActiveMode(mode, grid, { heur: nextHeur });
          }}
          onMovementChange={(nextMove) => {
            setMovement(nextMove);
            runActiveMode(mode, grid, { move: nextMove });
          }}
          onApplyPreset={handleApplyPreset}
        />

        <main className="flex flex-col gap-3.5">
          {mode === 'single' ? (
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
          ) : (
            <>
              <RaceCompareBanner leftResult={leftResult} rightResult={rightResult} step={step} />
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
                <GridBoard
                  title={`左画板 · ${ALGORITHM_META[leftAlgorithm].label}`}
                  badge={leftAlgorithm === 'astar' ? `${movement} · ${heuristic}` : movement}
                  grid={grid}
                  result={leftResult}
                  step={step}
                  brush={brush}
                  showLegend={false}
                  onPaintCell={handlePaintCell}
                  onMovePin={handleMovePin}
                />
                <GridBoard
                  title={`右画板 · ${ALGORITHM_META[rightAlgorithm].label}`}
                  badge={rightAlgorithm === 'astar' ? `${movement} · ${heuristic}` : movement}
                  grid={grid}
                  result={rightResult}
                  step={step}
                  brush={brush}
                  showLegend={false}
                  onPaintCell={handlePaintCell}
                  onMovePin={handleMovePin}
                />
              </div>
            </>
          )}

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
              if (nextSpeed === 'instant' && maxStep > 0) {
                setStep(maxStep);
                setIsPlaying(false);
              }
            }}
          />

          <MetricsComparePanel
            currentResult={mode === 'single' ? result : null}
            history={history}
            onClearHistory={() => setHistory([])}
          />
        </main>
      </div>
    </div>
  );
}
