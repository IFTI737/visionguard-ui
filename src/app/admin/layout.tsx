import { Suspense } from "react";
import { AccountViewer } from "@/components/shell/AccountViewer";
import { AppFrame } from "@/components/shell/AppFrame";
import { AppSkeleton } from "@/components/ui/Skeleton";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <AccountViewer><AppFrame kind="admin">{children}</AppFrame></AccountViewer>
    </Suspense>
  );
}
