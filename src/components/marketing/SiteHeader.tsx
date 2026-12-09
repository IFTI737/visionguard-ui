"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/shell/Logo";
import { buttonClass } from "@/components/ui/Button";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#packs", label: "For your place" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className="text-[0.9375rem] text-ink-2 hover:text-ink">{l.label}</Link>)}
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          <Link href="/login" className={buttonClass("ghost")}>Log in</Link>
          <Link href="/register" className={buttonClass("primary")}>Start free</Link>
        </div>
        <button type="button" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)} className="ml-auto grid size-11 place-items-center rounded-ctl hover:bg-pale md:hidden">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-line px-5 pt-2 pb-5 md:hidden">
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
