import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { requireEnv } from "./env";

let client: NeonQueryFunction<false, false> | null = null;

/** Neon SQL tagged-template client. Created on first use, so builds work without DATABASE_URL. */
export function db() {
  client ??= neon(requireEnv("DATABASE_URL"));
  return client;
}
