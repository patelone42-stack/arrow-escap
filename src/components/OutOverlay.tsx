import React from 'react';
import { LayoutGrid, RotateCcw, Timer } from 'lucide-react';
import { MAX_BONKS } from '../types/game';

interface OutOverlayProps {
  level: number;
  score: number;
  cleared: number;
  totalArrows: number;
  formattedSeconds: string;
  onRetry: () => void;
  onOpenLevels: () => void;
}

function DizzyArrowMascot() {
  return (
    <div className="relative flex flex-col items-center animate-mascot-wobble">
      <svg viewBox="0 0 80 80" className="w-20 h-20 drop-shadow-[0_4px_0_rgba(91,44,36,0.22)]" aria-hidden="true">
        <rect
          x="10"
          y="10"
          width="60"
          height="60"
          rx="18"
          fill="#FF8A75"
          stroke="#5B2C24"
          strokeWidth="3.2"
        />
        <path
          d="M17 18 H63"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.45"
        />
        {/* X-eyes */}
        <path
          d="M24 31 L32 39 M32 31 L24 39"
          stroke="#1F2430"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M48 31 L56 39 M56 31 L48 39"
          stroke="#1F2430"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        {/* Surprised goofy mouth */}
        <ellipse cx="40" cy="51" rx="6.5" ry="4.5" fill="#1F2430" />
        {/* Little sweat drop */}
        <path
          d="M61 20 C65 26 65 30 61 30 C57 30 57 26 61 20 Z"
          fill="#93C5FD"
          stroke="#1F2430"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
}

export const OutOverlay: React.FC<OutOverlayProps> = ({
  level,
  score,
  cleared,
  totalArrows,
  formattedSeconds,
  onRetry,
  onOpenLevels,
}) => {
  return (
    <div
      role="alertdialog"
      aria-modal="false"
      aria-labelledby="out-overlay-title"
      className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-[#FFEAF0]/82 rounded-3xl animate-pop-in"
    >
      <div className="relative w-full max-w-[355px] mt-5">
        <div className="relative z-20 flex justify-center -mb-8 pointer-events-none">
          <DizzyArrowMascot />
        </div>

        <div className="relative bg-[#FFF9EE] border-[3px] border-[#DFB984] rounded-[26px] shadow-[0_8px_0_#C59B62,0_20px_38px_rgba(91,44,36,0.22)] pt-10 pb-5 px-5 text-center">
          <h2
            id="out-overlay-title"
            className="font-display text-2xl sm:text-[28px] font-bold tracking-tight victory-title-stroke"
          >
            Out!
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#9F1239] mt-1">
            {MAX_BONKS} bonks on Level {level} — give it another try!
          </p>

          <div className="grid grid-cols-3 gap-2 my-4">
            <div className="rounded-xl bg-[#E3FAF3] border-2 border-[#9AE7D2] py-2 px-1.5">
              <div className="text-[11px] font-semibold text-[#177E6B]">Cleared</div>
              <div className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#0F5D4E] mt-0.5">
                {cleared}/{totalArrows}
              </div>
            </div>
            <div className="rounded-xl bg-[#FFF0E0] border-2 border-[#F4C69A] py-2 px-1.5">
              <div className="text-[11px] font-semibold text-[#A85328]">Score</div>
              <div className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#9A3412] mt-0.5">
                {score.toLocaleString()}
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

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenLevels}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[46px] rounded-xl border-2 border-[#DFB984] bg-[#FFF5E4] text-[#5B2C24] text-sm font-bold shadow-[0_3px_0_#C99F67] hover:bg-[#FCECD2] active:translate-y-0.5 active:shadow-none game-btn whitespace-nowrap cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              <span>Levels</span>
            </button>

            <button
              type="button"
              onClick={onRetry}
              className="flex-[1.45] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[46px] rounded-xl border-2 border-[#D69819] bg-gradient-to-b from-[#FFE685] to-[#FFCD45] text-[#5B2C24] text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.6),0_3px_0_#C2850F] hover:from-[#FFEC9E] hover:to-[#FFD55E] active:translate-y-0.5 active:shadow-none game-btn whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retry Level</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
