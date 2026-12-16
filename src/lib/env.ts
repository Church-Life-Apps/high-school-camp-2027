import "server-only";

export const REQUIRED_ENV = [
  "DATABASE_URL",
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "EMAIL_REPLY_TO",
  "ADMIN_PASSWORD",
  "SESSION_SECRET",
] as const;

type RequiredEnv = (typeof REQUIRED_ENV)[number];

export function requireEnv(name: RequiredEnv): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

/** Photo uploads are optional: the rest of the site works without these. */
export const PHOTO_ENV = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET",
  "LEADER_PASSWORD",
] as const;

type PhotoEnv = (typeof PHOTO_ENV)[number];

export function requirePhotoEnv(name: PhotoEnv): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

export function missingPhotoEnv(): PhotoEnv[] {
  return PHOTO_ENV.filter((name) => !process.env[name]);
}

export function missingEnv(): RequiredEnv[] {
  return REQUIRED_ENV.filter((name) => !process.env[name]);
}

/**
 * The game leaderboard only needs the database and the signing secret,
 * so it can go live before the email settings are filled in.
 */
export function leaderboardEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.SESSION_SECRET);
}

/** Public site URL for links in emails, without a trailing slash. */
export function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
