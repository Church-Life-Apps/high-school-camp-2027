import { connection } from "next/server";
import { leaderboardEnabled } from "../../../lib/env";
import { topScores } from "../../../lib/leaderboard";
import type { LeaderboardResponse } from "../../fun-things/leaderboard-types";

const NO_STORE = { "Cache-Control": "no-store" };

// Polled by the game every 15 seconds for the live top 10.
export async function GET() {
  // Always run per request (never baked in at build time).
  await connection();

  if (!leaderboardEnabled()) {
    return Response.json({ enabled: false, scores: [] } satisfies LeaderboardResponse, { headers: NO_STORE });
  }

  try {
    const scores = await topScores();
    return Response.json({ enabled: true, scores } satisfies LeaderboardResponse, { headers: NO_STORE });
  } catch (error) {
    console.error("leaderboard read failed:", error);
    return Response.json({ error: "Leaderboard unavailable" }, { status: 503, headers: NO_STORE });
  }
}
