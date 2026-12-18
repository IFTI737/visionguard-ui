"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, Check, ChevronDown, ChevronsLeft, ChevronsRight, LogOut, Menu, X } from "lucide-react";
import { Logo, LogoMark } from "./Logo";
import { Toaster } from "@/components/ui/Toast";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { accountNav, adminNav, siteNav, siteTabs, type NavGroup, type NavItem } from "./nav";
import { PERSONAS, homeFor, useCan, usePersona, useSession, type DemoPersona } from "@/lib/session";
import { useHydrated } from "@/lib/useHydrated";

type Kind = "site" | "account" | "admin";
interface SiteLite { id: string; name: string; mode: string }

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Pick the deepest matching item so "Members" and "Call list" are never both highlighted. */
function activeHref(pathname: string, groups: NavGroup[]) {
  let best = "";
  for (const g of groups) for (const i of g.items) if (isActive(pathname, i) && i.href.length > best.length) best = i.href;
  return best;
}

export function AppFrame({
  kind, siteId, sites = [], children,
}: {
  kind: Kind;
  siteId?: string;
  sites?: SiteLite[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const signedIn = useSession((s) => s.signedIn);
  const persona = usePersona();
  const can = useCan();
  // The drawer remembers the page it was opened on, so it closes by itself after navigating.
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const drawer = drawerPath === pathname;
  const setDrawer = (open: boolean) => setDrawerPath(open ? pathname : null);
  const [rail, setRail] = useState(false);

  // Dummy auth: anyone who has not clicked "Log in" goes to the login page.
  useEffect(() => {
    if (hydrated && !signedIn) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [hydrated, signedIn, router, pathname]);

  const rawGroups = kind === "site" ? siteNav(siteId!) : kind === "admin" ? adminNav : accountNav;
  const groups = rawGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => {
        if (!hydrated) return true;
        if (i.adminOnly && persona.platformRole !== "admin") return false;
        return !i.perm || can(i.perm);
      }),
    }))
    .filter((g) => g.items.length > 0);
  const current = activeHref(pathname, groups);

  const staffOnly = kind === "admin" && hydrated && persona.platformRole === "customer";

  return (
    <div className="vg-app min-h-dvh bg-pale text-ink">
      {/* Sidebar: full on desktop, icon rail on tablet, hidden on phones (drawer instead). */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-paper md:flex ${rail ? "w-16" : "w-16 lg:w-60"}`}
      >
        <div className={`flex h-14 shrink-0 items-center border-b border-line ${rail ? "justify-center" : "justify-center px-4 lg:justify-start"}`}>
          <span className={rail ? "" : "lg:hidden"}><Link href="/" aria-label="VisionGuard home"><LogoMark /></Link></span>
          {!rail && <span className="hidden lg:inline"><Logo /></span>}
        </div>
        {kind === "site" && !rail && (
          <div className="hidden border-b border-line p-3 lg:block">
            <SiteSwitcher siteId={siteId!} sites={sites} />
          </div>
        )}
        <SideNav groups={groups} current={current} compact={rail} />
        <button
          type="button"
          onClick={() => setRail((r) => !r)}
          className="hidden h-11 items-center gap-2 border-t border-line px-5 text-sm text-muted hover:text-ink lg:flex"
          aria-label={rail ? "Expand sidebar" : "Collapse sidebar"}
        >
          {rail ? <ChevronsRight className="size-4" /> : <><ChevronsLeft className="size-4" /> Collapse</>}
        </button>
      </aside>

      {/* Phone drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-night/50" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col bg-paper">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <Logo />
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="grid size-10 place-items-center rounded-ctl hover:bg-pale">
                <X className="size-5" />
              </button>
            </div>
            {kind === "site" && <div className="border-b border-line p-3"><SiteSwitcher siteId={siteId!} sites={sites} /></div>}
            <SideNav groups={groups} current={current} compact={false} />
          </div>
        </div>
      )}

      <div className={`flex min-h-dvh flex-col ${rail ? "md:pl-16" : "md:pl-16 lg:pl-60"}`}>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-paper/95 px-3 backdrop-blur sm:px-5">
          <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu"
            className="grid size-10 place-items-center rounded-ctl hover:bg-pale md:hidden">
            <Menu className="size-5" />
          </button>
          <div className="md:hidden"><LogoMark /></div>
          {kind === "site" && (
            <div className="hidden min-w-0 md:block lg:hidden"><SiteSwitcher siteId={siteId!} sites={sites} inline /></div>
          )}
          {kind === "admin" && <span className="hidden text-sm font-medium text-ink-2 md:inline">Staff console</span>}
          {kind === "account" && <span className="hidden text-sm font-medium text-ink-2 md:inline">Your account</span>}
          <div className="ml-auto flex items-center gap-1">
            {kind === "site" && hydrated && can("alerts.receive") && (
              <Link href={`/sites/${siteId}/alerts`} aria-label="Alerts, 2 active"
                className="relative grid size-10 place-items-center rounded-ctl text-ink-2 hover:bg-pale">
                <Bell className="size-5" />
                <span className="absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[11px] font-semibold leading-4 text-on-action">2</span>
              </Link>
            )}
            <ThemeToggle />
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 pb-20 md:pb-0">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {staffOnly ? <StaffOnly /> : children}
          </div>
        </main>
      </div>

      {kind === "site" && <BottomTabs siteId={siteId!} pathname={pathname} />}
      <Toaster />
    </div>
  );
}

function SideNav({ groups, current, compact }: { groups: NavGroup[]; current: string; compact: boolean }) {
  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-2 py-3">
      {groups.map((g) => (
        <div key={g.label} className="mb-4">
          <p className={`mb-1 px-3 text-2xs font-medium text-muted ${compact ? "hidden" : "md:hidden lg:block"}`}>{g.label}</p>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((item) => {
              const active = item.href === current;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    title={item.label}
                    className={`relative flex h-10 items-center gap-3 rounded-ctl px-3 text-sm transition-colors ${
                      active ? "bg-brand-tint font-medium text-brand-dark" : "text-ink-2 hover:bg-pale hover:text-ink"
                    } ${compact ? "justify-center" : "md:justify-center lg:justify-start"}`}
                  >
                    {active && <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand" />}
                    <Icon className="size-[1.125rem] shrink-0" aria-hidden />
                    <span className={compact ? "sr-only" : "md:sr-only lg:not-sr-only"}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SiteSwitcher({ siteId, sites, inline = false }: { siteId: string; sites: SiteLite[]; inline?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = sites.find((s) => s.id === siteId);
  useOutside(ref, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center gap-2 rounded-ctl text-left hover:bg-pale ${inline ? "h-10 px-2" : "border border-line px-3 py-2"}`}>
        <span className="min-w-0 flex-1">
          {!inline && <span className="block text-2xs text-muted">Site</span>}
          <span className="block truncate text-sm font-medium text-ink">{current?.name ?? "Choose a site"}</span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
      </button>
      {open && (
        <div className="absolute left-0 z-40 mt-1 w-72 max-w-[85vw] rounded-panel border border-line bg-paper p-1 shadow-lg shadow-night/10">
          {sites.map((s) => (
            <Link key={s.id} href={`/sites/${s.id}`} onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-ctl px-3 py-2.5 text-sm hover:bg-pale">
              <span className="min-w-0 flex-1 truncate">{s.name}</span>
              {s.id === siteId && <Check className="size-4 text-brand" aria-label="Current site" />}
            </Link>
          ))}
          <div className="my-1 border-t border-line" />
          <Link href="/onboarding" className="block rounded-ctl px-3 py-2.5 text-sm text-brand hover:bg-pale">Add a new site</Link>
        </div>
      )}
    </div>
  );
}

const PERSONA_ORDER: DemoPersona[] = ["owner", "manager", "guard", "viewer", "support", "admin"];
const PERSONA_LABEL: Record<DemoPersona, string> = {
  owner: "Site owner", manager: "Site manager", guard: "Guard", viewer: "Viewer", support: "Support staff", admin: "Platform admin",
};

function UserMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const hydrated = useHydrated();
  const persona = usePersona();
  const setPersona = useSession((s) => s.setPersona);
  const signOut = useSession((s) => s.signOut);
  useOutside(ref, () => setOpen(false));
  const initials = persona.name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen((o) => !o)}
        className="flex h-10 items-center gap-2 rounded-ctl pr-1.5 pl-1 hover:bg-pale">
        <span className="grid size-8 place-items-center rounded-full bg-ink text-xs font-semibold text-paper">{hydrated ? initials : ""}</span>
        <span className="hidden text-left sm:block">
          <span className="block text-sm leading-4 font-medium text-ink">{hydrated ? persona.name : " "}</span>
          <span className="block text-2xs text-muted">{hydrated ? PERSONA_LABEL[persona.key] : " "}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted sm:block" aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-1 w-64 rounded-panel border border-line bg-paper p-1 shadow-lg shadow-night/10">
          <div className="px-3 pt-2 pb-1 text-2xs text-muted">Demo: view the app as</div>
          {PERSONA_ORDER.map((p) => (
            <button key={p} type="button"
              onClick={() => { setPersona(p); setOpen(false); if (p === "support" || p === "admin") router.push(homeFor(p)); }}
              className="flex w-full items-center gap-2 rounded-ctl px-3 py-2 text-left text-sm hover:bg-pale">
              <span className="flex-1">{PERSONA_LABEL[p]} <span className="text-muted">· {PERSONAS[p].name.split(" ")[0]}</span></span>
              {persona.key === p && <Check className="size-4 text-brand" aria-label="Current" />}
            </button>
          ))}
          <div className="my-1 border-t border-line" />
          <Link href="/sites" onClick={() => setOpen(false)} className="block rounded-ctl px-3 py-2 text-sm hover:bg-pale">My sites</Link>
          <Link href="/account" onClick={() => setOpen(false)} className="block rounded-ctl px-3 py-2 text-sm hover:bg-pale">Account settings</Link>
          <Link href="/support" onClick={() => setOpen(false)} className="block rounded-ctl px-3 py-2 text-sm hover:bg-pale">Help and support</Link>
          {(persona.platformRole !== "customer") && (
            <Link href="/admin/tickets" onClick={() => setOpen(false)} className="block rounded-ctl px-3 py-2 text-sm hover:bg-pale">Staff console</Link>
          )}
          <div className="my-1 border-t border-line" />
          <button type="button" onClick={() => { signOut(); router.push("/login"); }}
            className="flex w-full items-center gap-2 rounded-ctl px-3 py-2 text-left text-sm text-danger hover:bg-danger-tint">
            <LogOut className="size-4" aria-hidden /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

function BottomTabs({ siteId, pathname }: { siteId: string; pathname: string }) {
  const can = useCan();
  const hydrated = useHydrated();
  const tabs = siteTabs(siteId).filter((t) => !hydrated || !t.perm || can(t.perm));
  return (
    <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map((t) => {
          const active = isActive(pathname, t);
          const Icon = t.icon;
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={active ? "page" : undefined}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${active ? "text-brand-dark" : "text-muted"}`}>
                <Icon className="size-5" aria-hidden />
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function StaffOnly() {
  return (
    <div className="max-w-md py-16">
      <h1 className="type-heading text-xl text-ink">Staff only</h1>
      <p className="mt-2 text-sm text-muted">
        The staff console is for VisionGuard support and admin accounts. Switch the demo role to Support staff or Platform admin from the account menu.
      </p>
    </div>
  );
}

function useOutside(ref: React.RefObject<HTMLElement | null>, onOutside: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOutside(); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onOutside(); };
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [ref, onOutside]);
}
