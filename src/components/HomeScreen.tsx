import React, { useState } from 'react';
import {
  Check,
  HelpCircle,
  LayoutGrid,
  Play,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Direction, SavedProgress } from '../types/game';
import {
  getDifficultyLabel,
  getGridSizeForLevel,
  TOTAL_LEVELS,
} from '../utils/puzzle';
import { sound } from '../utils/sound';
import { LevelBadge } from './LevelBadge';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeScreenProps {
  progress: SavedProgress;
  resumeLevel: number;
  onPlay: () => void;
  onOpenLevels: () => void;
  onOpenHelp: () => void;
  onToggleSound: () => void;
}

interface ShowcaseTile {
  dir: Direction;
  bg: string;
  border: string;
  shadow: string;
  bumpClass: string;
  label: string;
}

const SHOWCASE_TILES: ShowcaseTile[] = [
  {
    dir: 0,
    bg: 'bg-[#FFD166] hover:bg-[#FFC847]',
    border: 'border-[#DDA32B]',
    shadow: 'shadow-[inset_0_2px_0_rgba(255,255,255,0.55),0_4px_0_#C28816]',
    bumpClass: 'animate-bump-0',
    label: 'Dizzy up arrow',
  },
  {
    dir: 1,
    bg: 'bg-[#FF8A75] hover:bg-[#FF7860]',
    border: 'border-[#DC5A43]',
    shadow: 'shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_4px_0_#B9402B]',
    bumpClass: 'animate-bump-1',
    label: 'Cheeky right arrow',
  },
  {
    dir: 3,
    bg: 'bg-[#8CB4FF] hover:bg-[#77A5FF]',
    border: 'border-[#4B7EE3]',
    shadow: 'shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_4px_0_#315EC0]',
    bumpClass: 'animate-bump-3',
    label: 'Sly left arrow',
  },
  {
    dir: 2,
    bg: 'bg-[#6EE7B7] hover:bg-[#53DFA8]',
    border: 'border-[#2BB680]',
    shadow: 'shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_4px_0_#1B9163]',
    bumpClass: 'animate-bump-2',
    label: 'Goofy down arrow',
  },
];

function ShowcaseChevron({ dir }: { dir: Direction }) {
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

function ShowcaseFace({ dir }: { dir: Direction }) {
  const ink = '#1F2430';
  switch (dir) {
    case 0:
      return (
        <g transform="translate(0, 3.5)">
          <circle cx="16.5" cy="23" r="3.6" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="17.3" cy="22" r="1.6" fill={ink} />
          <circle cx="31.5" cy="23" r="3.6" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="30.7" cy="24" r="1.6" fill={ink} />
          <path d="M20.5 30.5 Q24 33.2 27.5 30.5" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 1:
      return (
        <g transform="translate(-3.5, 0)">
          <circle cx="16.5" cy="22.5" r="3.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.9" />
          <circle cx="17.6" cy="22.5" r="1.6" fill={ink} />
          <path d="M28.5 22.5 Q31.5 19.5 34.5 22.5" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18.5 29 Q24 33.2 29.5 29" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M23 30.8 C23 35.4 28.2 35.4 28.2 30.8 Z" fill="#C81E3A" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case 2:
      return (
        <g transform="translate(0, -3.5)">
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
        <g transform="translate(3.5, 0)">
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
        </g>
      );
  }
}

function InteractiveHeroBoard() {
  const [nudgedDir, setNudgedDir] = useState<Direction | null>(null);

  const triggerBoop = (dir: Direction) => {
    sound.playEscape(dir + 1, dir);
    setNudgedDir(dir);
    window.setTimeout(() => {
      setNudgedDir((prev) => (prev === dir ? null : prev));
    }, 260);
  };

  return (
    <div className="mx-auto w-[158px] h-[158px] rounded-[30px] border-[3px] border-[#DFB984] bg-gradient-to-b from-[#FFFDF7] to-[#F7E3BE] shadow-[0_7px_0_#C99F67,0_16px_30px_rgba(91,44,36,0.16)] p-2.5 grid grid-cols-2 gap-2">
      {SHOWCASE_TILES.map((tile) => (
        <div
          key={tile.dir}
          className="rounded-[15px] bg-[#ECE0CA] shadow-[inset_0_2px_4px_rgba(91,44,36,0.12)] p-0.5"
        >
          <button
            type="button"
            onClick={() => triggerBoop(tile.dir)}
            aria-label={tile.label}
            className={[
              'w-full h-full rounded-[13px] border-2 flex items-center justify-center transition-transform cursor-pointer active:translate-y-0.5 active:shadow-none',
              tile.bg,
              tile.border,
              tile.shadow,
              nudgedDir === tile.dir ? tile.bumpClass : '',
            ].join(' ')}
          >
            <svg viewBox="0 0 48 48" className="w-[82%] h-[82%] overflow-visible" aria-hidden="true">
              <ShowcaseChevron dir={tile.dir} />
              <ShowcaseFace dir={tile.dir} />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  resumeLevel,
  onPlay,
  onOpenLevels,
  onOpenHelp,
  onToggleSound,
}) => {
  const clearedCount = Object.keys(progress.records).length;
  const totalStars = Object.values(progress.records).reduce(
    (sum, rec) => sum + rec.stars,
    0
  );
  const gridSize = getGridSizeForLevel(resumeLevel);
  const difficulty = getDifficultyLabel(resumeLevel);
  const hasNextLocked = resumeLevel < TOTAL_LEVELS;

  return (
    <main className="w-full max-w-[460px] mx-auto flex flex-col gap-3.5 animate-panel-enter">
      {/* Unified Top Strip matching scoreboard proportions */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl border-2 border-[#DFB984] bg-[#FFF9ED] shadow-[0_3px_0_#C99F67]">
          <div className="inline-flex items-center gap-1 font-mono tabular-nums text-xs sm:text-sm font-bold text-[#3D2822]">
            <Trophy className="w-3.5 h-3.5 text-[#C27832]" aria-hidden="true" />
            <span>{(progress.totalScore ?? 0).toLocaleString()}</span>
          </div>
          <span className="h-4 w-px bg-[#E6CEAC]" aria-hidden="true" />
          <div className="inline-flex items-center gap-1 font-mono tabular-nums text-xs sm:text-sm font-bold text-[#3D2822]">
            <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#D97706]" aria-hidden="true" />
            <span>{totalStars}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={progress.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-[#FFF9ED] text-[#7A5948] shadow-[0_3px_0_#C99F67] hover:text-[#3D2822] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="How to play"
            className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-[#FFF9ED] text-[#7A5948] shadow-[0_3px_0_#C99F67] hover:text-[#3D2822] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Hero Tray */}
      <section className="relative bg-[#FFF9ED] border-[3px] border-[#DFB984] rounded-[30px] shadow-[0_9px_0_#C59B62,0_24px_50px_rgba(91,44,36,0.18)] px-5 sm:px-7 pt-6 pb-6 text-center">
        <InteractiveHeroBoard />

        <h1 className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight title-stroke mt-4 leading-none">
          Arrow Escape
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#7A5948] mt-1.5">
          Tap open lanes to free every block across 2,000 puzzles.
        </p>

        {/* Active Stage Journey Card */}
        <div className="mt-5 rounded-2xl border-2 border-[#E6CEAC] bg-gradient-to-b from-[#FFFDF9] to-[#FFF6E5] px-4 py-3.5 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.9)]">
          {/* Mini Icon Trail showing cleared -> active -> locked next */}
          <div className="flex items-center justify-center gap-2.5 pb-3 border-b border-[#EFE0C7]">
            {resumeLevel > 1 && (
              <>
                <div className="relative opacity-80">
                  <LevelBadge level={resumeLevel - 1} size="sm" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1DB976] border border-white text-white flex items-center justify-center">
                    <Check className="w-2.5 h-2.5" aria-hidden="true" />
                  </span>
                </div>
                <span className="h-0.5 w-5 rounded-full bg-[#1DB976]" aria-hidden="true" />
              </>
            )}

            <div className="relative">
              <LevelBadge level={resumeLevel} size="lg" />
            </div>

            {hasNextLocked && (
              <>
                <span className="h-0.5 w-5 rounded-full bg-[#DEC9A8]" aria-hidden="true" />
                <div className="opacity-85">
                  <LevelBadge level={resumeLevel + 1} size="sm" locked />
                </div>
              </>
            )}
          </div>

          {/* Stage Details Row */}
          <div className="mt-2.5 flex items-center justify-between gap-2 text-left">
            <div>
              <div className="font-display text-base font-bold text-[#3D2822] leading-tight">
                {difficulty}
              </div>
              <div className="text-xs font-semibold text-[#7A5948] tabular-nums">
                {gridSize}×{gridSize} Board
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl bg-[#E3FAF3] border border-[#9AE7D2] font-mono tabular-nums text-xs font-bold text-[#0F5D4E]">
                {clearedCount} / {TOTAL_LEVELS}
              </span>
            </div>
          </div>
        </div>

        {/* Big Glossy Play Action */}
        <button
          type="button"
          onClick={onPlay}
          className="mt-5 w-full min-h-[58px] px-5 py-3 rounded-2xl border-2 border-[#0E8A54] bg-gradient-to-b from-[#34DE8F] to-[#16A765] text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.42),0_5px_0_#0D7A4A,0_12px_24px_rgba(23,167,102,0.28)] hover:from-[#42E699] hover:to-[#1BB670] active:translate-y-0.5 active:shadow-[0_2px_0_#0D7A4A] transition-all flex items-center justify-center gap-3 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-white/22 flex items-center justify-center shrink-0">
            <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-bold tracking-wide">
            {clearedCount > 0 ? 'Continue' : 'Play'}
          </span>
          <LevelBadge level={resumeLevel} size="sm" />
        </button>

        {/* Bottom Dock on Home Screen: Levels + How to Play */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenLevels}
            className="min-h-[46px] px-3 py-2.5 rounded-xl border-2 border-[#D69819] bg-gradient-to-b from-[#FFE685] to-[#FFCD45] text-[#5B2C24] text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.55),0_3px_0_#C2850F] hover:from-[#FFEC9E] hover:to-[#FFD55E] active:translate-y-0.5 active:shadow-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            <span>Levels</span>
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            className="min-h-[46px] px-3 py-2.5 rounded-xl border-2 border-[#99A6E6] bg-gradient-to-b from-[#F5F7FF] to-[#E5E9FF] text-[#3B4478] text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.75),0_3px_0_#8896D8] hover:from-[#FFFFFF] hover:to-[#ECEFFF] active:translate-y-0.5 active:shadow-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>Guide</span>
          </button>
        </div>
      </section>
    </main>
  );
};
