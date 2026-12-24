import { Suspense, type ReactNode } from "react";
import { getPlans, type Plan } from "@/lib/api";
import { Skeleton } from "@/components/ui/Skeleton";

async function Loaded({ children }: { children: (plans: Plan[]) => ReactNode }) {
  const found = await getPlans().catch((error) => {
    if ((error as { digest?: string }).digest === "VG_503") return null; // the server is off
    throw error;
  });
  return found ? children(found) : <p className="text-[0.9375rem] text-muted">The prices can’t be loaded right now. Please try again in a minute.</p>;
}

/** Plans on the public pages. The rest of the page shows at once; this part follows. */
export function Catalog({ children, fallback }: { children: (plans: Plan[]) => ReactNode; fallback?: ReactNode }) {
  return <Suspense fallback={fallback ?? <Skeleton className="h-80 w-full" />}><Loaded>{children}</Loaded></Suspense>;
}
