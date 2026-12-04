"use server";

import { confirmSubscription, unsubscribeByToken } from "../../lib/subscribers";

export type TokenActionState = {
  status: "idle" | "done" | "already" | "invalid" | "error";
};

function tokenFrom(formData: FormData) {
  const token = formData.get("token");
  return typeof token === "string" && token.length > 0 && token.length <= 128 ? token : null;
}

export async function confirmAction(_prev: TokenActionState, formData: FormData): Promise<TokenActionState> {
  const token = tokenFrom(formData);
  if (!token) return { status: "invalid" };
  try {
    const result = await confirmSubscription(token);
    return { status: result === "confirmed" ? "done" : result };
  } catch (error) {
    console.error("confirm failed:", error);
    return { status: "error" };
  }
}

export async function unsubscribeAction(_prev: TokenActionState, formData: FormData): Promise<TokenActionState> {
  const token = tokenFrom(formData);
  if (!token) return { status: "invalid" };
  try {
    return { status: (await unsubscribeByToken(token)) ? "done" : "invalid" };
  } catch (error) {
    console.error("unsubscribe failed:", error);
    return { status: "error" };
  }
}
