import type { Standing, Weights } from "./camp-rules";

/** What /api/standings returns. */
export type StandingsResponse =
  | { enabled: false }
  | { enabled: true; standings: Standing[]; weights: Weights; updatedAt: string };
