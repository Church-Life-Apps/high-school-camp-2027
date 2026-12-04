import type { Metadata } from "next";
import { Suspense } from "react";
import EmailShell from "../../EmailShell";
import TokenActionForm from "../../TokenActionForm";
import { unsubscribeAction } from "../../actions";

export const metadata: Metadata = {
  title: "Unsubscribe · HSC/27",
  robots: { index: false, follow: false },
};

export default function UnsubscribePage({ params }: PageProps<"/email/unsubscribe/[token]">) {
  return (
    <EmailShell title="Unsubscribe">
      <Suspense fallback={<p className="font-sans text-lg">Loading…</p>}>
        <UnsubscribeForm params={params} />
      </Suspense>
    </EmailShell>
  );
}

async function UnsubscribeForm({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <TokenActionForm
      token={token}
      action={unsubscribeAction}
      intro="Stop getting High School Camp update emails?"
      buttonLabel="Unsubscribe"
      messages={{
        done: "You've been unsubscribed and won't get any more update emails. You can sign up again anytime from the site.",
        already: "You're already unsubscribed.",
        invalid: "This unsubscribe link isn't valid. If you keep getting emails, reply to one and we'll remove you.",
        error: "Sorry, something went wrong. Please try again in a little while.",
      }}
    />
  );
}
