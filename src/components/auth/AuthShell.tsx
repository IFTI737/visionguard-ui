"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/shell/Logo";
import { isLive } from "@/lib/data-source";
import { ThemeToggle, useTheme } from "@/components/theme/ThemeToggle";

const AuthWorld = dynamic(() => import("./AuthWorld"), { ssr: false, loading: () => null });

/** Pages whose form sits on the right, with the camera rig on the left. */
const RIGHT = ["/register", "/verify-email"];

function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * One continuous sign-in screen. This lives in the (auth) layout, so it stays mounted while the
 * visitor moves between log in and register: the 3D scene keeps running, the card slides to the
 * other side, and only the form inside it changes.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const right = RIGHT.includes(path);
  const day = useTheme() === "light";
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const vis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  return (
    <div className="vg-themed auth relative min-h-dvh overflow-hidden bg-paper text-ink">
      <div className="fixed inset-0">
        <AuthWorld day={day} side={right ? -1 : 1} animate={!reduced} active={visible} />
      </div>
      {/* Soft wash on the form side so the card reads on any part of the scene. */}
      <div aria-hidden className={`auth-wash pointer-events-none fixed inset-0 ${right ? "auth-wash-right" : ""}`} />

      <header className="relative z-20 flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
        <Logo />
        <div className="flex items-center gap-1">
          <Link href="/" className="rounded-full px-3 py-2 text-sm text-ink-2 transition-colors hover:bg-pale hover:text-ink">Back to home</Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="auth-track relative z-10 flex min-h-[calc(100dvh-10rem)] items-center px-4 pb-8 sm:px-8 lg:px-12">
        <div className="auth-card w-full max-w-[30rem]" data-right={right}>
          <div key={path} className="auth-swap rounded-[22px] border border-line bg-paper/80 p-7 shadow-[0_30px_80px_-30px] shadow-ink/25 backdrop-blur-xl sm:p-10"
            data-dir={right ? "r" : "l"}>
            {children}
          </div>
        </div>
      </main>

      {!isLive && <p className="relative z-10 px-5 pb-5 text-sm text-muted sm:px-8 lg:px-12">Demo with sample data. Every button logs you in.</p>}
    </div>
  );
}
