export type Direction = 0 | 1 | 2 | 3; // 0: Up, 1: Right, 2: Down, 3: Left

export interface ArrowItem {
  id: number;
  x: number;
  y: number;
  d: Direction;
  alive: boolean;
}

export const MAX_BONKS = 3;
export const MAX_HINTS = 2;

export type GameState = 'PLAYING' | 'ROUND_SUMMARY' | 'OUT';

export type FeedbackTone = 'neutral' | 'escape' | 'bonk' | 'hint' | 'victory';

export interface FeedbackMessage {
  text: string;
  tone: FeedbackTone;
  detail?: string;
}

export interface LevelRecord {
  bestMoves: number;
  bestScore?: number;
  stars: 1 | 2 | 3;
  bestTimeMs: number;
}

export interface SavedProgress {
  highestUnlocked: number;
  totalScore?: number;
  records: Record<number, LevelRecord>;
  soundEnabled: boolean;
}

export interface PuzzleData {
  level: number;
  gridSize: number;
  arrows: ArrowItem[];
  par: number;
}
