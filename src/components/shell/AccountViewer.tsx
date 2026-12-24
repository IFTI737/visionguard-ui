import { ViewerProvider } from "@/components/shell/ViewerProvider";
import { getMe } from "@/lib/api";
import { isLive } from "@/lib/data-source";

/** For pages that don't belong to one site: the person is known, a site role is not. */
export async function AccountViewer({ children }: { children: React.ReactNode }) {
  if (!isLive) return <ViewerProvider viewer={null}>{children}</ViewerProvider>;
  const me = await getMe();
  return <ViewerProvider viewer={{ name: me.name, email: me.email, platformRole: me.role, siteRole: "viewer", permissions: [], areas: null }}>{children}</ViewerProvider>;
}
