export const LEADERBOARD_SIZE = 10;

export type LeaderboardEntry = {
  name: string;
  score: number;
  lines: number;
  level: number;
  /** ISO date string */
  date: string;
};

export type LeaderboardResponse =
  | { enabled: false; scores: [] }
  | { enabled: true; scores: LeaderboardEntry[] };

/** True if `score` would make the top 10 given the current list (sorted high to low). */
export function makesBoard(score: number, scores: LeaderboardEntry[]) {
  if (score <= 0) return false;
  return scores.length < LEADERBOARD_SIZE || score > scores[scores.length - 1].score;
}
