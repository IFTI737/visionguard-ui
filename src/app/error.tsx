"use client";

import { LoadError } from "@/components/ui/States";

/** Last stop: the frame of the app itself could not load. */
export default function RootError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <div className="vg-app min-h-dvh bg-pale px-6 text-ink"><LoadError error={error} retry={retry} home="/" /></div>;
}
