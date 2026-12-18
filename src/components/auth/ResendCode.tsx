"use client";

import { useState } from "react";

export function ResendCode() {
  const [sent, setSent] = useState(false);
  return (
    <p className="mt-5 text-sm text-muted" aria-live="polite">
      {sent ? "A new code is on its way." : (
        <>Didn&rsquo;t get it? <button type="button" onClick={() => setSent(true)} className="font-medium text-brand-dark underline-offset-4 hover:underline">Send a new code</button></>
      )}
    </p>
  );
}
