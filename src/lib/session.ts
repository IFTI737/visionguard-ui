"use client";

/**
 * Who is looking at the app.
 *   backend : the layout reads GET /me and GET /members/me on the server and passes it down (ViewerProvider).
 *   demo    : a pretend login. The role switcher shows the app as an owner, guard, viewer, support or admin.
 * This only decides which buttons are shown. The backend checks every request again.
 */
import { createContext, useContext } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useHydrated } from "@/lib/useHydrated";
import { ROLE_PRESETS, type Permission, type PlatformRole, type SiteRole } from "@/lib/permissions";

export type DemoPersona = "owner" | "manager" | "guard" | "viewer" | "support" | "admin";

export const PERSONAS: Record<DemoPersona, { name: string; email: string; platformRole: PlatformRole; siteRole: SiteRole }> = {
  owner: { name: "Rahim Uddin", email: "rahim.owner@demo.com", platformRole: "customer", siteRole: "owner" },
  manager: { name: "Nasrin Akter", email: "nasrin@demo.com", platformRole: "customer", siteRole: "manager" },
  guard: { name: "Karim Mia", email: "karim.guard@demo.com", platformRole: "customer", siteRole: "guard" },
  viewer: { name: "Sumaiya Rahman", email: "sumaiya@demo.com", platformRole: "customer", siteRole: "viewer" },
  support: { name: "Farhana Islam", email: "farhana@visionguard.app", platformRole: "support", siteRole: "viewer" },
  admin: { name: "Iftekhar Bin Shoib", email: "admin@visionguard.app", platformRole: "admin", siteRole: "owner" },
};

interface SessionState {
  signedIn: boolean;
  persona: DemoPersona;
  signIn: (persona?: DemoPersona) => void;
  signOut: () => void;
  setPersona: (persona: DemoPersona) => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      signedIn: false,
      persona: "owner",
      signIn: (persona = "owner") => set({ signedIn: true, persona }),
      signOut: () => set({ signedIn: false }),
      setPersona: (persona) => set({ persona }),
    }),
    { name: "vg-demo-session" },
  ),
);

export interface Viewer {
  name: string;
  email: string;
  platformRole: PlatformRole;
  siteRole: SiteRole;
  permissions: readonly Permission[];
  /** null = every area of the site */
  areas: string[] | null;
}

export const ViewerContext = createContext<Viewer | null>(null);

export function useViewer(): Viewer {
  const real = useContext(ViewerContext);
  const persona = PERSONAS[useSession((s) => s.persona)];
  return real ?? { ...persona, permissions: ROLE_PRESETS[persona.siteRole], areas: null };
}

/** False only in the demo, during the first render, before the chosen role is read from this browser. */
export function useViewerReady() {
  const real = useContext(ViewerContext);
  const hydrated = useHydrated();
  return real !== null || hydrated;
}

export function useCan() {
  const { permissions } = useViewer();
  return (perm: Permission) => permissions.includes(perm);
}

/** Where a persona lands after logging in. */
export function homeFor(persona: DemoPersona) {
  if (persona === "support" || persona === "admin") return "/admin/tickets";
  return "/sites";
}
