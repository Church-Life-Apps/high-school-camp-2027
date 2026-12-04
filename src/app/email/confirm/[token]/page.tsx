import type { Metadata } from "next";
import { Suspense } from "react";
import EmailShell from "../../EmailShell";
import TokenActionForm from "../../TokenActionForm";
import { confirmAction } from "../../actions";

export const metadata: Metadata = {
  title: "Confirm your email · HSC/27",
  robots: { index: false, follow: false },
};

export default function ConfirmPage({ params }: PageProps<"/email/confirm/[token]">) {
  return (
    <EmailShell title="Confirm your email">
      {/* The token is request data, so it reads inside a Suspense boundary */}
      <Suspense fallback={<p className="font-sans text-lg">Loading…</p>}>
        <ConfirmForm params={params} />
      </Suspense>
    </EmailShell>
  );
}

async function ConfirmForm({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <TokenActionForm
      token={token}
      action={confirmAction}
      intro="Tap below to start getting High School Camp 2027 updates by email."
      buttonLabel="Confirm my email"
      messages={{
        done: "You're on the list! We'll email you when there's news, like when registration opens.",
        already: "You're already on the list. No need to do anything else.",
        invalid: "This link is invalid or has expired. Sign up again from the form at the bottom of the site.",
        error: "Sorry, something went wrong. Please try again in a little while.",
      }}
    />
  );
}
