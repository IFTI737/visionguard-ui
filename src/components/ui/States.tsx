"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Lock, RefreshCw, ServerOff, TriangleAlert } from "lucide-react";
import { Button, buttonClass } from "./Button";

/** What a page shows when loading it failed. The number comes from ApiError (see src/lib/api-client.ts). */
export function LoadError({ error, retry, home }: { error: Error & { digest?: string }; retry: () => void; home: string }) {
  useEffect(() => { console.error(error); }, [error]);
  const kind = error.digest === "VG_403" ? "locked" : error.digest === "VG_503" ? "down" : "broken";
  const { icon: Icon, title, body } = {
    locked: { icon: Lock, title: "You don't have access to this page", body: "Your role on this site doesn't include it. The site owner can change that in Members." },
    down: { icon: ServerOff, title: "Can't reach the VisionGuard server", body: "Your cameras keep recording on their own box. This page will work again as soon as the server answers." },
    broken: { icon: TriangleAlert, title: "This page didn't load", body: "Something went wrong on our side. Trying again usually fixes it." },
  }[kind];
  return (
    <div className="flex max-w-md flex-col items-start gap-3 py-16" role="alert">
      <Icon className="size-6 text-muted" aria-hidden />
      <h1 className="type-heading text-xl text-ink">{title}</h1>
      <p className="text-[0.9375rem] text-muted">{body}</p>
      <div className="mt-2 flex gap-2">
        {kind !== "locked" && <Button onClick={retry}><RefreshCw className="size-4" aria-hidden /> Try again</Button>}
        <Link href={home} className={buttonClass(kind === "locked" ? "secondary" : "ghost")}>Go back</Link>
      </div>
    </div>
  );
}
