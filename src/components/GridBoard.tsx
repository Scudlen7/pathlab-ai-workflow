import { useEffect, useMemo, useRef, useState } from 'react';
import { Flag, Play } from 'lucide-react';
import { coordsEqual, toIndex } from '../core/grid';
import type { CellType, Coord, GridState, SearchResult } from '../core/types';

interface GridBoardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  grid: GridState;
  result: SearchResult | null;
  step: number;
  brush: CellType;
  showLegend?: boolean;
  onPaintCell: (coord: Coord, type: CellType) => void;
  onMovePin: (pin: 'start' | 'end', target: Coord) => void;
}

type DragMode = 'none' | 'start' | 'end' | 'paint';

export function GridBoard({
  title,
  subtitle,
  badge,
  grid,
  result,
  step,
  brush,
  showLegend = true,
  onPaintCell,
  onMovePin,
}: GridBoardProps) {
  const dragModeRef = useRef<DragMode>('none');
  const paintTypeRef = useRef<CellType>(brush);
  const [hoveredCoord, setHoveredCoord] = useState<Coord | null>(null);

  useEffect(() => {
    const stopDrag = () => {
      dragModeRef.current = 'none';
    };
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    return () => {
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, []);

  const { visitedSet, frontierSet, pathSet } = useMemo(() => {
    const visited = new Set<number>();
    const frontier = new Set<number>();
    const path = new Set<number>();

    if (!result) return { visitedSet: visited, frontierSet: frontier, pathSet: path };

    const visitedCap = Math.min(step, result.visitedOrder.length);
    const frontierWindow = Math.max(0, visitedCap - 8);
    for (let i = 0; i < visitedCap; i++) {
      const idx = toIndex(result.visitedOrder[i]!, grid.cols);
      visited.add(idx);
      if (i >= frontierWindow && visitedCap < result.visitedOrder.length) {
        frontier.add(idx);
      }
    }

    if (result.found && step > result.visitedOrder.length) {
      const pathCap = Math.min(step - result.visitedOrder.length, result.path.length);
      for (let i = 0; i < pathCap; i++) {
        path.add(toIndex(result.path[i]!, grid.cols));
      }
    }

    return { visitedSet: visited, frontierSet: frontier, pathSet: path };
  }, [result, step, grid.cols]);

  const handleCellPointerDown = (coord: Coord) => {
    if (coordsEqual(coord, grid.start)) {
      dragModeRef.current = 'start';
      return;
    }
    if (coordsEqual(coord, grid.end)) {
      dragModeRef.current = 'end';
      return;
    }
    dragModeRef.current = 'paint';
    const current = grid.cells[toIndex(coord, grid.cols)];
    const targetType: CellType = current === brush ? 'empty' : brush;
    paintTypeRef.current = targetType;
    onPaintCell(coord, targetType);
  };

  const handleCellPointerEnter = (coord: Coord) => {
    setHoveredCoord(coord);
    const mode = dragModeRef.current;
    if (mode === 'none') return;
    if (mode === 'start' || mode === 'end') {
      onMovePin(mode, coord);
      return;
    }
    onPaintCell(coord, paintTypeRef.current);
  };

  return (
    <div className="liquid-glass-strong rounded-2xl p-3 sm:p-4 flex flex-col gap-3">
      {/* Integrated Stage HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)] truncate">{title}</h2>
          {badge && (
            <span className="font-mono-num text-[11px] font-medium px-2 py-0.5 rounded-md glass-track text-sky-700 dark:text-sky-300">
              {badge}
            </span>
          )}
          {subtitle && (
            <span className="text-xs text-[var(--ink-muted)] hidden md:inline truncate">
              {subtitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {showLegend && (
            <div className="flex items-center gap-2.5 text-[11px] text-[var(--ink-muted)] flex-wrap">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500 inline-block" />
                起点
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500 inline-block" />
                终点
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm cell-wall inline-block" />
                障碍
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm cell-mud border border-amber-500/40 inline-block" />
                泥地 ×5
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/55 inline-block" />
                波前
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500 inline-block" />
                最短路
              </span>
            </div>
          )}

          <span className="font-mono-num text-[11px] text-[var(--ink-muted)] min-w-[66px] text-right">
            {hoveredCoord ? `(${hoveredCoord.row}, ${hoveredCoord.col})` : `${grid.rows}×${grid.cols}`}
          </span>
        </div>
      </div>

      {/* Interactive Grid Surface */}
      <div
        className="w-full rounded-xl p-1.5 glass-track select-none touch-none overflow-hidden"
        onMouseLeave={() => setHoveredCoord(null)}
        role="grid"
        aria-label={`${title} 寻路画板`}
      >
        <div
          className="grid gap-[2px] w-full"
          style={{
            gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
            aspectRatio: `${grid.cols} / ${grid.rows}`,
          }}
        >
          {grid.cells.map((cell, idx) => {
            const row = Math.floor(idx / grid.cols);
            const col = idx % grid.cols;
            const isStart = row === grid.start.row && col === grid.start.col;
            const isEnd = row === grid.end.row && col === grid.end.col;
            const isPath = !isStart && !isEnd && pathSet.has(idx);
            const isFrontier = !isStart && !isEnd && !isPath && frontierSet.has(idx);
            const isVisited = !isStart && !isEnd && !isPath && !isFrontier && visitedSet.has(idx);

            let cellClass =
              'relative min-h-0 min-w-0 overflow-hidden rounded-[4px] border border-[var(--cell-border)] transition-colors duration-100 flex items-center justify-center ';

            if (isStart) {
              cellClass +=
                'bg-emerald-500 border-emerald-400 text-white shadow-sm cursor-grab active:cursor-grabbing z-10';
            } else if (isEnd) {
              cellClass +=
                'bg-rose-500 border-rose-400 text-white shadow-sm cursor-grab active:cursor-grabbing z-10';
            } else if (cell === 'wall') {
              cellClass += 'cell-wall border-slate-700/60 cursor-crosshair';
            } else if (isPath) {
              cellClass +=
                'bg-[var(--cell-path)] border-amber-300/80 shadow-[0_0_10px_var(--cell-path-glow)] animate-path-bloom cursor-crosshair';
            } else if (isFrontier) {
              cellClass +=
                'bg-[var(--cell-frontier)] border-sky-300/70 animate-wave-pop cursor-crosshair';
            } else if (isVisited && cell === 'weight') {
              cellClass +=
                'cell-mud ring-1 ring-inset ring-sky-500/65 cursor-crosshair';
            } else if (isVisited) {
              cellClass +=
                'bg-[var(--cell-visited)] border-sky-400/25 animate-wave-pop cursor-crosshair';
            } else if (cell === 'weight') {
              cellClass +=
                'cell-mud border-amber-500/35 cursor-crosshair hover:brightness-95';
            } else {
              cellClass +=
                'bg-[var(--cell-empty)] cursor-crosshair hover:bg-sky-500/12';
            }

            return (
              <div
                key={idx}
                role="gridcell"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleCellPointerDown({ row, col });
                }}
                onPointerEnter={() => handleCellPointerEnter({ row, col })}
                className={cellClass}
                title={
                  isStart
                    ? '起点（按住拖拽可移动）'
                    : isEnd
                      ? '终点（按住拖拽可移动）'
                      : cell === 'weight'
                        ? `泥地地形（代价 ×5）(${row}, ${col})`
                        : undefined
                }
              >
                {isStart && <Play className="h-[58%] w-[58%] fill-current" strokeWidth={2} />}
                {isEnd && <Flag className="h-[56%] w-[56%]" strokeWidth={2.2} />}
                {!isStart && !isEnd && isPath && cell === 'weight' && (
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-950/70" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
