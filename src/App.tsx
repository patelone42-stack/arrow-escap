import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EscapeTrail, GameBoard } from './components/GameBoard';
import { HomeScreen } from './components/HomeScreen';
import { LevelBadge } from './components/LevelBadge';
import { HowToPlayModal, LevelSelectModal } from './components/Modals';
import { OutOverlay } from './components/OutOverlay';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ScoreboardPanel, ScoreDeltaEvent } from './components/ScoreboardPanel';
import { SplashScreen } from './components/SplashScreen';
import { VictoryOverlay } from './components/VictoryOverlay';
import {
  ArrowItem,
  Direction,
  GameState,
  MAX_BONKS,
  MAX_HINTS,
  SavedProgress,
} from './types/game';
import {
  calculateStars,
  DIRECTION_META,
  findHintArrow,
  findNearestBlocker,
  generatePuzzle,
  getDifficultyLabel,
  getEscapeLaneCells,
  getGridSizeForLevel,
  TOTAL_LEVELS,
} from './utils/puzzle';
import { requestWebFullscreen } from './utils/nativeShell';
import { sound } from './utils/sound';
import {
  hydrateProgressFromNative,
  loadProgressSync,
  mergeProgress,
  saveProgressPermanent,
} from './utils/storage';

interface HistorySnapshot {
  arrows: ArrowItem[];
  score: number;
  streak: number;
}

interface InlineNote {
  text: string;
  tone: 'bonk' | 'hint' | 'neutral';
}

function LogoArrowIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 drop-shadow-[0_2px_0_rgba(91,44,36,0.22)]" aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="13" fill="#FFF7E2" stroke="#DFB984" strokeWidth="2.4" />
      <g transform="rotate(40 24 24)">
        <path
          d="M24 7 L36 20 H29 V37 C29 38.8 27.6 40 25.8 40 H22.2 C20.4 40 19 38.8 19 37 V20 H12 Z"
          fill="#FFD84D"
          stroke="#5B2C24"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="22.5" r="1.6" fill="#5B2C24" />
        <circle cx="27" cy="22.5" r="1.6" fill="#5B2C24" />
        <path
          d="M21.5 26 Q24 28.8 26.5 26"
          fill="none"
          stroke="#5B2C24"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export default function App() {
  const [initialProgress] = useState<SavedProgress>(() => loadProgressSync());
  const [progress, setProgress] = useState<SavedProgress>(initialProgress);
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [screen, setScreen] = useState<'HOME' | 'PLAY'>('HOME');
  const [level, setLevel] = useState<number>(initialProgress.highestUnlocked);
  const [shuffleSalt, setShuffleSalt] = useState<number>(0);
  const [boardKey, setBoardKey] = useState<number>(1);

  const [puzzle, setPuzzle] = useState(() =>
    generatePuzzle(initialProgress.highestUnlocked, 0)
  );
  const [arrows, setArrows] = useState<ArrowItem[]>(() => puzzle.arrows);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [bonks, setBonks] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [scoreDelta, setScoreDelta] = useState<ScoreDeltaEvent | null>(null);
  const [gameState, setGameState] = useState<GameState>('PLAYING');
  const [startTimeMs, setStartTimeMs] = useState<number>(() => Date.now());
  const [finalElapsedMs, setFinalElapsedMs] = useState<number>(0);
  const [newBestAchieved, setNewBestAchieved] = useState<boolean>(false);
  const [transitionTargetLevel, setTransitionTargetLevel] = useState<number | null>(null);

  const [bonkedId, setBonkedId] = useState<number | null>(null);
  const [blockerId, setBlockerId] = useState<number | null>(null);
  const [blockerImpactDir, setBlockerImpactDir] = useState<Direction | null>(null);
  const [hintArrowId, setHintArrowId] = useState<number | null>(null);
  const [escapeTrails, setEscapeTrails] = useState<EscapeTrail[]>([]);
  const [note, setNote] = useState<InlineNote | null>(null);

  const [isLevelModalOpen, setIsLevelModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  const bonkTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const noteTimerRef = useRef<number | null>(null);
  const trailCounterRef = useRef<number>(0);
  const deltaCounterRef = useRef<number>(0);
  const trailTimersRef = useRef<Set<number>>(new Set());
  const escapingIdsRef = useRef<Set<number>>(new Set());
  const lastActionRef = useRef<{ [key: string]: number }>({});

  const canRunAction = useCallback((key: string, cooldownMs = 150) => {
    const now = performance.now();
    const last = lastActionRef.current[key] ?? 0;
    if (now - last < cooldownMs) return false;
    lastActionRef.current[key] = now;
    return true;
  }, []);

  const clearAllTimers = useCallback(() => {
    if (bonkTimerRef.current !== null) {
      window.clearTimeout(bonkTimerRef.current);
      bonkTimerRef.current = null;
    }
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (noteTimerRef.current !== null) {
      window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = null;
    }
    trailTimersRef.current.forEach((t) => window.clearTimeout(t));
    trailTimersRef.current.clear();
  }, []);

  const spawnTrail = useCallback((trail: EscapeTrail, durationMs = 380) => {
    setEscapeTrails((prev) => [...prev.slice(-10), trail]);
    const id = window.setTimeout(() => {
      trailTimersRef.current.delete(id);
      setEscapeTrails((prev) => prev.filter((item) => item.id !== trail.id));
    }, durationMs);
    trailTimersRef.current.add(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void hydrateProgressFromNative().then((nativeSaved) => {
      if (cancelled || !nativeSaved) return;
      setProgress((prev) => mergeProgress(prev, nativeSaved));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    sound.setEnabled(progress.soundEnabled);
    void saveProgressPermanent(progress);
  }, [progress]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const showTimedNote = useCallback((nextNote: InlineNote, durationMs = 2200) => {
    if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
    setNote(nextNote);
    noteTimerRef.current = window.setTimeout(() => {
      setNote(null);
      noteTimerRef.current = null;
    }, durationMs);
  }, []);

  const triggerScoreDelta = useCallback((amount: number) => {
    const id = ++deltaCounterRef.current;
    setScoreDelta({ id, amount });
  }, []);

  const startLevel = useCallback(
    (targetLevel: number, nextSalt = 0) => {
      const clampedLevel = Math.max(1, Math.min(TOTAL_LEVELS, targetLevel));
      clearAllTimers();
      escapingIdsRef.current.clear();

      const nextPuzzle = generatePuzzle(clampedLevel, nextSalt);
      const now = Date.now();
      setTransitionTargetLevel(null);
      setLevel(clampedLevel);
      setShuffleSalt(nextSalt);
      setBoardKey((k) => k + 1);
      setPuzzle(nextPuzzle);
      setArrows(nextPuzzle.arrows);
      setHistory([]);
      setMoves(0);
      setBonks(0);
      setHintsUsed(0);
      setStreak(0);
      setScore(0);
      setScoreDelta(null);
      setStartTimeMs(now);
      setFinalElapsedMs(0);
      setNewBestAchieved(false);
      setBonkedId(null);
      setBlockerId(null);
      setBlockerImpactDir(null);
      setHintArrowId(null);
      setEscapeTrails([]);
      setNote(null);
      setGameState('PLAYING');
    },
    [clearAllTimers]
  );

  const arrowsLeft = useMemo(() => arrows.filter((a) => a.alive).length, [arrows]);
  const hintsLeft = Math.max(0, MAX_HINTS - hintsUsed);
  const livesLeft = Math.max(0, MAX_BONKS - bonks);

  const handleTapArrow = useCallback(
    (tapped: ArrowItem) => {
      if (gameState !== 'PLAYING' || transitionTargetLevel !== null || !tapped.alive) return;
      // Prevent accidental double taps on the same arrow before React commits
      if (escapingIdsRef.current.has(tapped.id)) return;

      const blocker = findNearestBlocker(tapped, arrows);
      if (blocker) {
        const nextBonks = bonks + 1;
        const nextMoves = moves + 1;
        const nextScore = Math.max(0, score - 30);

        setMoves(nextMoves);
        setBonks(nextBonks);
        setStreak(0);
        if (score > 0) {
          setScore(nextScore);
          triggerScoreDelta(nextScore - score);
        }
        setBonkedId(tapped.id);
        setBlockerId(blocker.id);
        setBlockerImpactDir(tapped.d);

        const trailId = ++trailCounterRef.current;
        spawnTrail(
          {
            id: trailId,
            originX: tapped.x,
            originY: tapped.y,
            dir: tapped.d,
            cells: [],
            kind: 'bonk',
          },
          380
        );

        if (bonkTimerRef.current !== null) {
          window.clearTimeout(bonkTimerRef.current);
        }
        bonkTimerRef.current = window.setTimeout(() => {
          setBonkedId(null);
          setBlockerId(null);
          setBlockerImpactDir(null);
          bonkTimerRef.current = null;
        }, 360);

        if (nextBonks >= MAX_BONKS) {
          const finalTime = Math.max(0, Date.now() - startTimeMs);
          sound.playBonk();
          sound.playGameOver();
          setFinalElapsedMs(finalTime);
          setHintArrowId(null);
          setGameState('OUT');
          showTimedNote(
            {
              text: `${MAX_BONKS} bonks — Out! Tap Retry to play Level ${level} again.`,
              tone: 'bonk',
            },
            3000
          );
          return;
        }

        sound.playBonk();
        const remainingTries = MAX_BONKS - nextBonks;
        showTimedNote({
          text: `Blocked at Row ${blocker.y + 1}, Col ${blocker.x + 1} · ${remainingTries} ${
            remainingTries === 1 ? 'try' : 'tries'
          } left`,
          tone: 'bonk',
        });
        return;
      }

      escapingIdsRef.current.add(tapped.id);

      const trailId = ++trailCounterRef.current;
      spawnTrail(
        {
          id: trailId,
          originX: tapped.x,
          originY: tapped.y,
          dir: tapped.d,
          cells: getEscapeLaneCells(tapped, puzzle.gridSize),
          kind: 'escape',
        },
        410
      );

      const nextArrows = arrows.map((a) =>
        a.id === tapped.id ? { ...a, alive: false } : a
      );
      const nextMoves = moves + 1;
      const nextStreak = streak + 1;
      const movePoints = 100 + streak * 25;
      const remaining = nextArrows.filter((a) => a.alive).length;

      setHistory((prev) => [...prev, { arrows, score, streak }]);
      setArrows(nextArrows);
      setMoves(nextMoves);
      setStreak(nextStreak);
      setHintArrowId(null);
      setBonkedId(null);
      setBlockerId(null);
      setBlockerImpactDir(null);
      setNote(null);

      if (remaining === 0) {
        const finalTimeMs = Math.max(0, Date.now() - startTimeMs);
        const elapsedSec = finalTimeMs / 1000;
        const clearBonus =
          (bonks === 0 && hintsUsed === 0 ? 300 : 120) +
          Math.max(0, Math.round(240 - elapsedSec * 4));
        const totalDelta = movePoints + clearBonus;
        const finalScore = score + totalDelta;
        const starsEarned = calculateStars(bonks, hintsUsed);

        sound.playVictory();
        setScore(finalScore);
        triggerScoreDelta(totalDelta);
        setFinalElapsedMs(finalTimeMs);
        setGameState('ROUND_SUMMARY');

        setProgress((prev) => {
          const existing = prev.records[level];
          const prevBestScore = existing?.bestScore ?? 0;
          const isBetterScore = finalScore > prevBestScore;
          const isBetterStars = !existing || starsEarned > existing.stars;
          if (isBetterScore || isBetterStars) {
            setNewBestAchieved(true);
          }
          return {
            ...prev,
            highestUnlocked: Math.min(TOTAL_LEVELS, Math.max(prev.highestUnlocked, level + 1)),
            totalScore: (prev.totalScore ?? 0) + finalScore,
            records: {
              ...prev.records,
              [level]: {
                bestMoves: existing ? Math.min(existing.bestMoves, nextMoves) : nextMoves,
                bestScore: Math.max(prevBestScore, finalScore),
                stars: existing
                  ? (Math.max(existing.stars, starsEarned) as 1 | 2 | 3)
                  : starsEarned,
                bestTimeMs: existing ? Math.min(existing.bestTimeMs, finalTimeMs) : finalTimeMs,
              },
            },
          };
        });
      } else {
        sound.playEscape(nextStreak, tapped.d);
        setScore((prev) => prev + movePoints);
        triggerScoreDelta(movePoints);
      }
    },
    [
      arrows,
      bonks,
      gameState,
      hintsUsed,
      level,
      moves,
      puzzle.gridSize,
      score,
      showTimedNote,
      spawnTrail,
      startTimeMs,
      streak,
      transitionTargetLevel,
      triggerScoreDelta,
    ]
  );

  const handleUndo = useCallback(() => {
    if (gameState !== 'PLAYING' || transitionTargetLevel !== null || history.length === 0) return;
    if (!canRunAction('undo', 120)) return;
    sound.playUndo();
    const previous = history[history.length - 1];
    // Re-enable tapping on any restored arrow
    for (const a of previous.arrows) {
      if (a.alive) {
        escapingIdsRef.current.delete(a.id);
      }
    }
    if (bonkTimerRef.current !== null) {
      window.clearTimeout(bonkTimerRef.current);
      bonkTimerRef.current = null;
    }
    setArrows(previous.arrows);
    setScore(previous.score);
    setStreak(previous.streak);
    setHistory((prev) => prev.slice(0, -1));
    setBonkedId(null);
    setBlockerId(null);
    setBlockerImpactDir(null);
    setHintArrowId(null);
    setNote(null);
  }, [canRunAction, gameState, history, transitionTargetLevel]);

  const handleHint = useCallback(() => {
    if (gameState !== 'PLAYING' || transitionTargetLevel !== null) return;
    if (!canRunAction('hint', 180)) return;

    const target = findHintArrow(arrows);
    if (!target) {
      showTimedNote({ text: 'No open path found. Try Undo or Retry.', tone: 'bonk' });
      return;
    }

    // Re-tapping hint while the exact same arrow is already highlighted does not consume another hint
    const alreadyShowingSame = hintArrowId === target.id;
    if (!alreadyShowingSame && hintsUsed >= MAX_HINTS) {
      sound.playBonk();
      showTimedNote({
        text: `No hints left for Level ${level} (${MAX_HINTS} max per level).`,
        tone: 'bonk',
      });
      return;
    }

    sound.playHint();
    const nextUsed = alreadyShowingSame ? hintsUsed : hintsUsed + 1;
    if (!alreadyShowingSame) {
      setHintsUsed(nextUsed);
    }
    setHintArrowId(target.id);
    const meta = DIRECTION_META[target.d];
    const remainingHints = MAX_HINTS - nextUsed;
    showTimedNote(
      {
        text: `Try ${meta.name.toLowerCase()} arrow at Row ${target.y + 1}, Col ${target.x + 1} · ${remainingHints} ${
          remainingHints === 1 ? 'hint' : 'hints'
        } left`,
        tone: 'hint',
      },
      3000
    );
  }, [arrows, canRunAction, gameState, hintArrowId, hintsUsed, level, showTimedNote, transitionTargetLevel]);

  const handleRetry = useCallback(() => {
    if (!canRunAction('retry', 220)) return;
    sound.playLevelStart();
    startLevel(level, shuffleSalt);
  }, [canRunAction, level, shuffleSalt, startLevel]);

  const handleShuffleNew = useCallback(() => {
    if (!canRunAction('shuffle', 240)) return;
    sound.playShuffle();
    startLevel(level, shuffleSalt + 1);
  }, [canRunAction, level, shuffleSalt, startLevel]);

  const handleNextLevel = useCallback(() => {
    if (gameState !== 'ROUND_SUMMARY' || transitionTargetLevel !== null || level >= TOTAL_LEVELS) {
      return;
    }
    if (!canRunAction('next', 320)) return;
    const nextLv = level + 1;
    sound.playLevelStart();
    setTransitionTargetLevel(nextLv);
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      startLevel(nextLv, 0);
    }, 380);
  }, [canRunAction, gameState, level, startLevel, transitionTargetLevel]);

  const handleStartFromHome = useCallback(() => {
    if (!canRunAction('play', 250)) return;
    requestWebFullscreen();
    sound.playLevelStart();
    startLevel(progress.highestUnlocked, 0);
    setScreen('PLAY');
  }, [canRunAction, progress.highestUnlocked, startLevel]);

  const screenRef = useRef(screen);
  const levelModalRef = useRef(isLevelModalOpen);
  const helpModalRef = useRef(isHelpModalOpen);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    levelModalRef.current = isLevelModalOpen;
  }, [isLevelModalOpen]);

  useEffect(() => {
    helpModalRef.current = isHelpModalOpen;
  }, [isHelpModalOpen]);

  useEffect(() => {
    if (screen === 'PLAY') {
      if (window.history.state?.arrowView !== 'PLAY') {
        window.history.pushState({ arrowView: 'PLAY' }, '');
      }
    }
  }, [screen]);

  useEffect(() => {
    if (isLevelModalOpen || isHelpModalOpen) {
      if (window.history.state?.arrowModal !== true) {
        window.history.pushState({ arrowView: screenRef.current, arrowModal: true }, '');
      }
    }
  }, [isLevelModalOpen, isHelpModalOpen]);

  useEffect(() => {
    const onPopState = () => {
      if (levelModalRef.current) {
        sound.playTap();
        setIsLevelModalOpen(false);
        return;
      }
      if (helpModalRef.current) {
        sound.playTap();
        setIsHelpModalOpen(false);
        return;
      }
      if (screenRef.current === 'PLAY') {
        sound.playTap();
        clearAllTimers();
        setTransitionTargetLevel(null);
        setScreen('HOME');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [clearAllTimers]);

  const handleGoHome = useCallback(() => {
    if (!canRunAction('home', 200)) return;
    sound.playTap();
    clearAllTimers();
    setTransitionTargetLevel(null);
    setScreen('HOME');
    if (window.history.state?.arrowView === 'PLAY' && !window.history.state?.arrowModal) {
      window.history.replaceState({ arrowView: 'HOME' }, '');
    }
  }, [canRunAction, clearAllTimers]);

  const handleOpenLevels = useCallback(() => {
    sound.playTap();
    setIsLevelModalOpen(true);
  }, []);

  const handleOpenHelp = useCallback(() => {
    sound.playTap();
    setIsHelpModalOpen(true);
  }, []);

  const toggleSound = useCallback(() => {
    setProgress((prev) => {
      const nextEnabled = !prev.soundEnabled;
      sound.setEnabled(nextEnabled);
      if (nextEnabled) {
        sound.playTap();
      }
      return { ...prev, soundEnabled: nextEnabled };
    });
  }, []);

  const handleSelectLevel = useCallback(
    (lv: number) => {
      if (lv <= progress.highestUnlocked) {
        requestWebFullscreen();
        sound.playLevelStart();
        startLevel(lv, 0);
        setScreen('PLAY');
      }
    },
    [progress.highestUnlocked, startLevel]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'PLAY' || isLevelModalOpen || isHelpModalOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toLowerCase();
      if (gameState === 'ROUND_SUMMARY' && key === 'enter') {
        e.preventDefault();
        handleNextLevel();
        return;
      }
      if (gameState === 'OUT' && key === 'enter') {
        e.preventDefault();
        handleRetry();
        return;
      }
      if (key === 'h') {
        e.preventDefault();
        handleHint();
      } else if (key === 'z' || key === 'u') {
        e.preventDefault();
        handleUndo();
      } else if (key === 'r') {
        e.preventDefault();
        handleRetry();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, gameState, handleHint, handleNextLevel, handleRetry, handleUndo, isHelpModalOpen, isLevelModalOpen]);

  const currentRecord = progress.records[level];
  const starsEarned = calculateStars(bonks, hintsUsed);
  const formattedSeconds = (finalElapsedMs / 1000).toFixed(1);
  const nextDifficultyLabel = getDifficultyLabel(Math.min(TOTAL_LEVELS, level + 1));
  const hintDisabled =
    gameState !== 'PLAYING' ||
    transitionTargetLevel !== null ||
    (hintsLeft <= 0 && hintArrowId === null);

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-3.5 sm:px-4 py-3.5 sm:py-7">
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      {screen === 'HOME' ? (
        <HomeScreen
          progress={progress}
          resumeLevel={progress.highestUnlocked}
          onPlay={handleStartFromHome}
          onOpenLevels={handleOpenLevels}
          onOpenHelp={handleOpenHelp}
          onToggleSound={toggleSound}
        />
      ) : (
        <div className="w-full max-w-[520px] flex flex-col gap-3 sm:gap-3.5">
          {/* Warm Casual Game Header — Back button returns to Home */}
          <header className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleGoHome}
                aria-label="Go back to home screen"
                title="Back"
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-[#FFF9ED] text-[#5B2C24] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_0_#C99F67] hover:text-[#3D2822] active:translate-y-0.5 active:shadow-none game-btn cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2.6} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleGoHome}
                aria-label="Go to Arrow Escape home screen"
                className="flex items-center gap-2 min-w-0 text-left hover:scale-[1.02] active:scale-[0.97] game-btn cursor-pointer"
              >
                <span className="hidden sm:inline-flex shrink-0">
                  <LogoArrowIcon />
                </span>
                <h1 className="font-display text-xl sm:text-[26px] font-bold leading-none tracking-tight title-stroke truncate">
                  Arrow Escape
                </h1>
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenLevels}
                aria-label="Open 2,000-level selector"
                className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-[#FFF9ED] text-[#7A5948] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_0_#C99F67] hover:text-[#3D2822] active:translate-y-0.5 active:shadow-none game-btn cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleSound}
                aria-label={progress.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-[#FFF9ED] text-[#7A5948] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_0_#C99F67] hover:text-[#3D2822] active:translate-y-0.5 active:shadow-none game-btn cursor-pointer"
              >
                {progress.soundEnabled ? (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleOpenHelp}
                aria-label="How to play"
                className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-[#FFF9ED] text-[#7A5948] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_0_#C99F67] hover:text-[#3D2822] active:translate-y-0.5 active:shadow-none game-btn cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleShuffleNew}
                aria-label="Shuffle new puzzle"
                className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-[#FFF9ED] text-[#7A5948] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_0_#C99F67] hover:text-[#3D2822] active:translate-y-0.5 active:shadow-none game-btn cursor-pointer"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Top Single-Line Scoreboard Strip with 3 Lives & Isolated Clock */}
          <ScoreboardPanel
            boardKey={boardKey}
            level={level}
            par={puzzle.par}
            score={score}
            scoreDelta={scoreDelta}
            bonks={bonks}
            arrowsLeft={arrowsLeft}
            gameState={gameState}
            isTransitioning={transitionTargetLevel !== null}
            startTimeMs={startTimeMs}
            finalElapsedMs={finalElapsedMs}
            currentRecord={currentRecord}
            onOpenLevels={handleOpenLevels}
          />

          {/* Puzzle Board */}
          <section aria-label="Puzzle board" className="relative w-full">
            <GameBoard
              boardKey={boardKey}
              gridSize={puzzle.gridSize}
              arrows={arrows}
              bonkedId={bonkedId}
              blockerId={blockerId}
              blockerImpactDir={blockerImpactDir}
              hintArrowId={hintArrowId}
              escapeTrails={escapeTrails}
              disabled={gameState !== 'PLAYING' || transitionTargetLevel !== null}
              onTapArrow={handleTapArrow}
            />

            {gameState === 'ROUND_SUMMARY' && transitionTargetLevel === null && (
              <VictoryOverlay
                level={level}
                score={score}
                moves={moves}
                bonks={bonks}
                hintsUsed={hintsUsed}
                starsEarned={starsEarned}
                formattedSeconds={formattedSeconds}
                newBestAchieved={newBestAchieved}
                nextDifficultyLabel={nextDifficultyLabel}
                onReplay={handleRetry}
                onNextLevel={handleNextLevel}
              />
            )}

            {gameState === 'OUT' && transitionTargetLevel === null && (
              <OutOverlay
                level={level}
                score={score}
                cleared={puzzle.par - arrowsLeft}
                totalArrows={puzzle.par}
                formattedSeconds={formattedSeconds}
                onRetry={handleRetry}
                onOpenLevels={handleOpenLevels}
              />
            )}

            {transitionTargetLevel !== null && (
              <div
                role="status"
                aria-live="polite"
                className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-[#EBF4FF]/88 rounded-3xl animate-journey-pop"
              >
                <div className="bg-[#FFF9ED] border-[3px] border-[#DFB984] rounded-2xl shadow-[0_8px_0_#C59B62] px-7 py-5 text-center flex flex-col items-center">
                  <div className="flex items-center justify-center gap-3 mb-2.5">
                    <span className="w-9 h-9 rounded-full bg-[#E3FAF3] border-2 border-[#1DB976] text-[#0F5D4E] flex items-center justify-center">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="h-0.5 w-8 bg-[#1DB976]" aria-hidden="true" />
                    <LevelBadge level={transitionTargetLevel} size="lg" />
                  </div>
                  <div className="font-display text-base font-bold text-[#3D2822]">
                    {getDifficultyLabel(transitionTargetLevel)}
                  </div>
                  <div className="text-xs text-[#7A5948] mt-0.5 tabular-nums">
                    {getGridSizeForLevel(transitionTargetLevel)}×{getGridSizeForLevel(transitionTargetLevel)} Board
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Quiet Inline Cue */}
          <div className="min-h-[20px] flex items-center justify-center text-center px-2">
            {note ? (
              <p
                role="status"
                aria-live="polite"
                className={[
                  'text-xs font-semibold animate-pop-in',
                  note.tone === 'bonk'
                    ? 'text-[#BE123C]'
                    : note.tone === 'hint'
                    ? 'text-[#047857]'
                    : 'text-[#6B4E42]',
                ].join(' ')}
              >
                {note.text}
              </p>
            ) : (
              <p className="text-xs font-medium text-[#6B4E42]">
                {livesLeft} {livesLeft === 1 ? 'try' : 'tries'} &amp; {hintsLeft}{' '}
                {hintsLeft === 1 ? 'hint' : 'hints'} left for Level {level}.
              </p>
            )}
          </div>

          {/* Glossy-Beveled 4-Button Dock matching mockup */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0 || gameState !== 'PLAYING' || transitionTargetLevel !== null}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[46px] rounded-xl border-2 border-[#99A6E6] bg-gradient-to-b from-[#F5F7FF] to-[#E5E9FF] text-[#3B4478] text-xs sm:text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.75),0_3px_0_#8896D8] hover:from-[#FFFFFF] hover:to-[#ECEFFF] disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed active:translate-y-0.5 active:shadow-none game-btn whitespace-nowrap cursor-pointer"
            >
              <Undo2 className="w-4 h-4" aria-hidden="true" />
              <span>Undo</span>
            </button>

            <button
              type="button"
              onClick={handleHint}
              disabled={hintDisabled}
              aria-label={`Use hint (${hintsLeft} of ${MAX_HINTS} left for Level ${level})`}
              className="relative inline-flex items-center justify-center gap-1 px-2 py-2.5 min-h-[46px] rounded-xl border-2 border-[#D69819] bg-gradient-to-b from-[#FFE685] to-[#FFCD45] text-[#5B2C24] text-xs sm:text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.6),0_3px_0_#C2850F] hover:from-[#FFEC9E] hover:to-[#FFD55E] disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed active:translate-y-0.5 active:shadow-none game-btn whitespace-nowrap cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hint</span>
              <span className="font-mono tabular-nums text-[11px] font-bold px-1 rounded bg-[#5B2C24]/15 text-[#5B2C24]">
                {hintsLeft}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[46px] rounded-xl border-2 border-[#DFB984] bg-gradient-to-b from-[#FFFDF7] to-[#FFF2DB] text-[#5B2C24] text-xs sm:text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.85),0_3px_0_#C99F67] hover:from-[#FFFFFF] hover:to-[#FCE8C8] active:translate-y-0.5 active:shadow-none game-btn whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>

            {gameState === 'ROUND_SUMMARY' && level < TOTAL_LEVELS ? (
              <button
                type="button"
                onClick={handleNextLevel}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[46px] rounded-xl border-2 border-[#0E8A54] bg-gradient-to-b from-[#2DD488] to-[#17A766] text-white text-xs sm:text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.38),0_3px_0_#0D7A4A] hover:from-[#3AE094] hover:to-[#1CB46F] active:translate-y-0.5 active:shadow-none game-btn whitespace-nowrap cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenLevels}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[46px] rounded-xl border-2 border-[#0E8A54] bg-gradient-to-b from-[#2DD488] to-[#17A766] text-white text-xs sm:text-sm font-bold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.38),0_3px_0_#0D7A4A] hover:from-[#3AE094] hover:to-[#1CB46F] active:translate-y-0.5 active:shadow-none game-btn whitespace-nowrap cursor-pointer"
              >
                <span>Levels</span>
              </button>
            )}
          </div>
        </div>
      )}

      <LevelSelectModal
        isOpen={isLevelModalOpen}
        currentLevel={level}
        progress={progress}
        onSelectLevel={handleSelectLevel}
        onClose={() => {
          sound.playTap();
          setIsLevelModalOpen(false);
        }}
      />

      <HowToPlayModal
        isOpen={isHelpModalOpen}
        onClose={() => {
          sound.playTap();
          setIsHelpModalOpen(false);
        }}
      />

      <OfflineIndicator />
    </div>
  );
}
