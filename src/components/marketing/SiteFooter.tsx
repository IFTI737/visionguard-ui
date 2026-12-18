import Link from "next/link";
import { Logo } from "@/components/shell/Logo";

const COLS = [
  { title: "Product", links: [["How it works", "/#how"], ["For your place", "/#places"], ["Pricing", "/pricing"]] },
  { title: "Account", links: [["Log in", "/login"], ["Create an account", "/register"], ["Support", "/support"]] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted">
            AI monitoring for the CCTV you already own. Built in Dhaka. Grameenphone Future Maker 2026 semi-finalist.
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <h2 className="text-sm font-semibold text-ink">{c.title}</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {c.links.map(([l, h]) => <li key={h}><Link href={h} className="text-sm text-ink-2 hover:text-brand">{l}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-5 py-5 text-2xs text-muted sm:px-8">© 2026 VisionGuard. Demo build with sample data.</p>
      </div>
    </footer>
  );
}
