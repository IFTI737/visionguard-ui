"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { isLive } from "@/lib/data-source";

const EVERY_MS = 20_000;

/**
 * Asks the server for new data every 20 seconds, so an incident appears without reloading the page.
 * It waits while the tab is hidden, while a dialog is open and while somebody is typing.
 */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    if (!isLive) return;
    const refresh = () => {
      const typing = document.activeElement?.matches("input, textarea, select");
      if (document.visibilityState === "visible" && !typing && !document.querySelector("dialog[open]")) router.refresh();
    };
    const timer = setInterval(refresh, EVERY_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [router]);
  return null;
}
