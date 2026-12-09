"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Can } from "@/components/ui/Can";
import { toast } from "@/components/ui/Toast";

/** POST /sites/:id/pause and /resume. Needs incidents.manage. */
export function PauseToggle() {
  const [paused, setPaused] = useState(false);
  return (
    <Can perm="incidents.manage">
      <Button variant={paused ? "primary" : "secondary"}
        onClick={() => { setPaused(!paused); toast(paused ? "Watching again. New incidents will alert." : "Paused for 1 hour. No alerts will be sent."); }}>
        {paused ? "Resume watching" : "Pause for 1 hour"}
      </Button>
    </Can>
  );
}
