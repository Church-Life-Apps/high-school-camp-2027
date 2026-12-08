import { COLS, LINE_POINTS, LINES_PER_LEVEL, ROWS, STREAK_POINTS } from "./engine";

export type ScoreClaim = { score: number; lines: number; level: number; elapsedMs: number };

// Generous upper bounds for a real game. They stop obviously faked scores,
// not careful cheaters (no browser game can fully stop those).
const MAX_PIECES_PER_SECOND = 8;
const MAX_DROP_POINTS_PER_PIECE = ROWS * 2;
const BEST_POINTS_PER_LINE = LINE_POINTS[4] / 4;
// During a streak every piece adds 4 cells and removes at least COLS (10), so the
// board loses at least 6 cells per piece: a streak can't outlast a full board.
const MAX_STREAK = Math.floor((ROWS * COLS) / (COLS - 4));
// A streak of k clears earns STREAK_POINTS × k(k−1)/2 × level over at least k lines.
const BEST_STREAK_POINTS_PER_LINE = (STREAK_POINTS * (MAX_STREAK - 1)) / 2;

export function scoreIsPlausible({ score, lines, level, elapsedMs }: ScoreClaim) {
  const ints = [score, lines, level, elapsedMs].every((n) => Number.isInteger(n) && n >= 0);
  if (!ints || score === 0) return false;

  // Level always follows from lines.
  if (level !== Math.floor(lines / LINES_PER_LEVEL) + 1) return false;

  // Every piece adds 4 cells; each cleared line removes COLS cells and the board holds at most ROWS × COLS.
  const maxPieces = Math.ceil((lines * COLS + ROWS * COLS) / 4);
  const piecesInTime = Math.ceil((elapsedMs / 1000) * MAX_PIECES_PER_SECOND) + 1;
  if (Math.ceil((lines * COLS) / 4) > piecesInTime) return false;

  const pieces = Math.min(maxPieces, piecesInTime);
  const maxScore =
    (BEST_POINTS_PER_LINE + BEST_STREAK_POINTS_PER_LINE) * lines * level + MAX_DROP_POINTS_PER_PIECE * pieces;
  return score <= maxScore;
}
