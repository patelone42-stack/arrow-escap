import { ArrowItem, Direction, PuzzleData } from '../types/game';

export const TOTAL_LEVELS = 2000;

export const DIRECTION_META: Record<
  Direction,
  {
    dx: number;
    dy: number;
    name: string;
    symbol: string;
    personality: string;
  }
> = {
  0: { dx: 0, dy: -1, name: 'Up', symbol: '↑', personality: 'Dizzy' },
  1: { dx: 1, dy: 0, name: 'Right', symbol: '→', personality: 'Cheeky' },
  2: { dx: 0, dy: 1, name: 'Down', symbol: '↓', personality: 'Goofy' },
  3: { dx: -1, dy: 0, name: 'Left', symbol: '←', personality: 'Sly' },
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getGridSizeForLevel(level: number): number {
  if (level <= 1) return 4;
  if (level <= 4) return 5;
  if (level <= 12) return 6;
  if (level <= 35) return 7;
  if (level <= 120) return 8;
  if (level <= 450) return 9;
  return 10;
}

export function getArrowCountForLevel(level: number, gridSize: number): number {
  if (level === 1) return 7;
  const maxAllowed = gridSize * gridSize - 2;
  // Smooth progressive density scaling within each grid tier up to level 2000
  const progressInGame = Math.min(1, (level - 1) / 600);
  const densityRatio = Math.min(0.92, 0.46 + progressInGame * 0.46 + Math.min(0.18, level * 0.012));
  const scaled = Math.round(gridSize * gridSize * densityRatio);
  return Math.min(maxAllowed, Math.max(8, scaled));
}

export function getDifficultyLabel(level: number): string {
  if (level <= 4) return 'Warm-Up';
  if (level <= 15) return 'Clever';
  if (level <= 50) return 'Tricky';
  if (level <= 150) return 'Brain-Teaser';
  if (level <= 500) return 'Master';
  if (level <= 1200) return 'Grandmaster';
  return 'Legend';
}

export function isInRay(source: ArrowItem, target: ArrowItem, dir: Direction): boolean {
  if (source.id === target.id) return false;
  switch (dir) {
    case 0:
      return target.x === source.x && target.y < source.y;
    case 1:
      return target.y === source.y && target.x > source.x;
    case 2:
      return target.x === source.x && target.y > source.y;
    case 3:
      return target.y === source.y && target.x < source.x;
  }
}

export function findNearestBlocker(
  arrow: ArrowItem,
  arrows: ArrowItem[],
  dirOverride?: Direction
): ArrowItem | null {
  const dir = dirOverride ?? arrow.d;
  let nearest: ArrowItem | null = null;
  let minDistance = Infinity;

  for (const candidate of arrows) {
    if (!candidate.alive || candidate.id === arrow.id) continue;
    if (!isInRay(arrow, candidate, dir)) continue;

    const dist = Math.abs(candidate.x - arrow.x) + Math.abs(candidate.y - arrow.y);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = candidate;
    }
  }

  return nearest;
}

export function isArrowBlocked(arrow: ArrowItem, arrows: ArrowItem[]): boolean {
  return findNearestBlocker(arrow, arrows) !== null;
}

function pickBiasedDirection(
  x: number,
  y: number,
  gridSize: number,
  inwardBias: number,
  rand: () => number
): Direction {
  if (rand() >= inwardBias) {
    return Math.floor(rand() * 4) as Direction;
  }
  const center = (gridSize - 1) / 2;
  const dx = center - x;
  const dy = center - y;
  const preferred: Direction[] = [];
  if (Math.abs(dx) >= 0.4) preferred.push(dx > 0 ? 1 : 3);
  if (Math.abs(dy) >= 0.4) preferred.push(dy > 0 ? 2 : 0);
  if (preferred.length === 0) return Math.floor(rand() * 4) as Direction;
  return preferred[Math.floor(rand() * preferred.length)];
}

function isBlockedOnGrid(
  arrow: ArrowItem,
  dir: Direction,
  grid: Uint8Array,
  gridSize: number
): boolean {
  const { dx, dy } = DIRECTION_META[dir];
  let cx = arrow.x + dx;
  let cy = arrow.y + dy;
  while (cx >= 0 && cx < gridSize && cy >= 0 && cy < gridSize) {
    if (grid[cy * gridSize + cx] === 1) return true;
    cx += dx;
    cy += dy;
  }
  return false;
}

function evaluatePuzzleComplexity(
  arrows: ArrowItem[],
  gridSize: number
): {
  initialFree: number;
  peelWaves: number;
} {
  const grid = new Uint8Array(gridSize * gridSize);
  const alive = new Uint8Array(arrows.length);
  for (let i = 0; i < arrows.length; i++) {
    grid[arrows[i].y * gridSize + arrows[i].x] = 1;
    alive[i] = 1;
  }

  let initialFree = 0;
  let peelWaves = 0;
  const wave: number[] = [];

  while (true) {
    wave.length = 0;
    for (let i = 0; i < arrows.length; i++) {
      if (alive[i] === 1 && !isBlockedOnGrid(arrows[i], arrows[i].d, grid, gridSize)) {
        wave.push(i);
      }
    }
    if (wave.length === 0) break;
    if (peelWaves === 0) {
      initialFree = wave.length;
    }
    peelWaves++;
    for (let k = 0; k < wave.length; k++) {
      const idx = wave[k];
      alive[idx] = 0;
      grid[arrows[idx].y * gridSize + arrows[idx].x] = 0;
    }
  }

  return { initialFree, peelWaves };
}

function buildSingleCandidate(
  gridSize: number,
  count: number,
  inwardBias: number,
  rand: () => number
): ArrowItem[] {
  const coords: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      coords.push({ x, y });
    }
  }
  for (let i = coords.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [coords[i], coords[j]] = [coords[j], coords[i]];
  }

  const grid = new Uint8Array(gridSize * gridSize);
  const items: ArrowItem[] = coords.slice(0, count).map((pos, index) => {
    grid[pos.y * gridSize + pos.x] = 1;
    return {
      id: index + 1,
      x: pos.x,
      y: pos.y,
      d: pickBiasedDirection(pos.x, pos.y, gridSize, inwardBias, rand),
      alive: true,
    };
  });

  let remaining = items.length;
  const removable: ArrowItem[] = [];

  while (remaining > 0) {
    removable.length = 0;
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (a.alive && !isBlockedOnGrid(a, a.d, grid, gridSize)) {
        removable.push(a);
      }
    }
    if (removable.length > 0) {
      const pick = removable[Math.floor(rand() * removable.length)];
      pick.alive = false;
      grid[pick.y * gridSize + pick.x] = 0;
      remaining--;
      continue;
    }

    const escapeOptions: Array<{ arrow: ArrowItem; dir: Direction; distToEdge: number }> = [];
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (!a.alive) continue;
      for (const dir of [0, 1, 2, 3] as Direction[]) {
        if (!isBlockedOnGrid(a, dir, grid, gridSize)) {
          const distToEdge =
            dir === 0
              ? a.y
              : dir === 1
              ? gridSize - 1 - a.x
              : dir === 2
              ? gridSize - 1 - a.y
              : a.x;
          escapeOptions.push({ arrow: a, dir, distToEdge });
        }
      }
    }

    if (escapeOptions.length === 0) break;

    escapeOptions.sort((a, b) => b.distToEdge - a.distToEdge);
    const poolSize =
      rand() < inwardBias ? Math.max(1, Math.ceil(escapeOptions.length * 0.38)) : escapeOptions.length;
    const chosen = escapeOptions[Math.floor(rand() * poolSize)];
    chosen.arrow.d = chosen.dir;
    chosen.arrow.alive = false;
    grid[chosen.arrow.y * gridSize + chosen.arrow.x] = 0;
    remaining--;
  }

  for (let i = 0; i < items.length; i++) {
    items[i].alive = true;
  }

  return items;
}

export function generatePuzzle(level: number, shuffleSalt = 0): PuzzleData {
  const safeLevel = Math.max(1, Math.min(TOTAL_LEVELS, level));
  const gridSize = getGridSizeForLevel(safeLevel);
  const count = getArrowCountForLevel(safeLevel, gridSize);
  const baseSeed =
    Math.imul(safeLevel + 31, 2654435761) ^ Math.imul(shuffleSalt + 1, 1597334677);
  const rand = mulberry32(baseSeed);

  // Every level increases inward-interlocking bias and candidate search depth
  const inwardBias = Math.min(0.95, 0.28 + Math.log2(safeLevel + 1) * 0.11);
  const maxAttempts = gridSize >= 9 ? 4 : gridSize >= 7 ? 7 : 12;
  const candidateAttempts = Math.min(maxAttempts, 3 + Math.floor(safeLevel / 2));
  const targetInitialFree = safeLevel <= 2 ? 3 : safeLevel <= 6 ? 2 : 1;

  let bestArrows: ArrowItem[] = [];
  let bestScore = -Infinity;

  for (let i = 0; i < candidateAttempts; i++) {
    const candidate = buildSingleCandidate(gridSize, count, inwardBias, rand);
    const { initialFree, peelWaves } = evaluatePuzzleComplexity(candidate, gridSize);

    const openingPenalty = Math.abs(initialFree - targetInitialFree) * (safeLevel >= 3 ? 4 : 1.5);
    const score = peelWaves * 4.5 - openingPenalty;

    if (score > bestScore) {
      bestScore = score;
      bestArrows = candidate;
    }
  }

  return {
    level: safeLevel,
    gridSize,
    arrows: bestArrows,
    par: bestArrows.length,
  };
}

export function findHintArrow(arrows: ArrowItem[]): ArrowItem | null {
  const clear = arrows.filter((a) => a.alive && !isArrowBlocked(a, arrows));
  if (clear.length === 0) return null;

  for (const candidate of clear) {
    const simulated = arrows.map((a) =>
      a.id === candidate.id ? { ...a, alive: false } : a
    );
    const newlyClear = simulated.some(
      (a) => a.alive && isArrowBlocked(a, arrows) && !isArrowBlocked(a, simulated)
    );
    if (newlyClear) return candidate;
  }

  return clear[0];
}

export function getEscapeLaneCells(
  arrow: ArrowItem,
  gridSize: number
): Array<{ x: number; y: number }> {
  const cells: Array<{ x: number; y: number }> = [];
  const { dx, dy } = DIRECTION_META[arrow.d];
  let cx = arrow.x + dx;
  let cy = arrow.y + dy;
  while (cx >= 0 && cx < gridSize && cy >= 0 && cy < gridSize) {
    cells.push({ x: cx, y: cy });
    cx += dx;
    cy += dy;
  }
  return cells;
}

export function calculateStars(bonks: number, hintsUsed: number): 1 | 2 | 3 {
  if (bonks === 0 && hintsUsed === 0) return 3;
  if (bonks <= 2 && hintsUsed <= 1) return 2;
  return 1;
}
