import Link from "next/link";

/** Shield with an eye. The pupil is signal lime: the one place the brand shows "what the AI sees". */
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#0e1a2b" />
      <path d="M32 9.5 51 16.5 V30.5 C51 43 42.8 51.6 32 55 21.2 51.6 13 43 13 30.5 V16.5 Z"
        fill="none" stroke="#ffffff" strokeWidth="4.2" strokeLinejoin="round" />
      <path d="M19.5 32.5 C23.4 26.4 27.5 24 32 24 S40.6 26.4 44.5 32.5 C40.6 38.6 36.5 41 32 41 S23.4 38.6 19.5 32.5 Z" fill="#ffffff" />
      <circle cx="32" cy="32.5" r="5.4" fill="#c8f03c" />
      <circle cx="32" cy="32.5" r="2.2" fill="#0e1a2b" />
    </svg>
  );
}

export function Logo({ href = "/", tone = "ink", hideWordOnSmall = false }: { href?: string; tone?: "ink" | "white"; hideWordOnSmall?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="VisionGuard home">
      <LogoMark />
      <span className={`font-wide text-[1.0625rem] font-bold tracking-[-0.02em] ${tone === "white" ? "text-white" : "text-ink"} ${hideWordOnSmall ? "hidden sm:inline" : ""}`}>
        VisionGuard
      </span>
    </Link>
  );
}
