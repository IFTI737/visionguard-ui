"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/shell/Logo";
import { buttonClass } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#places", label: "For your place" },
  { href: "/pricing", label: "Pricing" },
];

/**
 * On the home page the header sits on the night scene with no background,
 * and gains a solid bar once the visitor scrolls past the first screen.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const home = usePathname() === "/";
  const [solid, setSolid] = useState(!home);

  useEffect(() => {
    if (!home) return;
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [home]);

  const overScene = home && !solid && !open;
  return (
    <header className={`${home ? "fixed" : "sticky"} inset-x-0 top-0 z-40 transition-colors duration-300 ${
      overScene ? "vg-night bg-transparent" : "border-b border-line bg-paper/90 backdrop-blur-md"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className="text-[0.9375rem] text-ink-2 transition-colors hover:text-ink">{l.label}</Link>)}
        </nav>
        <div className="ml-auto hidden items-center gap-1.5 md:flex">
          <ThemeToggle />
          <Link href="/login" className={buttonClass("ghost")}>Log in</Link>
          <Link href="/register" className={buttonClass("primary", "md", "rounded-full px-5")}>Start free</Link>
        </div>
        <div className="ml-auto flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button type="button" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full text-ink hover:bg-pale">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-line bg-paper px-5 pt-2 pb-5 md:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-3.5 text-base text-ink">{l.label}</Link>
          ))}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/login" className={buttonClass("secondary", "lg")}>Log in</Link>
            <Link href="/register" className={buttonClass("primary", "lg")}>Start free</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
