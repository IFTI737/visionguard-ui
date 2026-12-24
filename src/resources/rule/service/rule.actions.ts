"use server";

import { number, save, text, to } from "@/lib/action";

/** Both times empty = the rule is always on. The form has one window for every day of the week. */
function schedule(form: FormData) {
  const from = text(form, "from");
  const until = text(form, "to");
  return from && until ? { windows: [{ dow: [0, 1, 2, 3, 4, 5, 6], from, to: until }] } : null;
}

const common = (form: FormData) => ({ name: text(form, "name"), severity: text(form, "severity"), schedule: schedule(form), sustainS: number(form, "sustainS"), cooldownS: number(form, "cooldownS") });

export const createRule = async (siteId: string, form: FormData) => {
  const href = `/sites/${siteId}/rules`;
  return save("POST", to`/sites/${siteId}/zones/${text(form, "zoneId")}/rules`, { templateCode: text(form, "templateCode"), ...common(form) }, () => ({ href }), { href });
};

export const updateRule = async (siteId: string, ruleId: string, form: FormData) => {
  const href = `/sites/${siteId}/rules`;
  return save("PATCH", to`/sites/${siteId}/rules/${ruleId}`, { ...common(form), enabled: form.get("enabled") === "on" }, () => ({ href }), { href });
};

export const deleteRule = async (siteId: string, ruleId: string) => save("DELETE", to`/sites/${siteId}/rules/${ruleId}`, undefined, () => ({ href: `/sites/${siteId}/rules` }), { href: `/sites/${siteId}/rules` });

export const muteRule = async (siteId: string, ruleId: string, minutes: number) => save("POST", to`/sites/${siteId}/rules/${ruleId}/mute`, { minutes });
