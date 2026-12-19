import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Star, Unlock, X } from 'lucide-react';
import { SavedProgress } from '../types/game';
import { getDifficultyLabel, getGridSizeForLevel, TOTAL_LEVELS } from '../utils/puzzle';
import {
  getTierForLevel,
  LEVEL_TIERS,
  LevelBadge,
  TierCrestIcon,
} from './LevelBadge';

interface LevelSelectModalProps {
  isOpen: boolean;
  currentLevel: number;
  progress: SavedProgress;
  onSelectLevel: (level: number) => void;
  onClose: () => void;
}

const PAGE_SIZE = 50;
const TOTAL_PAGES = Math.ceil(TOTAL_LEVELS / PAGE_SIZE);

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  isOpen,
  currentLevel,
  progress,
  onSelectLevel,
  onClose,
}) => {
  const [page, setPage] = useState(() => Math.floor((currentLevel - 1) / PAGE_SIZE));
  const [jumpInput, setJumpInput] = useState('');
  const [lockNotice, setLockNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPage(Math.floor((currentLevel - 1) / PAGE_SIZE));
      setJumpInput('');
      setLockNotice(null);
    }
  }, [isOpen, currentLevel]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const startLv = page * PAGE_SIZE + 1;
  const endLv = Math.min(TOTAL_LEVELS, startLv + PAGE_SIZE - 1);
  const levels = Array.from({ length: endLv - startLv + 1 }, (_, idx) => startLv + idx);
  const clearedCount = Object.keys(progress.records).length;
  const highestUnlocked = Math.max(1, progress.highestUnlocked);
  const activeTier = getTierForLevel(startLv);
  const isActiveTierLocked = highestUnlocked < activeTier.minLevel;

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(jumpInput, 10);
    if (Number.isNaN(parsed) || parsed < 1 || parsed > TOTAL_LEVELS) return;

    if (parsed > highestUnlocked) {
      setPage(Math.floor((parsed - 1) / PAGE_SIZE));
      setLockNotice(`Clear Level ${highestUnlocked} first to unlock ahead`);
      return;
    }

    setLockNotice(null);
    onSelectLevel(parsed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2822]/45 backdrop-blur-[3px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-select-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FFF9ED] border-[3px] border-[#DFB984] rounded-3xl shadow-[0_8px_0_#C59B62,0_20px_40px_rgba(61,40,34,0.22)] p-5 sm:p-6 animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#EAD6B8]">
          <div>
            <h2 id="level-select-title" className="font-display text-2xl font-bold text-[#3D2822]">
              2,000 Levels
            </h2>
            <p className="flex items-center gap-2 text-xs sm:text-sm text-[#7A5948] mt-0.5 tabular-nums">
              <span className="inline-flex items-center gap-1 font-semibold text-[#0F5D4E]">
                <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                {highestUnlocked.toLocaleString()} / {TOTAL_LEVELS.toLocaleString()}
              </span>
              <span aria-hidden="true">·</span>
              <span>Cleared {clearedCount.toLocaleString()}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close level selector"
            className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-white text-[#7A5948] hover:text-[#3D2822] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Icon-Form Tier Chapter Selector (replaces native dropdown) */}
        <div
          className="grid grid-cols-7 gap-1.5 mt-3.5"
          role="tablist"
          aria-label="Difficulty chapter icons"
        >
          {LEVEL_TIERS.map((tier) => {
            const tierStartPage = Math.floor((tier.minLevel - 1) / PAGE_SIZE);
            const isTierLocked = highestUnlocked < tier.minLevel;
            const isSelected = activeTier.id === tier.id;

            return (
              <button
                key={tier.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`${tier.label} levels ${tier.minLevel} to ${tier.maxLevel}${isTierLocked ? ' (locked)' : ''}`}
                title={`${tier.label} (${tier.minLevel}–${tier.maxLevel})`}
                onClick={() => {
                  setPage(tierStartPage);
                  setLockNotice(null);
                }}
                className={[
                  'relative flex flex-col items-center justify-center min-h-[44px] rounded-xl border-2 p-1 transition-all cursor-pointer',
                  isSelected
                    ? 'bg-[#FFEFC9] border-[#C98A2B] shadow-[0_2px_0_#C98A2B] -translate-y-0.5'
                    : isTierLocked
                    ? 'bg-[#F6EDE0] border-[#E3D3BA] opacity-85 hover:opacity-100'
                    : 'bg-white border-[#EAD6B8] hover:border-[#C99F67]',
                ].join(' ')}
              >
                <TierCrestIcon tier={tier} locked={isTierLocked} />
              </button>
            );
          })}
        </div>

        {/* Page Navigation & Quick Jump */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => {
                setPage((p) => Math.max(0, p - 1));
                setLockNotice(null);
              }}
              aria-label="Previous 50 levels"
              className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-white text-[#3D2822] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="h-10 px-2.5 rounded-xl border-2 border-[#EAD6B8] bg-white inline-flex items-center gap-2">
              <TierCrestIcon tier={activeTier} locked={isActiveTierLocked} />
              <div className="flex flex-col leading-tight">
                <span className="font-mono tabular-nums text-xs font-bold text-[#3D2822]">
                  {startLv}–{endLv}
                </span>
                <span className="text-[10px] font-semibold text-[#7A5948]">
                  {activeTier.label}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={page >= TOTAL_PAGES - 1}
              onClick={() => {
                setPage((p) => Math.min(TOTAL_PAGES - 1, p + 1));
                setLockNotice(null);
              }}
              aria-label="Next 50 levels"
              className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-white text-[#3D2822] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleJump} className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={TOTAL_LEVELS}
              value={jumpInput}
              onChange={(e) => {
                setJumpInput(e.target.value);
                if (lockNotice) setLockNotice(null);
              }}
              placeholder={`1–${highestUnlocked}`}
              aria-label="Jump to level number"
              className="w-20 h-10 px-2.5 rounded-xl border-2 border-[#DFB984] bg-white font-mono text-xs text-[#3D2822] placeholder:text-[#A98E79]"
            />
            <button
              type="submit"
              className="h-10 px-3 rounded-xl bg-[#1DB976] text-white text-xs font-bold shadow-[0_2px_0_#0E8A54] hover:bg-[#17A766] cursor-pointer whitespace-nowrap"
            >
              Go
            </button>
          </form>
        </div>

        {lockNotice && (
          <p className="mt-2 text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{lockNotice}</span>
          </p>
        )}

        {/* 50-Level Grid */}
        <div className="grid grid-cols-5 gap-2 mt-3 max-h-[46vh] overflow-y-auto pr-1">
          {levels.map((lv) => {
            const record = progress.records[lv];
            const isUnlocked = lv <= highestUnlocked;
            const isCurrent = lv === currentLevel;
            const grid = getGridSizeForLevel(lv);
            const tier = getDifficultyLabel(lv);

            if (!isUnlocked) {
              return (
                <button
                  key={lv}
                  type="button"
                  disabled
                  aria-disabled="true"
                  aria-label={`Level ${lv}, locked. Complete Level ${lv - 1} to unlock.`}
                  className="flex flex-col items-center justify-between gap-1 rounded-xl border-2 border-[#E7DCC9] bg-[#F7EFE1] text-[#8E7A65] p-2 min-h-[82px] cursor-not-allowed opacity-90"
                >
                  <LevelBadge level={lv} size="sm" locked />

                  <span className="text-[11px] font-mono tabular-nums font-bold text-[#7C6855]">
                    {lv}
                  </span>

                  <Lock className="w-2.5 h-2.5 text-[#A4907B]" aria-hidden="true" />
                </button>
              );
            }

            return (
              <button
                key={lv}
                type="button"
                onClick={() => {
                  onSelectLevel(lv);
                  onClose();
                }}
                aria-label={`Level ${lv}, ${grid} by ${grid} ${tier}${record ? `, ${record.stars} stars` : ''}`}
                className={[
                  'flex flex-col items-center justify-between gap-1 rounded-xl border-2 p-2 min-h-[82px] transition-all duration-150 cursor-pointer',
                  isCurrent
                    ? 'bg-[#0D9488] text-white border-[#0F766E] shadow-[0_2px_0_#115E59]'
                    : record
                    ? 'bg-[#E3FAF3] text-[#0F5D4E] border-[#9AE7D2] hover:-translate-y-0.5'
                    : 'bg-white text-[#3D2822] border-[#E7D3B3] hover:border-[#C99F67] hover:-translate-y-0.5',
                ].join(' ')}
              >
                <LevelBadge level={lv} size="sm" />

                <span
                  className={[
                    'text-[10px] font-mono tabular-nums',
                    isCurrent ? 'text-white/80' : 'text-[#7A5948]',
                  ].join(' ')}
                >
                  {grid}×{grid}
                </span>

                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={[
                        'w-2.5 h-2.5',
                        record && s <= record.stars
                          ? 'fill-[#F59E0B] text-[#D97706]'
                          : isCurrent
                          ? 'text-white/35'
                          : 'text-[#DFD2BE]',
                      ].join(' ')}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2822]/45 backdrop-blur-[3px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FFF9ED] border-[3px] border-[#DFB984] rounded-3xl shadow-[0_8px_0_#C59B62,0_20px_40px_rgba(61,40,34,0.22)] p-6 animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-[#EAD6B8]">
          <h2 id="how-to-play-title" className="font-display text-2xl font-bold text-[#3D2822]">
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-white text-[#7A5948] hover:text-[#3D2822] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ol className="mt-4 space-y-3.5 text-sm text-[#5B4236] leading-relaxed">
          <li>
            <span className="font-display font-bold text-[#3D2822]">01. Clear open lanes.</span>{' '}
            Tap an arrow whose forward path is completely unobstructed so it slides off the board.
          </li>
          <li>
            <span className="font-display font-bold text-[#3D2822]">02. 3 tries &amp; 2 hints per level.</span>{' '}
            Every level starts fresh with 3 hearts and 2 hints. Three blocked bonks end the run so you can retry!
          </li>
          <li>
            <span className="font-display font-bold text-[#3D2822]">03. Unlock 2,000 levels.</span>{' '}
            Clear each puzzle to unlock the next, earning up to 3 trophy stars for zero bonks and zero hints.
          </li>
        </ol>

        <div className="mt-5 pt-4 border-t border-[#EAD6B8] flex items-center justify-between gap-2 text-xs text-[#7A5948]">
          <span>Shortcuts: H Hint · Z Undo · R Retry</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1DB976] text-white font-bold shadow-[0_2px_0_#0E8A54] hover:bg-[#17A766] cursor-pointer whitespace-nowrap"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
