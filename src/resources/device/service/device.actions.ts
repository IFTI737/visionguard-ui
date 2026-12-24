"use server";

import { save, text, to } from "@/lib/action";

const CODE_NOTE = "Type this code on the device. It works once, for 10 minutes.";
const KEY_NOTE = "Copy it now. For safety it is shown only this once.";

export const createDevice = async (siteId: string, form: FormData) =>
  save<{ pairing: { code: string } }>(
    "POST", to`/sites/${siteId}/devices`, { name: text(form, "name"), kind: text(form, "kind") },
    (r) => ({ reveal: { title: "Pairing code", value: r.pairing.code, note: CODE_NOTE } }), { reveal: { title: "Pairing code", value: "482913", note: CODE_NOTE } },
  );

export const newPairingCode = async (siteId: string, id: string) =>
  save<{ code: string }>("POST", to`/sites/${siteId}/devices/${id}/pairing-code`, undefined, (r) => ({ reveal: { title: "Pairing code", value: r.code, note: CODE_NOTE } }), { reveal: { title: "Pairing code", value: "731204", note: CODE_NOTE } });

export const newDeviceKey = async (siteId: string, id: string) =>
  save<{ key: string }>("POST", to`/sites/${siteId}/devices/${id}/credentials`, { label: "Made in the app" }, (r) => ({ reveal: { title: "Device key", value: r.key, note: KEY_NOTE } }), { reveal: { title: "Device key", value: "vgk_sample_not_a_real_key", note: KEY_NOTE } });

export const removeDevice = async (siteId: string, id: string) => save("DELETE", to`/sites/${siteId}/devices/${id}`);
