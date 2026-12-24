"use client";

import { ActionButton, DialogButton } from "@/components/ui/Actions";
import { Can } from "@/components/ui/Can";
import { pauseSite, resumeSite } from "@/resources/site/service/site.actions";

/** POST /sites/:id/pause and /resume. Needs incidents.manage. */
export function PauseToggle({ siteId, paused }: { siteId: string; paused: boolean }) {
  return (
    <Can perm="incidents.manage">
      {paused ? (
        <ActionButton variant="primary" label="Start watching again" done="Watching again. New incidents will alert." action={resumeSite.bind(null, siteId)} />
      ) : (
        <DialogButton variant="secondary" label="Pause alerts" title="Pause this site" description="Cameras keep recording, but no incident opens and nobody is told. It starts again by itself."
          submit="Pause" done="Paused. No alerts will be sent." action={(form) => pauseSite(siteId, Number(form.get("minutes")))}
          fields={[{ name: "minutes", label: "For how long?", type: "select", options: [{ value: "30", label: "30 minutes" }, { value: "60", label: "1 hour" }, { value: "240", label: "4 hours" }, { value: "720", label: "12 hours" }], defaultValue: "60" }]} />
      )}
    </Can>
  );
}
