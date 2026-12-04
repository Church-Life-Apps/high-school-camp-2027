import { unsubscribeByToken } from "../../../lib/subscribers";

// One-click unsubscribe (RFC 8058). Gmail and Outlook POST here when someone
// clicks "Unsubscribe" next to the sender name. Linked from the
// List-Unsubscribe header in every update email.
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (token && token.length <= 128) {
    try {
      await unsubscribeByToken(token);
    } catch (error) {
      console.error("one-click unsubscribe failed:", error);
      return new Response("Something went wrong", { status: 500 });
    }
  }
  return new Response("Unsubscribed", { status: 200 });
}
