import Link from "next/link";
import type { Metadata } from "next";
import { getMySites, listCameras, listIncidents } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { VideoWell } from "@/components/ui/VideoWell";

export const metadata: Metadata = { title: "Your sites" };

export default async function SitesPage() {
  const sites = await getMySites();
  const rows = await Promise.all(sites.map(async (s) => {
    const [cams, inc] = await Promise.all([listCameras(s.id), listIncidents(s.id, "open")]);
    return { site: s, cams, open: inc.total };
  }));
  return (
    <>
      <PageHeader title="Your sites" description="Pick a place to open. Each site has its own cameras, team and plan."
        actions={<LinkButton href="/onboarding">Add a site</LinkButton>} />
      <ul className="grid gap-5 md:grid-cols-2">
        {rows.map(({ site, cams, open }) => (
          <li key={site.id}>
            <Link href={`/sites/${site.id}`} className="group block overflow-hidden rounded-panel border border-line bg-paper hover:border-line-strong">
              <VideoWell src={cams[0].image} alt="" name={cams[0].name} live={cams[0].status === "online"} sizes="(min-width: 768px) 50vw, 100vw" compact />
              <div className="flex items-start justify-between gap-3 p-4">
                <span className="min-w-0">
                  <span className="block font-semibold text-ink group-hover:text-brand">{site.name}</span>
                  <span className="block text-sm text-muted">{cams.length} cameras · {open ? `${open} open incident${open > 1 ? "s" : ""}` : "nothing open"}</span>
                </span>
                <StatusBadge status={site.mode} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
