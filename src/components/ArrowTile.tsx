import React from 'react';
import { ArrowItem, Direction } from '../types/game';
import { DIRECTION_META } from '../utils/puzzle';

interface ArrowTileProps {
  arrow: ArrowItem;
  gridSize: number;
  isBonked: boolean;
  blockerImpactDir: Direction | null;
  isHinted: boolean;
  disabled: boolean;
  onTap: (arrow: ArrowItem) => void;
}

const TILE_PALETTE: Record<
  Direction,
  {
    bg: string;
    border: string;
    shadow: string;
    hoverShadow: string;
  }
> = {
  0: {
    bg: 'bg-[#FFD166] hover:bg-[#FFC847]',
    border: 'border-[#DDA32B]',
    shadow: 'shadow-[inset_0_1.5px_0_rgba(255,255,255,0.55),0_4px_0_#C28816,0_6px_12px_rgba(31,36,48,0.12)]',
    hoverShadow: 'hover:shadow-[inset_0_1.5px_0_rgba(255,255,255,0.65),0_5px_0_#C28816,0_8px_16px_rgba(31,36,48,0.15)]',
  },
  1: {
    bg: 'bg-[#FF8A75] hover:bg-[#FF7860]',
    border: 'border-[#DC5A43]',
    shadow: 'shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),0_4px_0_#B9402B,0_6px_12px_rgba(31,36,48,0.12)]',
    hoverShadow: 'hover:shadow-[inset_0_1.5px_0_rgba(255,255,255,0.55),0_5px_0_#B9402B,0_8px_16px_rgba(31,36,48,0.15)]',
  },
  2: {
    bg: 'bg-[#6EE7B7] hover:bg-[#53DFA8]',
    border: 'border-[#2BB680]',
    shadow: 'shadow-[inset_0_1.5px_0_rgba(255,255,255,0.5),0_4px_0_#1B9163,0_6px_12px_rgba(31,36,48,0.12)]',
    hoverShadow: 'hover:shadow-[inset_0_1.5px_0_rgba(255,255,255,0.6),0_5px_0_#1B9163,0_8px_16px_rgba(31,36,48,0.15)]',
  },
  3: {
    bg: 'bg-[#8CB4FF] hover:bg-[#77A5FF]',
    border: 'border-[#4B7EE3]',
    shadow: 'shadow-[inset_0_1.5px_0_rgba(255,255,255,0.5),0_4px_0_#315EC0,0_6px_12px_rgba(31,36,48,0.12)]',
    hoverShadow: 'hover:shadow-[inset_0_1.5px_0_rgba(255,255,255,0.6),0_5px_0_#315EC0,0_8px_16px_rgba(31,36,48,0.15)]',
  },
};

function SillyFace({ dir, isBonked }: { dir: Direction; isBonked: boolean }) {
  const ink = '#1F2430';

  if (isBonked) {
    return (
      <g>
        <path d="M13.5 21.5 L18.5 25 M18.5 21.5 L13.5 25" stroke={ink} strokeWidth="2.3" strokeLinecap="round" />
        <path d="M29.5 21.5 L34.5 25 M34.5 21.5 L29.5 25" stroke={ink} strokeWidth="2.3" strokeLinecap="round" />
        <ellipse cx="24" cy="31" rx="3" ry="2" fill={ink} />
      </g>
    );
  }

  switch (dir) {
    case 0:
      return (
        <g>
          <circle cx="16.5" cy="23" r="3.6" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="17.3" cy="22" r="1.6" fill={ink} />
          <circle cx="31.5" cy="23" r="3.6" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="30.7" cy="24" r="1.6" fill={ink} />
          <path d="M20.5 30.5 Q24 33.2 27.5 30.5" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="11.5" cy="28" r="2" fill="#E07A22" opacity="0.35" />
          <circle cx="36.5" cy="28" r="2" fill="#E07A22" opacity="0.35" />
        </g>
      );
    case 1:
      return (
        <g>
          <circle cx="16.5" cy="22.5" r="3.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="17.6" cy="22.5" r="1.6" fill={ink} />
          <path d="M28.5 22.5 Q31.5 19.5 34.5 22.5" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18.5 29 Q24 33.2 29.5 29" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M23 30.8 C23 35.4 28.2 35.4 28.2 30.8 Z" fill="#C81E3A" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case 2:
      return (
        <g>
          <circle cx="16.5" cy="22" r="3.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="16.5" cy="23.1" r="1.6" fill={ink} />
          <circle cx="31.5" cy="22" r="3.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="31.5" cy="23.1" r="1.6" fill={ink} />
          <path d="M17 29 Q24 34.8 31 29" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="21.9" y="30.2" width="4.2" height="3.4" rx="0.9" fill="#FFFFFF" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case 3:
      return (
        <g>
          <circle cx="16.5" cy="22.5" r="3.4" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="15.3" cy="22.5" r="1.6" fill={ink} />
          <circle cx="31.5" cy="22.5" r="3.4" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="30.3" cy="22.5" r="1.6" fill={ink} />
          <path
            d="M17.5 30 Q21 32.5 24 29.5 Q27 32.5 30.5 30"
            fill="none"
            stroke={ink}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path d="M9.5 25.5 L12.8 26.2 M9.5 28.8 L12.8 28.8" stroke={ink} strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
          <path d="M38.5 25.5 L35.2 26.2 M38.5 28.8 L35.2 28.8" stroke={ink} strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
        </g>
      );
  }
}

function DirectionChevron({ dir }: { dir: Direction }) {
  const ink = '#1F2430';
  switch (dir) {
    case 0:
      return (
        <path
          d="M24 5.5 L33.5 15 H27.2 V17 H20.8 V15 H14.5 Z"
          fill={ink}
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      );
    case 1:
      return (
        <path
          d="M42.5 24 L33 33.5 V27.2 H31 V20.8 H33 V14.5 Z"
          fill={ink}
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      );
    case 2:
      return (
        <path
          d="M24 42.5 L14.5 33 H20.8 V31 H27.2 V33 H33.5 Z"
          fill={ink}
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      );
    case 3:
      return (
        <path
          d="M5.5 24 L15 14.5 V20.8 H17 V27.2 H15 V33.5 Z"
          fill={ink}
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      );
  }
}

function getEscapeSlideTransform(arrow: ArrowItem, gridSize: number): React.CSSProperties {
  // Pure linear axis slide out of the board without cartoonish rotation
  const distMultiplier = 114;
  switch (arrow.d) {
    case 0: {
      const steps = arrow.y + 1.35;
      return { transform: `translate3d(0, ${-steps * distMultiplier}%, 0)` };
    }
    case 1: {
      const steps = gridSize - arrow.x + 0.35;
      return { transform: `translate3d(${steps * distMultiplier}%, 0, 0)` };
    }
    case 2: {
      const steps = gridSize - arrow.y + 0.35;
      return { transform: `translate3d(0, ${steps * distMultiplier}%, 0)` };
    }
    case 3: {
      const steps = arrow.x + 1.35;
      return { transform: `translate3d(${-steps * distMultiplier}%, 0, 0)` };
    }
  }
}

export const ArrowTile: React.FC<ArrowTileProps> = React.memo(({
  arrow,
  gridSize,
  isBonked,
  blockerImpactDir,
  isHinted,
  disabled,
  onTap,
}) => {
  const palette = TILE_PALETTE[arrow.d];
  const meta = DIRECTION_META[arrow.d];
  const isGone = !arrow.alive;

  const faceOffset =
    arrow.d === 0
      ? 'translate(0, 3.5)'
      : arrow.d === 1
      ? 'translate(-3.5, 0)'
      : arrow.d === 2
      ? 'translate(0, -3.5)'
      : 'translate(3.5, 0)';

  const radiusClass =
    gridSize >= 9 ? 'rounded-md sm:rounded-lg' : gridSize >= 7 ? 'rounded-lg' : 'rounded-xl';
  const enterDelayMs = Math.min(260, arrow.y * 16 + arrow.x * 10);

  return (
    <div
      style={{ animationDelay: `${enterDelayMs}ms` }}
      className="relative w-full h-full animate-tile-settle"
    >
      {isBonked && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${radiusClass} border-[3px] border-[#F43F5E]/80 animate-bonk-ring z-20`}
        />
      )}
      <button
        type="button"
        onClick={() => onTap(arrow)}
        disabled={disabled || isGone}
        style={isGone ? getEscapeSlideTransform(arrow, gridSize) : undefined}
        aria-label={`Row ${arrow.y + 1}, Column ${arrow.x + 1}: ${meta.personality} ${meta.name} arrow`}
        className={[
          'group relative w-full h-full flex items-center justify-center select-none touch-manipulation border-2 overflow-hidden',
          radiusClass,
          'transition-[transform,opacity,background-color,box-shadow] duration-[260ms] ease-[cubic-bezier(0.32,0,0.75,0.2)]',
          'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#1F2430] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F0E5]',
          isGone
            ? 'opacity-0 pointer-events-none z-30 border-transparent will-change-transform'
            : [
                'z-10',
                isBonked
                  ? `${palette.bg} border-[#E11D48] ${palette.shadow} animate-bump-${arrow.d}`
                  : `${palette.bg} ${palette.border} ${palette.shadow} ${palette.hoverShadow}`,
                blockerImpactDir !== null
                  ? `ring-2 ring-[#E11D48]/80 animate-nudge-${blockerImpactDir}`
                  : '',
                isHinted
                  ? 'ring-3 ring-[#059669] ring-offset-2 ring-offset-[#FFF9ED] animate-hint-pulse will-change-transform'
                  : '',
                !isBonked && !disabled
                  ? 'cursor-pointer hover:-translate-y-0.5 active:translate-y-[2.5px] active:scale-[0.96] active:shadow-none'
                  : '',
              ].join(' '),
        ].join(' ')}
      >
        {/* Soft top specular highlight for depth & lighting */}
        {!isGone && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[12%] top-[6%] h-[24%] rounded-full bg-white/30"
          />
        )}
        <svg
          viewBox="0 0 48 48"
          className="relative z-10 w-[84%] h-[84%] overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <DirectionChevron dir={arrow.d} />
          <g transform={faceOffset}>
            <SillyFace dir={arrow.d} isBonked={isBonked} />
          </g>
        </svg>
      </button>
    </div>
  );
});

ArrowTile.displayName = 'ArrowTile';
