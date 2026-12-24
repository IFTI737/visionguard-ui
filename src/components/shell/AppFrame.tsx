"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown, LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Logo, LogoMark } from "./Logo";
import { Toaster } from "@/components/ui/Toast";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { accountNav, adminNav, siteNav, siteTabs, type NavGroup, type NavItem } from "./nav";
import { AutoRefresh } from "./AutoRefresh";
import { QuickSearch } from "./QuickSearch";
import { isLive } from "@/lib/data-source";
import { ROLE_LABEL } from "@/lib/permissions";
import { signOutOfBackend } from "@/resources/auth/service/auth.service";
import { PERSONAS, homeFor, useCan, useSession, useViewer, useViewerReady, type DemoPersona } from "@/lib/session";

type Kind = "site" | "account" | "admin";
interface SiteLite { id: string; name: string }
/** What the header and the menu say about this site. */
export interface SiteState { paused: boolean; camerasOnline: number; camerasTotal: number; openIncidents: number; waitingAlerts: number }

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
  kind, siteId, sites = [], state, children,
}: {
  kind: Kind;
  siteId?: string;
  sites?: SiteLite[];
  state?: SiteState;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const ready = useViewerReady();
  const signedIn = useSession((s) => s.signedIn);
  const viewer = useViewer();
  const can = useCan();
  // The drawer remembers the page it was opened on, so it closes by itself after navigating.
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const drawer = drawerPath === pathname;
  const setDrawer = (open: boolean) => setDrawerPath(open ? pathname : null);
  const [rail, setRail] = useState(false);

  // Demo only. With the backend, src/proxy.ts checks the login before the page is even made.
  useEffect(() => {
    if (!isLive && ready && !signedIn) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, signedIn, router, pathname]);

  const rawGroups = kind === "site" ? siteNav(siteId!) : kind === "admin" ? adminNav : accountNav;
  const groups = rawGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => {
        if (!ready) return true;
        if (i.adminOnly && viewer.platformRole !== "admin") return false;
        return !i.perm || can(i.perm);
      }),
    }))
    .filter((g) => g.items.length > 0);
  const current = activeHref(pathname, groups);

  const staffOnly = kind === "admin" && ready && viewer.platformRole === "customer";

  const counts = { incidents: state?.openIncidents ?? 0, alerts: state?.waitingAlerts ?? 0 };

  return (
    <div className="vg-app min-h-dvh bg-pale text-ink">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-ctl focus:bg-action focus:px-4 focus:py-2 focus:text-on-action">Skip to the page</a>
      {/* The menu sits on the same ground as the page: full on desktop, icons on tablet, a drawer on phones. */}
      <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col md:flex ${rail ? "w-16" : "w-16 lg:w-60"}`}>
        <div className={`flex h-16 shrink-0 items-center ${rail ? "justify-center" : "justify-center px-5 lg:justify-start"}`}>
          <span className={rail ? "" : "lg:hidden"}><Link href="/" aria-label="VisionGuard home"><LogoMark /></Link></span>
          {!rail && <span className="hidden lg:inline"><Logo /></span>}
        </div>
        {kind === "site" && !rail && <div className="hidden px-3 pb-2 lg:block"><SiteSwitcher siteId={siteId!} sites={sites} /></div>}
        <SideNav groups={groups} current={current} compact={rail} counts={counts} />
        <button type="button" onClick={() => setRail((r) => !r)} aria-label={rail ? "Show menu names" : "Show icons only"}
          className="hidden h-12 items-center px-6 text-muted hover:text-ink lg:flex">
          {rail ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
        </button>
      </aside>

      {/* Phone drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-night/60" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col bg-paper">
            <div className="flex h-16 items-center justify-between px-5">
              <Logo />
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="grid size-10 place-items-center rounded-ctl hover:bg-pale"><X className="size-5" /></button>
            </div>
            {kind === "site" && <div className="px-3 pb-2"><SiteSwitcher siteId={siteId!} sites={sites} /></div>}
            <SideNav groups={groups} current={current} compact={false} counts={counts} />
          </div>
        </div>
      )}

      <div className={`flex min-h-dvh flex-col ${rail ? "md:pl-16" : "md:pl-16 lg:pl-60"}`}>
        <header className="sticky top-0 z-20 bg-pale/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2 px-3 sm:px-6 lg:px-8">
            <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="grid size-10 place-items-center rounded-ctl hover:bg-paper md:hidden"><Menu className="size-5" /></button>
            {kind === "site" && <div className="hidden min-w-0 md:block lg:hidden"><SiteSwitcher siteId={siteId!} sites={sites} inline /></div>}
            {state && <Watching state={state} href={`/sites/${siteId}/cameras`} />}
            {kind === "admin" && <span className="text-sm font-medium text-ink-2">Staff console</span>}
            <div className="ml-auto flex items-center gap-1">
              <QuickSearch groups={groups} searchHref={kind === "site" ? `/sites/${siteId}/search` : undefined} />
              <ThemeToggle />
              <UserMenu siteId={siteId} />
            </div>
          </div>
        </header>

        <main id="content" className="flex-1 pb-20 md:pb-0">
          <div className="mx-auto w-full max-w-7xl px-4 pt-4 pb-10 sm:px-6 lg:px-8">
            {staffOnly ? <StaffOnly /> : children}
          </div>
        </main>
      </div>

      {kind === "site" && <BottomTabs siteId={siteId!} pathname={pathname} counts={counts} />}
      <AutoRefresh />
      <Toaster />
    </div>
  );
}

/** The one thing people check first: is it on, and can it see? */
function Watching({ state, href }: { state: SiteState; href: string }) {
  const blind = state.camerasTotal - state.camerasOnline;
  const [dot, text] = state.paused ? ["bg-warn-fill", "Paused, no alerts"] : state.camerasTotal === 0 ? ["bg-line-strong", "No cameras yet"] : blind ? ["bg-warn-fill", `${blind} camera${blind > 1 ? "s" : ""} can’t see`] : ["bg-success", "Watching"];
  return (
    <Link href={href} className="flex h-9 min-w-0 items-center gap-2 rounded-ctl px-2 text-sm text-ink-2 hover:bg-paper hover:text-ink">
      <span aria-hidden className={`size-2 shrink-0 rounded-full ${dot}`} />
      <span className="truncate">{text}</span>
      {state.camerasTotal > 0 && <span className="hidden text-muted sm:inline">{state.camerasOnline} of {state.camerasTotal} cameras</span>}
    </Link>
  );
}

type Counts = Record<"incidents" | "alerts", number>;

function SideNav({ groups, current, compact, counts }: { groups: NavGroup[]; current: string; compact: boolean; counts: Counts }) {
  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-2 [scrollbar-width:thin]">
      {groups.map((g) => (
        <div key={g.label} className="mb-3">
          <p className={`mb-1 px-3 text-2xs text-muted ${compact ? "hidden" : "md:hidden lg:block"}`}>{g.label}</p>
          <ul className="flex flex-col">
            {g.items.map((item) => {
              const active = item.href === current;
              const Icon = item.icon;
              const count = item.count ? counts[item.count] : 0;
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={active ? "page" : undefined} title={compact ? item.label : undefined}
                    className={`relative flex h-9 items-center lg:h-8 gap-3 rounded-ctl px-3 text-sm transition-colors ${
                      active ? "bg-paper font-medium text-ink shadow-[0_0_0_1px_var(--color-line)]" : "text-ink-2 hover:text-ink"
                    } ${compact ? "justify-center" : "md:justify-center lg:justify-start"}`}>
                    <Icon className={`size-[1.125rem] shrink-0 ${active ? "text-brand" : "text-muted"}`} aria-hidden />
                    <span className={compact ? "sr-only" : "flex-1 md:sr-only lg:not-sr-only lg:flex-1"}>{item.label}</span>
                    {count > 0 && (
                      <span className={compact ? "absolute top-1 right-1 size-2 rounded-full bg-danger" : "text-2xs font-semibold text-danger tabular-nums md:absolute md:top-1 md:right-1 lg:static"}>
                        <span className={compact ? "sr-only" : ""}>{count}</span><span className="sr-only"> waiting</span>
                      </span>
                    )}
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
        className={`flex w-full items-center gap-2 rounded-ctl text-left hover:bg-paper ${inline ? "h-9 px-2" : "h-10 px-3"}`}>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{current?.name ?? "Choose a site"}</span>
        <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden />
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

function UserMenu({ siteId }: { siteId?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const ready = useViewerReady();
  const viewer = useViewer();
  const persona = useSession((s) => s.persona);
  const setPersona = useSession((s) => s.setPersona);
  const signOut = useSession((s) => s.signOut);
  useOutside(ref, () => setOpen(false));
  const initials = viewer.name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  const role = viewer.platformRole !== "customer" ? PERSONA_LABEL[viewer.platformRole] : siteId ? ROLE_LABEL[viewer.siteRole] : viewer.email;

  async function logOut() {
    if (!isLive) { signOut(); return router.push("/login"); }
    await signOutOfBackend().catch(() => null);
    window.location.assign("/login"); // a full load, so nothing of this person stays in memory
  }

  const row = "block w-full rounded-ctl px-3 py-2 text-left text-sm hover:bg-pale";
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen((o) => !o)} className="grid size-10 place-items-center rounded-full">
        <span className="grid size-8 place-items-center rounded-full bg-ink text-xs font-semibold text-paper">{ready ? initials : ""}</span>
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-1 w-64 rounded-panel border border-line bg-paper p-1 shadow-lg shadow-night/10">
          <div className="px-3 py-2.5"><p className="text-sm font-semibold text-ink">{viewer.name}</p><p className="truncate text-2xs text-muted">{role}</p></div>
          <div className="mb-1 border-t border-line" />
          <Link href="/sites" onClick={() => setOpen(false)} className={row}>My sites</Link>
          <Link href="/account" onClick={() => setOpen(false)} className={row}>Account settings</Link>
          <Link href="/support" onClick={() => setOpen(false)} className={row}>Help and support</Link>
          {viewer.platformRole !== "customer" && <Link href="/admin/tickets" onClick={() => setOpen(false)} className={row}>Staff console</Link>}
          {!isLive && (
            <>
              <div className="my-1 border-t border-line" />
              <p className="px-3 pt-2 pb-1 text-2xs text-muted">Demo: view the app as</p>
              {PERSONA_ORDER.map((p) => (
                <button key={p} type="button" className={`${row} flex items-center gap-2`}
                  onClick={() => { setPersona(p); setOpen(false); if (p === "support" || p === "admin") router.push(homeFor(p)); }}>
                  <span className="flex-1">{PERSONA_LABEL[p]} <span className="text-muted">{PERSONAS[p].name.split(" ")[0]}</span></span>
                  {persona === p && <Check className="size-4 text-brand" aria-label="Current" />}
                </button>
              ))}
            </>
          )}
          <div className="my-1 border-t border-line" />
          <button type="button" onClick={logOut} className={`${row} flex items-center gap-2 text-danger hover:bg-danger-tint`}><LogOut className="size-4" aria-hidden /> Log out</button>
        </div>
      )}
    </div>
  );
}

function BottomTabs({ siteId, pathname, counts }: { siteId: string; pathname: string; counts: Counts }) {
  const can = useCan();
  const ready = useViewerReady();
  const tabs = siteTabs(siteId).filter((t) => !ready || !t.perm || can(t.perm));
  return (
    <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map((t) => {
          const active = isActive(pathname, t);
          const Icon = t.icon;
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={active ? "page" : undefined}
                className={`relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${active ? "text-brand-dark" : "text-muted"}`}>
                {t.count && counts[t.count] > 0 && <span className="absolute top-2 left-1/2 ml-2 size-2 rounded-full bg-danger" aria-hidden />}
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
        The staff console is for VisionGuard support and admin accounts.{!isLive && " Switch the demo role to Support staff or Platform admin from the account menu."}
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
