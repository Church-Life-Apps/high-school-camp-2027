import "server-only";
import { Resend } from "resend";
import { requireEnv, siteUrl } from "./env";
import type { Recipient } from "./subscribers";

let client: Resend | null = null;
function resend() {
  client ??= new Resend(requireEnv("RESEND_API_KEY"));
  return client;
}

// Resend's batch endpoint accepts up to 100 emails per request.
const BATCH_SIZE = 100;
// Stay under Resend's default rate limit between batch requests.
const BATCH_PAUSE_MS = 600;

const NAVY = "#000d83";
const PINK = "#ff307c";
const CREAM = "#f1eeec";
const INK = "#0f161b";

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Plain text → HTML: blank lines make paragraphs, single newlines make line breaks, URLs become links. */
export function textToHtml(text: string) {
  return text
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph) => {
      const html = escapeHtml(paragraph)
        .replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)"']/g, (url) => `<a href="${url}" style="color:${NAVY};">${url}</a>`)
        .replace(/\n/g, "<br>");
      return `<p style="margin:0 0 16px;">${html}</p>`;
    })
    .join("");
}

function layout(contentHtml: string, footerHtml: string) {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:${CREAM};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};padding:32px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;">
    <tr><td style="background:${NAVY};padding:20px 28px;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;letter-spacing:2px;color:#ffffff;">
      HSC<span style="color:${PINK};">/27</span>
    </td></tr>
    <tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:${INK};">
      ${contentHtml}
    </td></tr>
  </table>
  <p style="max-width:560px;margin:16px auto 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#6b6b6b;">
    ${footerHtml}
  </p>
</td></tr>
</table>
</body></html>`;
}

function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:${PINK};color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 28px;border-radius:56px;">${escapeHtml(label)}</a>`;
}

function baseFields() {
  return { from: requireEnv("EMAIL_FROM"), replyTo: requireEnv("EMAIL_REPLY_TO") };
}

export async function sendConfirmation(email: string, token: string) {
  const link = `${siteUrl()}/email/confirm/${encodeURIComponent(token)}`;
  const html = layout(
    `<h1 style="margin:0 0 16px;font-size:22px;">Confirm your email</h1>
     <p style="margin:0 0 24px;">Tap the button below to get High School Camp 2027 updates, including a reminder when registration opens.</p>
     <p style="margin:0 0 24px;">${button(link, "Confirm my email")}</p>
     <p style="margin:0;font-size:13px;color:#6b6b6b;">Or paste this link into your browser:<br><a href="${link}" style="color:${NAVY};word-break:break-all;">${link}</a></p>`,
    "You got this email because someone entered this address on the High School Camp website. If that wasn't you, ignore it and you won't be added.",
  );
  const text = `Confirm your email for High School Camp 2027 updates:\n\n${link}\n\nIf you didn't sign up, ignore this email and you won't be added.`;

  const { error } = await resend().emails.send({
    ...baseFields(),
    to: email,
    subject: "Confirm your email for HSC/27 updates",
    html,
    text,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
}

function campaignEmail(subject: string, body: string, recipient: Recipient) {
  const token = encodeURIComponent(recipient.token);
  const unsubscribePage = `${siteUrl()}/email/unsubscribe/${token}`;
  const oneClick = `${siteUrl()}/api/unsubscribe?token=${token}`;

  return {
    ...baseFields(),
    to: recipient.email,
    subject,
    html: layout(
      textToHtml(body),
      `You're getting this because you signed up for High School Camp updates. <a href="${unsubscribePage}" style="color:#6b6b6b;">Unsubscribe</a>`,
    ),
    text: `${body.trim()}\n\n—\nUnsubscribe: ${unsubscribePage}`,
    headers: {
      "List-Unsubscribe": `<${oneClick}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

/** Sends one copy to EMAIL_REPLY_TO. Its unsubscribe link does nothing. */
export async function sendTestEmail(subject: string, body: string) {
  const email = campaignEmail(`[TEST] ${subject}`, body, {
    email: requireEnv("EMAIL_REPLY_TO"),
    token: "test-email",
  });
  const { error } = await resend().emails.send(email);
  if (error) throw new Error(`Resend: ${error.message}`);
}

/** Sends each recipient their own copy, in batches of 100. */
export async function sendCampaign(subject: string, body: string, recipients: Recipient[]) {
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
    const chunk = recipients.slice(i, i + BATCH_SIZE);
    const { data, error } = await resend().batch.send(chunk.map((r) => campaignEmail(subject, body, r)));

    if (error) {
      failed += chunk.length;
      errors.push(error.message);
    } else {
      const delivered = data?.data.length ?? chunk.length;
      sent += delivered;
      failed += chunk.length - delivered;
    }

    if (i + BATCH_SIZE < recipients.length) {
      await new Promise((resolve) => setTimeout(resolve, BATCH_PAUSE_MS));
    }
  }

  return { sent, failed, errors };
}
