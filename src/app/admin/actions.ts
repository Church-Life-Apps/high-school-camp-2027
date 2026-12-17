"use server";

import "server-only";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { endAdminSession, passwordMatches, requireAdmin, startAdminSession } from "../../lib/admin-session";
import { activeRecipients, recordCampaign, removeSubscriber } from "../../lib/subscribers";
import { sendCampaign, sendTestEmail } from "../../lib/email";
import { removeScore } from "../../lib/leaderboard";

// Every action re-checks the session: server actions can be called directly
// with a POST request, so the page-level check alone isn't enough.

export type LoginState = { error?: string };


export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = formData.get("password");
  if (typeof password !== "string" || !passwordMatches(password)) {
    // Slow down password guessing
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { error: "Wrong password." };
  }
  await startAdminSession();
  // Back to the admin page the form was on; only /admin paths, never another site
  const next = formData.get("next");
  redirect(typeof next === "string" && /^\/admin(\/[a-z0-9-]+)*$/.test(next) ? next : "/admin");
}

export async function logout() {
  await endAdminSession();
  redirect("/admin");
}

export async function removeSubscriberAction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string") return;
  await removeSubscriber(id);
  refresh();
}

export async function removeScoreAction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string") return;
  await removeScore(id);
  refresh();
}

export type SendState ={ status: "idle" | "success" | "error"; message: string };

const MAX_SUBJECT = 200;
const MAX_BODY = 20_000;

function readMessage(formData: FormData): { subject: string; body: string } | string {
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!subject) return "Add a subject.";
  if (!body) return "Write a message.";
  if (subject.length > MAX_SUBJECT) return `Keep the subject under ${MAX_SUBJECT} characters.`;
  if (body.length > MAX_BODY) return "The message is too long.";
  return { subject, body };
}

export async function sendTestAction(_prev: SendState, formData: FormData): Promise<SendState> {
  await requireAdmin();
  const message = readMessage(formData);
  if (typeof message === "string") return { status: "error", message };

  try {
    await sendTestEmail(message.subject, message.body);
    return { status: "success", message: "Test sent to your reply-to address. Check your inbox." };
  } catch (error) {
    console.error("test send failed:", error);
    return { status: "error", message: `Test failed: ${(error as Error).message}` };
  }
}

export async function sendCampaignAction(_prev: SendState, formData: FormData): Promise<SendState> {
  await requireAdmin();
  const message = readMessage(formData);
  if (typeof message === "string") return { status: "error", message };
  if (formData.get("confirm") !== "SEND") return { status: "error", message: "Type SEND to confirm." };

  try {
    const recipients = await activeRecipients();
    if (recipients.length === 0) return { status: "error", message: "There are no confirmed subscribers yet." };

    const { sent, failed, errors } = await sendCampaign(message.subject, message.body, recipients);
    await recordCampaign(message.subject, message.body, sent, failed);
    refresh();

    if (failed > 0) {
      return {
        status: "error",
        message: `Sent ${sent}, failed ${failed}. ${errors[0] ?? ""}`.trim(),
      };
    }
    return { status: "success", message: `Sent to ${sent} subscriber${sent === 1 ? "" : "s"}.` };
  } catch (error) {
    console.error("campaign send failed:", error);
    return { status: "error", message: `Sending failed: ${(error as Error).message}` };
  }
}
