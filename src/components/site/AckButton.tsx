"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function AckButton() {
  const [done, setDone] = useState(false);
  return done ? (
    <p role="status" className="mt-6 rounded-panel border border-success/30 bg-success-tint px-4 py-3 text-success">
      Thanks. Everyone else now knows you&rsquo;re on it, and nobody will be called.
    </p>
  ) : (
    <Button size="lg" className="mt-6 w-full" onClick={() => setDone(true)}>I&rsquo;ve seen it</Button>
  );
}
