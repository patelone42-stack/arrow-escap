import React, { useMemo } from 'react';
import { ArrowItem, Direction } from '../types/game';
import { ArrowTile } from './ArrowTile';
import { getEscapeLaneCells } from '../utils/puzzle';

export interface EscapeTrail {
  id: number;
  originX: number;
  originY: number;
  dir: Direction;
  cells: Array<{ x: number; y: number }>;
  kind?: 'escape' | 'bonk';
}

interface GameBoardProps {
  boardKey: number;
  gridSize: number;
  arrows: ArrowItem[];
  bonkedId: number | null;
  blockerId: number | null;
  blockerImpactDir: Direction | null;
  hintArrowId: number | null;
  escapeTrails: EscapeTrail[];
  disabled: boolean;
  onTapArrow: (arrow: ArrowItem) => void;
}

const DIR_COLORS: Record<Direction, string> = {
  0: '#FFD166',
  1: '#FF8A75',
  2: '#6EE7B7',
  3: '#8CB4FF',
};

const ESCAPE_PARTICLES = [
  { px: '-16px', py: '-14px', size: 'w-2 h-2' },
  { px: '17px', py: '-12px', size: 'w-1.5 h-1.5' },
  { px: '-14px', py: '15px', size: 'w-1.5 h-1.5' },
  { px: '15px', py: '14px', size: 'w-2 h-2' },
  { px: '0px', py: '-20px', size: 'w-1.5 h-1.5' },
];

const BONK_PARTICLES = [
  { px: '-13px', py: '-13px', size: 'w-1.5 h-1.5' },
  { px: '13px', py: '-13px', size: 'w-1.5 h-1.5' },
  { px: '-13px', py: '13px', size: 'w-1.5 h-1.5' },
  { px: '13px', py: '13px', size: 'w-1.5 h-1.5' },
];

const LaneGuideChevron = React.memo(({ dir }: { dir: Direction }) => {
  const rotation =
    dir === 0 ? 'rotate-0' : dir === 1 ? 'rotate-90' : dir === 2 ? 'rotate-180' : '-rotate-90';
  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-4 h-4 text-[#059669]/65 ${rotation} pointer-events-none`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 15l6-6 6 6" />
    </svg>
  );
});

LaneGuideChevron.displayName = 'LaneGuideChevron';

export const GameBoard: React.FC<GameBoardProps> = React.memo(({
  boardKey,
  gridSize,
  arrows,
  bonkedId,
  blockerId,
  blockerImpactDir,
  hintArrowId,
  escapeTrails,
  disabled,
  onTapArrow,
}) => {
  const hintArrow = useMemo(
    () => (hintArrowId ? arrows.find((a) => a.id === hintArrowId && a.alive) : undefined),
    [arrows, hintArrowId]
  );

  const laneKeys = useMemo(() => {
    const set = new Set<string>();
    if (hintArrow) {
      for (const cell of getEscapeLaneCells(hintArrow, gridSize)) {
        set.add(`${cell.x},${cell.y}`);
      }
    }
    return set;
  }, [hintArrow, gridSize]);

  const { wakeCellSet, burstMap } = useMemo(() => {
    const wakes = new Set<string>();
    const bursts = new Map<string, EscapeTrail>();
    for (const trail of escapeTrails) {
      const originKey = `${trail.originX},${trail.originY}`;
      bursts.set(originKey, trail);
      if (trail.kind !== 'bonk') {
        wakes.add(originKey);
        for (const cell of trail.cells) {
          wakes.add(`${cell.x},${cell.y}`);
        }
      }
    }
    return { wakeCellSet: wakes, burstMap: bursts };
  }, [escapeTrails]);

  const cellArrowMap = useMemo(() => {
    const map = new Map<string, ArrowItem>();
    for (const arrow of arrows) {
      map.set(`${arrow.x},${arrow.y}`, arrow);
    }
    return map;
  }, [arrows]);

  const cells = useMemo(() => {
    const list: Array<{ x: number; y: number; key: string }> = [];
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        list.push({ x, y, key: `${x},${y}` });
      }
    }
    return list;
  }, [gridSize]);

  const gapClass =
    gridSize >= 9
      ? 'gap-1 sm:gap-1.5'
      : gridSize >= 7
      ? 'gap-1.5 sm:gap-2'
      : 'gap-2 sm:gap-2.5';
  const cellRadiusClass =
    gridSize >= 9 ? 'rounded-md sm:rounded-lg' : gridSize >= 7 ? 'rounded-lg' : 'rounded-xl';

  return (
    <div className="relative w-full max-w-[520px] mx-auto select-none">
      <div
        key={`grid-${boardKey}`}
        role="grid"
        aria-label={`${gridSize} by ${gridSize} arrow puzzle board`}
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
        className={[
          'grid aspect-square w-full animate-board-swap-in',
          gapClass,
          'p-2.5 sm:p-3.5 rounded-3xl',
          'bg-gradient-to-b from-[#FAF0DC] to-[#F3E3C7] border-2 border-[#DFB984]',
          'shadow-[inset_0_2px_0_rgba(255,255,255,0.75),0_7px_0_#C99F67,0_18px_34px_rgba(91,44,36,0.16)]',
          'touch-manipulation',
        ].join(' ')}
      >
        {cells.map(({ key }) => {
          const arrow = cellArrowMap.get(key);
          const isLane = laneKeys.has(key);
          const hasWake = wakeCellSet.has(key);
          const burst = burstMap.get(key);

          return (
            <div
              key={key}
              role="gridcell"
              className={[
                'relative aspect-square min-w-0 min-h-0 flex items-center justify-center',
                cellRadiusClass,
                isLane
                  ? 'bg-[#D1FAE5]/85 border border-[#6EE7B7]'
                  : 'bg-[#FFF9ED] border border-[#E7D3B3] shadow-[inset_0_1.5px_2.5px_rgba(91,44,36,0.07)]',
              ].join(' ')}
            >
              {hasWake && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 ${cellRadiusClass} bg-white/75 animate-lane-wake`}
                />
              )}

              {burst && (
                <div
                  key={`burst-${burst.id}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
                >
                  {(burst.kind === 'bonk' ? BONK_PARTICLES : ESCAPE_PARTICLES).map((pt, i) => (
                    <span
                      key={i}
                      style={{
                        backgroundColor: burst.kind === 'bonk' ? '#F43F5E' : DIR_COLORS[burst.dir],
                        ['--px' as string]: pt.px,
                        ['--py' as string]: pt.py,
                      }}
                      className={`absolute rounded-full ${pt.size} animate-particle-burst shadow-[0_1px_0_rgba(91,44,36,0.2)]`}
                    />
                  ))}
                </div>
              )}

              {isLane && !arrow?.alive && hintArrow && (
                <LaneGuideChevron dir={hintArrow.d} />
              )}

              {arrow && (
                <ArrowTile
                  key={`${boardKey}-${arrow.id}`}
                  arrow={arrow}
                  gridSize={gridSize}
                  isBonked={bonkedId === arrow.id}
                  blockerImpactDir={blockerId === arrow.id ? blockerImpactDir : null}
                  isHinted={hintArrowId === arrow.id}
                  disabled={disabled}
                  onTap={onTapArrow}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

GameBoard.displayName = 'GameBoard';
