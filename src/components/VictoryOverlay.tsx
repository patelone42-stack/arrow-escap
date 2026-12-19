import React, { useEffect, useState } from 'react';
import { ArrowRight, RotateCcw, Timer } from 'lucide-react';
import { TOTAL_LEVELS } from '../utils/puzzle';
import { sound } from '../utils/sound';
import { LevelBadge } from './LevelBadge';

interface VictoryOverlayProps {
  level: number;
  score: number;
  moves: number;
  bonks: number;
  hintsUsed: number;
  starsEarned: 1 | 2 | 3;
  formattedSeconds: string;
  newBestAchieved: boolean;
  nextDifficultyLabel: string;
  onReplay: () => void;
  onNextLevel: () => void;
}

const CONFETTI_PIECES = [
  { left: '8%', color: '#FFD166', cx: '-18px', cr: '260deg', delay: '0ms' },
  { left: '16%', color: '#FF8A75', cx: '16px', cr: '-290deg', delay: '60ms' },
  { left: '25%', color: '#6EE7B7', cx: '-14px', cr: '340deg', delay: '120ms' },
  { left: '34%', color: '#8CB4FF', cx: '20px', cr: '210deg', delay: '30ms' },
  { left: '43%', color: '#FDE047', cx: '-12px', cr: '-260deg', delay: '90ms' },
  { left: '53%', color: '#FF8A75', cx: '18px', cr: '310deg', delay: '150ms' },
  { left: '62%', color: '#6EE7B7', cx: '-20px', cr: '-240deg', delay: '20ms' },
  { left: '72%', color: '#8CB4FF', cx: '14px', cr: '280deg', delay: '110ms' },
  { left: '82%', color: '#FFD166', cx: '-16px', cr: '-320deg', delay: '70ms' },
  { left: '91%', color: '#FDE047', cx: '12px', cr: '240deg', delay: '140ms' },
  { left: '29%', color: '#FFD166', cx: '-24px', cr: '360deg', delay: '190ms' },
  { left: '68%', color: '#FDE047', cx: '22px', cr: '-310deg', delay: '180ms' },
];

const SPARKLES = [
  { className: 'top-3 left-5 text-[#F59E0B]', delay: '0ms' },
  { className: 'top-2 right-6 text-[#FFD166]', delay: '260ms' },
  { className: 'top-16 left-2 text-[#2DD488]', delay: '140ms' },
  { className: 'top-14 right-3 text-[#8CB4FF]', delay: '400ms' },
];

function TrophyStarSvg({
  earned,
  center,
  delayMs,
}: {
  earned: boolean;
  center?: boolean;
  delayMs: number;
}) {
  return (
    <div
      style={earned ? { animationDelay: `${delayMs}ms` } : undefined}
      className={[
        'relative flex flex-col items-center',
        center ? '-mt-4 z-10' : 'mt-1',
        earned ? 'animate-star-settle' : 'opacity-45 grayscale',
      ].join(' ')}
    >
      <svg
        viewBox="0 0 64 68"
        className={center ? 'w-16 h-16 sm:w-[74px] sm:h-[74px]' : 'w-13 h-13 sm:w-14 sm:h-14'}
        aria-hidden="true"
      >
        <path d="M23 48 H41 L44 57 H20 Z" fill="#C97E2A" stroke="#5B2C24" strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="17" y="56" width="30" height="7" rx="3.5" fill="#9E5B1C" stroke="#5B2C24" strokeWidth="2.2" />
        <path
          d="M32 4 L39.8 19.8 L57.2 22.3 L44.6 34.6 L47.6 52 L32 43.8 L16.4 52 L19.4 34.6 L6.8 22.3 L24.2 19.8 Z"
          fill={earned ? '#FFD84D' : '#E5DCCB'}
          stroke="#5B2C24"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M32 9 L37.8 20.8 L49 22.5 L39.5 29"
          fill="none"
          stroke="#FFF7C2"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity={earned ? '0.9' : '0.4'}
        />
        <circle cx="26.5" cy="29" r="2.2" fill="#5B2C24" />
        <circle cx="37.5" cy="29" r="2.2" fill="#5B2C24" />
        <circle cx="22.5" cy="32" r="2" fill="#FF8A75" opacity="0.65" />
        <circle cx="41.5" cy="32" r="2" fill="#FF8A75" opacity="0.65" />
        <path d="M28.5 33 Q32 37.5 35.5 33" fill="#5B2C24" />
      </svg>
    </div>
  );
}

export const VictoryOverlay: React.FC<VictoryOverlayProps> = ({
  level,
  score,
  moves,
  bonks,
  hintsUsed,
  starsEarned,
  formattedSeconds,
  newBestAchieved,
  nextDifficultyLabel,
  onReplay,
  onNextLevel,
}) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const scoreDuration = 560;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const scoreProgress = Math.min(1, elapsed / scoreDuration);
      const eased = 1 - Math.pow(1 - scoreProgress, 3);
      setDisplayScore(Math.round(score * eased));

      if (elapsed < scoreDuration) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [score]);

  useEffect(() => {
    const timers: number[] = [];
    for (let s = 1 as 1 | 2 | 3; s <= starsEarned; s = (s + 1) as 1 | 2 | 3) {
      const delay = 140 + (s - 1) * 180;
      const starNum = s;
      timers.push(
        window.setTimeout(() => {
          sound.playStar(starNum);
        }, delay)
      );
    }
    return () => {
      for (const t of timers) window.clearTimeout(t);
    };
  }, [starsEarned]);

  const headline =
    bonks === 0 && hintsUsed === 0 ? 'Flawless Escape!' : `Level ${level} Cleared!`;
  const isFinalLevel = level >= TOTAL_LEVELS;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="victory-title"
      className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-[#EBF4FF]/86 rounded-3xl overflow-hidden animate-pop-in"
    >
      {/* Celebratory confetti burst */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            style={{
              left: piece.left,
              top: '14%',
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              ['--cx' as string]: piece.cx,
              ['--cr' as string]: piece.cr,
            }}
            className="absolute w-2.5 h-3.5 rounded-[3px] animate-confetti-fall shadow-[0_1px_0_rgba(91,44,36,0.18)]"
          />
        ))}
      </div>

      <div className="relative w-full max-w-[372px] mt-8 animate-victory-card-pop">
        {/* Twinkling corner sparkles */}
        {SPARKLES.map((sp, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            style={{ animationDelay: sp.delay }}
            className={`pointer-events-none absolute w-5 h-5 z-30 animate-sparkle-twinkle ${sp.className}`}
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
          </svg>
        ))}

        <div className="relative z-20 flex items-end justify-center gap-1 -mb-6 pointer-events-none">
          <TrophyStarSvg earned={starsEarned >= 1} delayMs={140} />
          <TrophyStarSvg earned={starsEarned >= 2} center delayMs={320} />
          <TrophyStarSvg earned={starsEarned >= 3} delayMs={500} />
        </div>

        <div className="relative bg-[#FFF9EE] border-[3px] border-[#DFB984] rounded-[26px] shadow-[inset_0_2px_0_rgba(255,255,255,0.85),0_8px_0_#C59B62,0_20px_42px_rgba(91,44,36,0.22)] pt-8 pb-5 px-5 text-center">
          <h2
            id="victory-title"
            className="font-display text-2xl sm:text-[28px] font-bold tracking-tight victory-title-stroke"
          >
            {headline}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-[#6B4E42] mt-1">
            {newBestAchieved
              ? 'New personal best score!'
              : `Ready for Level ${Math.min(TOTAL_LEVELS, level + 1)}?`}
          </p>

          <div className="grid grid-cols-3 gap-2 my-4">
            <div className="rounded-xl bg-[#E3FAF3] border-2 border-[#9AE7D2] py-2 px-1.5">
              <div className="text-[11px] font-semibold text-[#177E6B]">Score</div>
              <div className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#0F5D4E] mt-0.5">
                ★ {displayScore.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-[#FFF0E0] border-2 border-[#F4C69A] py-2 px-1.5">
              <div className="text-[11px] font-semibold text-[#A85328]">Moves</div>
              <div className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#9A3412] mt-0.5">
                {moves}
              </div>
            </div>
            <div className="rounded-xl bg-[#FFEAF0] border-2 border-[#F4B7C7] py-2 px-1.5">
              <div className="text-[11px] font-semibold text-[#9D3754]">Time</div>
              <div className="inline-flex items-center justify-center gap-1 font-mono tabular-nums text-base sm:text-lg font-bold text-[#831843] mt-0.5">
                <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{formattedSeconds}s</span>
              </div>
            </div>
          </div>

          {/* Explicit Next Level Progression Prompt (waits for player tap) */}
          {!isFinalLevel ? (
            <div className="flex items-center justify-center gap-2.5 py-2 px-3 rounded-2xl bg-[#FFF3DB] border border-[#E6CEAC] mb-4">
              <LevelBadge level={level} size="sm" />
              <ArrowRight className="w-4 h-4 text-[#C27832]" aria-hidden="true" />
              <LevelBadge level={level + 1} size="md" />
              <div className="text-left leading-tight">
                <div className="text-[11px] font-semibold text-[#7A5948]">Next Stage</div>
                <div className="text-xs font-bold text-[#5B2C24]">{nextDifficultyLabel}</div>
              </div>
            </div>
          ) : (
            <div className="text-xs font-bold text-[#0F5D4E] mb-4">
              All 2,000 Levels Mastered!
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[46px] rounded-xl border-2 border-[#DFB984] bg-[#FFF5E4] text-[#5B2C24] text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.8),0_3px_0_#C99F67] hover:bg-[#FCECD2] active:translate-y-0.5 active:shadow-none game-btn whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Replay</span>
            </button>

            {!isFinalLevel && (
              <button
                type="button"
                onClick={onNextLevel}
                className="flex-[1.45] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[46px] rounded-xl border-2 border-[#0E8A54] bg-gradient-to-b from-[#34DE8F] to-[#16A765] text-white text-sm font-bold shadow-[inset_0_2px_0_rgba(255,255,255,0.42),0_4px_0_#0D7A4A,0_8px_18px_rgba(23,167,102,0.28)] hover:from-[#42E699] hover:to-[#1BB670] active:translate-y-0.5 active:shadow-none game-btn animate-cta-breathe whitespace-nowrap cursor-pointer"
              >
                <span>Play Level {level + 1}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
