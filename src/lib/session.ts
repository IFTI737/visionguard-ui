"use client";

/**
 * Dummy login. Clicking "Log in" just flips signedIn; nothing is checked.
 * The demo role switcher lets you see the app as an owner, guard, viewer, support or admin.
 * Later this store will hold the JWT pair from POST /auth/login instead.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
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

export function usePersona() {
  const persona = useSession((s) => s.persona);
  return { key: persona, ...PERSONAS[persona] };
}

export function useCan() {
  const { siteRole } = usePersona();
  return (perm: Permission) => ROLE_PRESETS[siteRole].includes(perm);
}

/** Where a persona lands after logging in. */
export function homeFor(persona: DemoPersona) {
  if (persona === "support" || persona === "admin") return "/admin/tickets";
  return "/sites";
}
