import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { SavedProgress } from '../types/game';
import { TOTAL_LEVELS } from './puzzle';

export const STORAGE_KEY = 'sillyArrowEscapeProgress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  highestUnlocked: 1,
  totalScore: 0,
  records: {},
  soundEnabled: true,
};

export function sanitizeProgress(raw: string | null | undefined): SavedProgress | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      highestUnlocked:
        typeof parsed.highestUnlocked === 'number' && parsed.highestUnlocked >= 1
          ? Math.min(TOTAL_LEVELS, parsed.highestUnlocked)
          : 1,
      totalScore:
        typeof parsed.totalScore === 'number' && parsed.totalScore >= 0
          ? parsed.totalScore
          : 0,
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return null;
  }
}

export function loadProgressSync(): SavedProgress {
  try {
    const parsed = sanitizeProgress(localStorage.getItem(STORAGE_KEY));
    return parsed ?? DEFAULT_PROGRESS;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export async function saveProgressPermanent(progress: SavedProgress): Promise<void> {
  const serialized = JSON.stringify(progress);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore WebView storage quota errors
  }

  if (Capacitor.isNativePlatform()) {
    try {
      await Preferences.set({ key: STORAGE_KEY, value: serialized });
    } catch {
      // Ignore native preference write errors
    }
  }
}

export async function hydrateProgressFromNative(): Promise<SavedProgress | null> {
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {});
  }

  if (!Capacitor.isNativePlatform()) {
    return null;
  }

  try {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    return sanitizeProgress(value);
  } catch {
    return null;
  }
}

export function mergeProgress(a: SavedProgress, b: SavedProgress): SavedProgress {
  const mergedRecords = { ...a.records };
  for (const [keyStr, recB] of Object.entries(b.records)) {
    const lv = Number(keyStr);
    const recA = mergedRecords[lv];
    if (!recA) {
      mergedRecords[lv] = recB;
    } else {
      mergedRecords[lv] = {
        bestMoves: Math.min(recA.bestMoves, recB.bestMoves),
        bestScore: Math.max(recA.bestScore ?? 0, recB.bestScore ?? 0),
        stars: Math.max(recA.stars, recB.stars) as 1 | 2 | 3,
        bestTimeMs: Math.min(recA.bestTimeMs, recB.bestTimeMs),
      };
    }
  }

  return {
    highestUnlocked: Math.min(
      TOTAL_LEVELS,
      Math.max(a.highestUnlocked, b.highestUnlocked)
    ),
    totalScore: Math.max(a.totalScore ?? 0, b.totalScore ?? 0),
    records: mergedRecords,
    soundEnabled: a.soundEnabled,
  };
}
