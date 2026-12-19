import React, { useEffect, useState } from 'react';
import { Heart, Timer } from 'lucide-react';
import { GameState, LevelRecord, MAX_BONKS } from '../types/game';
import { LevelBadge } from './LevelBadge';

export interface ScoreDeltaEvent {
  id: number;
  amount: number;
}

interface ScoreboardPanelProps {
  boardKey: number;
  level: number;
  par: number;
  score: number;
  scoreDelta: ScoreDeltaEvent | null;
  bonks: number;
  arrowsLeft: number;
  gameState: GameState;
  isTransitioning: boolean;
  startTimeMs: number;
  finalElapsedMs: number;
  currentRecord?: LevelRecord;
  onOpenLevels: () => void;
}

function formatClock(ms: number): string {
  const totalTenths = Math.floor(Math.max(0, ms) / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

export const ScoreboardPanel: React.FC<ScoreboardPanelProps> = React.memo(({
  boardKey,
  level,
  par,
  score,
  scoreDelta,
  bonks,
  arrowsLeft,
  gameState,
  isTransitioning,
  startTimeMs,
  finalElapsedMs,
  onOpenLevels,
}) => {
  const [liveElapsedMs, setLiveElapsedMs] = useState(0);

  useEffect(() => {
    if (gameState !== 'PLAYING' || isTransitioning) {
      return;
    }
    setLiveElapsedMs(Math.max(0, Date.now() - startTimeMs));
    const interval = window.setInterval(() => {
      setLiveElapsedMs(Math.max(0, Date.now() - startTimeMs));
    }, 100);
    return () => window.clearInterval(interval);
  }, [boardKey, gameState, isTransitioning, startTimeMs]);

  const displayedMs = gameState === 'PLAYING' ? liveElapsedMs : finalElapsedMs;
  const clearedCount = par - arrowsLeft;
  const progressPct = par > 0 ? Math.round((clearedCount / par) * 100) : 0;
  const livesLeft = Math.max(0, MAX_BONKS - bonks);

  return (
    <section
      key={`scoreboard-${boardKey}`}
      aria-label="Live scoreboard"
      className="w-full max-w-[520px] mx-auto bg-[#FFF9ED] border-2 border-[#DFB984] rounded-2xl shadow-[inset_0_1.5px_0_rgba(255,255,255,0.8),0_4px_0_#C99F67,0_10px_24px_rgba(91,44,36,0.10)] overflow-hidden animate-panel-enter"
    >
      <div className="px-3 sm:px-4 py-2 flex items-center justify-between gap-2 sm:gap-3">
        {/* Icon-Form Level Crest Button */}
        <button
          type="button"
          onClick={onOpenLevels}
          aria-label={`Current level ${level}. Tap to browse all levels`}
          className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] whitespace-nowrap shrink-0 hover:scale-105 active:scale-95 game-btn cursor-pointer"
        >
          <LevelBadge level={level} size="sm" />
        </button>

        <div className="h-5 w-px bg-[#E6CEAC] shrink-0" aria-hidden="true" />

        {/* 3 Lives per Level */}
        <div
          className="flex items-center gap-0.5 shrink-0"
          role="img"
          aria-label={`${livesLeft} of ${MAX_BONKS} tries left`}
        >
          {[0, 1, 2].map((idx) => {
            const active = idx < livesLeft;
            const justLost = idx === livesLeft && bonks > 0;
            return (
              <Heart
                key={`${idx}-${active}`}
                className={[
                  'w-4 h-4 sm:w-[18px] sm:h-[18px] transition-colors',
                  active
                    ? 'fill-[#F43F5E] text-[#BE123C]'
                    : 'fill-[#EFE0C7] text-[#C9B396]',
                  justLost ? 'animate-heart-pop' : '',
                ].join(' ')}
                aria-hidden="true"
              />
            );
          })}
        </div>

        <div className="h-5 w-px bg-[#E6CEAC] shrink-0 hidden sm:block" aria-hidden="true" />

        {/* Score + Delta */}
        <div className="relative flex items-baseline gap-1 whitespace-nowrap shrink-0">
          <span
            key={`score-${score}`}
            className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#3D2822] animate-score-bump"
          >
            {score.toLocaleString()}
          </span>
          {scoreDelta && (
            <span
              key={`delta-${scoreDelta.id}`}
              aria-hidden="true"
              className={[
                'absolute -top-3.5 left-1/2 -translate-x-1/2 font-mono tabular-nums text-[11px] font-bold animate-delta-float pointer-events-none',
                scoreDelta.amount >= 0 ? 'text-[#059669]' : 'text-[#DC2626]',
              ].join(' ')}
            >
              {scoreDelta.amount >= 0 ? `+${scoreDelta.amount}` : scoreDelta.amount}
            </span>
          )}
        </div>

        {/* Running Clock */}
        <div className="flex items-center gap-1 whitespace-nowrap shrink-0">
          <Timer
            className={[
              'w-3.5 h-3.5 shrink-0',
              gameState === 'PLAYING' ? 'text-[#C27832]' : 'text-[#7A5948]',
            ].join(' ')}
            aria-hidden="true"
          />
          <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-[#3D2822]">
            {formatClock(displayedMs)}
          </span>
        </div>

        {/* Left */}
        <div className="flex items-baseline gap-1 whitespace-nowrap shrink-0">
          <span className="text-[11px] font-semibold text-[#7A5948]">Left</span>
          <span
            key={`left-${arrowsLeft}`}
            className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#3D2822] animate-score-bump"
          >
            {arrowsLeft}
          </span>
        </div>
      </div>

      {/* Slim integrated clearance bar */}
      <div className="h-1.5 w-full bg-[#F3E5CE]">
        <div
          style={{ width: `${progressPct}%` }}
          className="h-full bg-gradient-to-r from-[#2DD488] to-[#17A766] transition-[width] duration-300 ease-out"
        />
      </div>
    </section>
  );
});

ScoreboardPanel.displayName = 'ScoreboardPanel';
