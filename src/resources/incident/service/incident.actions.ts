"use server";

import { optional, save, text, to } from "@/lib/action";

export const acknowledgeIncident = async (siteId: string, id: string) => save("POST", to`/sites/${siteId}/incidents/${id}/acknowledge`);

export const resolveIncident = async (siteId: string, id: string, form: FormData) =>
  save("POST", to`/sites/${siteId}/incidents/${id}/resolve`, { note: optional(form, "note") });

export const markFalseAlarm = async (siteId: string, id: string, form: FormData) =>
  save<{ suggestion?: { message: string } }>("POST", to`/sites/${siteId}/incidents/${id}/false-alarm`, { reason: text(form, "reason"), note: optional(form, "note") }, (r) =>
    r.suggestion ? { message: `Marked as a false alarm. ${r.suggestion.message}` } : {},
  );

export const reopenIncident = async (siteId: string, id: string) => save("POST", to`/sites/${siteId}/incidents/${id}/reopen`);

export const addIncidentNote = async (siteId: string, id: string, note: string) => save("POST", to`/sites/${siteId}/incidents/${id}/notes`, { text: note });

export const shareIncident = async (siteId: string, id: string, form: FormData) => {
  const note = "Anyone with this link can read the title, time and risk score. They can't see the picture.";
  return save<{ url: string }>(
    "POST", to`/sites/${siteId}/incidents/${id}/share`, { hours: Number(text(form, "hours")) },
    (r) => ({ reveal: { title: "Link ready", value: `/share/incident/${r.url.split("/").pop()}`, note } }),
    { reveal: { title: "Link ready", value: `/share/incident/share-${id}`, note } },
  );
};

export const deleteIncident = async (siteId: string, id: string) => save("DELETE", to`/sites/${siteId}/incidents/${id}`, undefined, () => ({ href: `/sites/${siteId}/incidents` }), { href: `/sites/${siteId}/incidents` });
