"use server";

import { clearCooldown, isActiveSubscriber, normalizeEmail, startSubscription } from "../../lib/subscribers";
import { sendConfirmation } from "../../lib/email";

export type SubscribeState = {
  status: "idle" | "success" | "error";
  message: string;
  // Echoed back on error so the field keeps what the visitor typed
  email?: string;
};

const SUCCESS: SubscribeState = {
  status: "success",
  message: "Almost done! Check your inbox (or spam folder) for a confirmation link.",
};

export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  // Honeypot: real visitors never see or fill this field.
  if (formData.get("company")) return SUCCESS;

  const email = normalizeEmail(formData.get("email"));
  if (!email) {
    const typed = formData.get("email");
    return { status: "error", message: "Please enter a valid email address.", email: typeof typed === "string" ? typed : "" };
  }

  try {
    const token = await startSubscription(email);
    if (!token && (await isActiveSubscriber(email))) {
      return { status: "success", message: "You're already confirmed for email updates!" };
    }
    if (token) {
      try {
        await sendConfirmation(email, token);
      } catch (error) {
        await clearCooldown(email);
        throw error;
      }
    }
  } catch (error) {
    console.error("subscribe failed:", error);
    return { status: "error", message: "Sorry, something went wrong. Please try again later.", email };
  }

  return SUCCESS;
}
