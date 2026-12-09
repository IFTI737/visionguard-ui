import { Logo } from "@/components/shell/Logo";
import { VideoWell, WALKWAY_BOXES } from "@/components/ui/VideoWell";

const WALKWAY_ZONE: [number, number][] = [[0.55, 0.32], [0.82, 0.3], [0.9, 0.98], [0.6, 0.98]];

/** Sign-in pages: form on the left, a real camera frame on the right (desktop only). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Logo />
        <main className="flex flex-1 items-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <p className="text-2xs text-muted">Demo build. No real accounts, every button signs you in.</p>
      </div>
      <aside className="relative hidden flex-col justify-end bg-night p-10 lg:flex">
        <div className="absolute inset-0 flex items-center px-10">
          <div className="w-full">
            <VideoWell src="/demo/walkway-person.jpg" alt="Walkway camera with one person detected inside a restricted zone"
              name="Side walkway" sourceRef="192.168.0.64:554" time="21:22:15" boxes={WALKWAY_BOXES}
              zone={WALKWAY_ZONE} zoneAlert sizes="50vw" priority />
          </div>
        </div>
        <p className="relative max-w-md text-lg leading-snug text-white/85">
          Person in &ldquo;Walkway after dark&rdquo; at 9:22 pm. Karim was told in the app, Rahim on Telegram. Nobody had to watch the screen.
        </p>
      </aside>
    </div>
  );
}
