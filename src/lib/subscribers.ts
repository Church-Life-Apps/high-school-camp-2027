import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";

export type SubscriberStatus = "pending" | "active" | "unsubscribed";

export type Subscriber = {
  id: string;
  email: string;
  status: SubscriberStatus;
  created_at: Date;
  confirmed_at: Date | null;
  unsubscribed_at: Date | null;
};

export type Campaign = {
  id: string;
  subject: string;
  recipient_count: number;
  failed_count: number;
  sent_at: Date;
};

export type Recipient = { email: string; token: string };

// Don't send another confirmation email to the same address within this window.
const RESEND_COOLDOWN = "5 minutes";
// Confirmation links stop working after this long.
const CONFIRM_EXPIRY = "7 days";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return null;
  return email;
}

function newToken() {
  return randomBytes(32).toString("base64url");
}

/**
 * Adds an address as pending (or re-opens an unsubscribed one) with a fresh token.
 * Returns the token when a confirmation email should be sent, or null when the
 * address is already active or was sent a confirmation very recently.
 */
export async function startSubscription(email: string): Promise<string | null> {
  const rows = await db()`
    INSERT INTO subscribers (email, token)
    VALUES (${email}, ${newToken()})
    ON CONFLICT (email) DO UPDATE
      SET token = EXCLUDED.token,
          status = 'pending',
          token_sent_at = now(),
          unsubscribed_at = NULL
      WHERE subscribers.status = 'unsubscribed'
         OR (subscribers.status = 'pending'
             AND subscribers.token_sent_at < now() - ${RESEND_COOLDOWN}::interval)
    RETURNING token
  `;
  return (rows[0]?.token as string | undefined) ?? null;
}

export async function isActiveSubscriber(email: string): Promise<boolean> {
  const rows = await db()`SELECT 1 FROM subscribers WHERE email = ${email} AND status = 'active'`;
  return rows.length > 0;
}

/** Lets the visitor try again right away if the confirmation email failed to send. */
export async function clearCooldown(email: string) {
  await db()`UPDATE subscribers SET token_sent_at = 'epoch' WHERE email = ${email} AND status = 'pending'`;
}

export async function confirmSubscription(token: string): Promise<"confirmed" | "already" | "invalid"> {
  const rows = await db()`
    UPDATE subscribers
    SET status = 'active', confirmed_at = now()
    WHERE token = ${token}
      AND status = 'pending'
      AND token_sent_at > now() - ${CONFIRM_EXPIRY}::interval
    RETURNING id
  `;
  if (rows.length > 0) return "confirmed";

  const existing = await db()`SELECT status FROM subscribers WHERE token = ${token}`;
  return existing[0]?.status === "active" ? "already" : "invalid";
}

/** Returns false if the token doesn't match anyone. */
export async function unsubscribeByToken(token: string): Promise<boolean> {
  const rows = await db()`
    UPDATE subscribers
    SET status = 'unsubscribed', unsubscribed_at = COALESCE(unsubscribed_at, now())
    WHERE token = ${token}
    RETURNING id
  `;
  return rows.length > 0;
}

const toDate = (value: unknown) => (value == null ? null : new Date(value as string | Date));

export async function listSubscribers(): Promise<Subscriber[]> {
  const rows = await db()`
    SELECT id, email, status, created_at, confirmed_at, unsubscribed_at
    FROM subscribers
    ORDER BY created_at DESC
  `;
  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    status: r.status,
    created_at: toDate(r.created_at)!,
    confirmed_at: toDate(r.confirmed_at),
    unsubscribed_at: toDate(r.unsubscribed_at),
  }));
}

export async function activeRecipients(): Promise<Recipient[]> {
  return (await db()`SELECT email, token FROM subscribers WHERE status = 'active' ORDER BY created_at`) as Recipient[];
}

export async function removeSubscriber(id: string) {
  await db()`DELETE FROM subscribers WHERE id = ${id}`;
}

export async function recordCampaign(subject: string, body: string, recipientCount: number, failedCount: number) {
  await db()`
    INSERT INTO campaigns (subject, body, recipient_count, failed_count)
    VALUES (${subject}, ${body}, ${recipientCount}, ${failedCount})
  `;
}

export async function listCampaigns(limit = 20): Promise<Campaign[]> {
  const rows = await db()`
    SELECT id, subject, recipient_count, failed_count, sent_at
    FROM campaigns
    ORDER BY sent_at DESC
    LIMIT ${limit}
  `;
  return rows.map((r) => ({
    id: r.id,
    subject: r.subject,
    recipient_count: r.recipient_count,
    failed_count: r.failed_count,
    sent_at: toDate(r.sent_at)!,
  }));
}
