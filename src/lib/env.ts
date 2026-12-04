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

export function missingEnv(): RequiredEnv[] {
  return REQUIRED_ENV.filter((name) => !process.env[name]);
}

/** Public site URL for links in emails, without a trailing slash. */
export function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
