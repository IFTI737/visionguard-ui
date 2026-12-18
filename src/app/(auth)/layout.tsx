import Link from "next/link";
import { Logo } from "@/components/shell/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { AuthScene } from "@/components/auth/AuthScene";

/**
 * Sign-in pages. The form sits on the left; on large screens the right side is a live view of
 * the 3D compound from the home page, so signing in feels like opening the monitor.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="vg-themed auth min-h-dvh bg-paper text-ink lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex min-h-dvh flex-col px-5 py-5 sm:px-10 lg:px-14">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-1">
            <Link href="/" className="rounded-full px-3 py-2 text-sm text-ink-2 transition-colors hover:bg-pale hover:text-ink">Back to home</Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex flex-1 items-center py-12">
          <div className="w-full max-w-[26rem]">{children}</div>
        </main>
        <p className="text-sm text-muted">Demo build with sample data. Every button signs you in.</p>
      </div>
      <aside aria-label="Live view of a demo site" className="sticky top-0 hidden h-dvh p-4 lg:block">
        <AuthScene />
      </aside>
    </div>
  );
}
