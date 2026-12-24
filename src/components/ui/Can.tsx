"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useCan, useViewer, useViewerReady } from "@/lib/session";
import type { Permission } from "@/lib/permissions";
import { buttonClass } from "./Button";

/** Shows children only when the person has the permission. */
export function Can({ perm, children, fallback = null }: { perm: Permission; children: React.ReactNode; fallback?: React.ReactNode }) {
  const can = useCan();
  const ready = useViewerReady();
  if (!ready) return null;
  return <>{can(perm) ? children : fallback}</>;
}

/** Page-level check: the 403 screen from the Master Page Plan. */
export function RequirePermission({ perm, children, backHref }: { perm: Permission; children: React.ReactNode; backHref: string }) {
  const can = useCan();
  const ready = useViewerReady();
  if (ready && !can(perm)) return <Forbidden backHref={backHref} />;
  return <>{children}</>;
}

export function Forbidden({ backHref }: { backHref: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-start gap-3 py-16">
      <Lock className="size-6 text-muted" aria-hidden />
      <h1 className="type-heading text-xl text-ink">You don&rsquo;t have access to this page</h1>
      <p className="text-sm text-muted">
        Your role on this site doesn&rsquo;t include this permission. Ask the site owner to add it from Members.
      </p>
      <Link href={backHref} className={buttonClass("secondary", "md", "mt-2")}>Back to overview</Link>
    </div>
  );
}

/** For admin-only actions inside the staff console (support staff see the page but not these). */
export function AdminOnly({ children, fallback = null }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const ready = useViewerReady();
  const role = useViewer().platformRole;
  if (!ready) return null;
  return <>{role === "admin" ? children : fallback}</>;
}

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const ready = useViewerReady();
  const role = useViewer().platformRole;
  if (ready && role !== "admin") {
    return (
      <div className="max-w-md py-16">
        <h1 className="type-heading text-xl text-ink">Admins only</h1>
        <p className="mt-2 text-sm text-muted">Support staff can work tickets, sites and users. Platform numbers are for admins.</p>
      </div>
    );
  }
  return <>{children}</>;
}
