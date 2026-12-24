"use client";

import { ViewerContext, type Viewer } from "@/lib/session";

export function ViewerProvider({ viewer, children }: { viewer: Viewer | null; children: React.ReactNode }) {
  return <ViewerContext value={viewer}>{children}</ViewerContext>;
}
