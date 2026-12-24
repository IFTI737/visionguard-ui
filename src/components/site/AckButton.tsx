"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { FormError, useAction } from "@/components/ui/Actions";
import { Button } from "@/components/ui/Button";
import { acknowledgeByLink } from "@/resources/alert/service/alert.actions";

export function AckButton({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const { pending, error, run } = useAction();
  if (done) return <p role="status" className="mt-6 rounded-panel bg-success-tint px-4 py-3 text-success">Thanks. Everyone else now knows you’re on it, and nobody will be called.</p>;
  return (
    <div className="mt-6 flex flex-col gap-3">
      {error && <FormError>{error}</FormError>}
      <Button size="lg" className="w-full" disabled={pending} onClick={() => run(() => acknowledgeByLink(token), () => setDone(true))}>{pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}I’m checking</Button>
    </div>
  );
}
