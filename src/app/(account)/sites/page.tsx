import Link from "next/link";
import type { Metadata } from "next";
import { getMySites, listCameras, listIncidents } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState, Panel } from "@/components/ui/Panel";
import { VideoWell } from "@/components/ui/VideoWell";
import { feed } from "@/lib/feed";

export const metadata: Metadata = { title: "Your sites" };

export default async function SitesPage() {
  const sites = await getMySites();
  const rows = await Promise.all(sites.map(async (s) => {
    if (s.status === "suspended") return { site: s, cams: [], open: 0 }; // closed for members, nothing more to read
    const [cams, inc] = await Promise.all([listCameras(s.id), listIncidents(s.id, "open")]);
    return { site: s, cams, open: inc.total };
  }));
  return (
    <>
      <PageHeader title="Your sites" description="Pick a place to open. Each site has its own cameras, team and plan."
        actions={<LinkButton href="/onboarding">Add a site</LinkButton>} />
      {rows.length === 0 && <Panel flush><EmptyState title="Add your first site" body="A site is one place you want to watch: your house, a farm, a shop." action={<LinkButton href="/onboarding">Add a site</LinkButton>} /></Panel>}
      <ul className="grid gap-5 md:grid-cols-2">
        {rows.map(({ site, cams, open }) => (
          <li key={site.id}>
            <Link href={`/sites/${site.id}`} className="group block overflow-hidden rounded-panel border border-line bg-paper hover:border-line-strong">
              <VideoWell {...(cams[0] ? feed(cams.find((c) => c.image) ?? cams[0]) : { src: null, alt: "", name: site.status === "suspended" ? "Suspended" : "No cameras yet", live: false, label: " " })} boxes={[]} sizes="(min-width: 768px) 50vw, 100vw" compact />
              <div className="flex items-start justify-between gap-3 p-4">
                <span className="min-w-0">
                  <span className="block font-semibold text-ink group-hover:text-brand">{site.name}</span>
                  <span className="block text-sm text-muted">{site.status === "suspended" ? "Closed by VisionGuard staff. Open it to see what to do." : `${cams.length} camera${cams.length === 1 ? "" : "s"}, ${open ? `${open} open incident${open > 1 ? "s" : ""}` : "nothing open"}`}</span>
                </span>
                <StatusBadge status={site.status === "suspended" ? "suspended" : site.mode} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
