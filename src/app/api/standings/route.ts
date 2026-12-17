import { connection } from "next/server";
import { loadStandings } from "../../../lib/camp";
import type { StandingsResponse } from "../../../lib/standings-types";

const NO_STORE = { "Cache-Control": "no-store" };

// Polled by /standings for the live team leaderboard. Only group totals: no member names.
export async function GET() {
  // Always run per request (never baked in at build time).
  await connection();

  if (!process.env.DATABASE_URL) {
    return Response.json({ enabled: false } satisfies StandingsResponse, { headers: NO_STORE });
  }

  try {
    const { standings, weights } = await loadStandings();
    const body: StandingsResponse = { enabled: true, standings, weights, updatedAt: new Date().toISOString() };
    return Response.json(body, { headers: NO_STORE });
  } catch (error) {
    console.error("standings read failed:", error);
    return Response.json({ error: "Standings unavailable" }, { status: 503, headers: NO_STORE });
  }
}
