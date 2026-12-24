"use server";

import { number, save, text, to } from "@/lib/action";

export const suspendSite = async (id: string) => save("POST", to`/admin/sites/${id}/suspend`);
export const unsuspendSite = async (id: string) => save("POST", to`/admin/sites/${id}/unsuspend`);
export const addCustomPack = async (id: string, form: FormData) =>
  save("POST", to`/admin/sites/${id}/custom-pack`, { name: text(form, "name"), templateCodes: form.getAll("templateCodes").map(String), priceMinor: Math.round(number(form, "taka") * 100) });
export const updateUser = async (id: string, form: FormData) => save("PATCH", to`/admin/users/${id}`, { platformRole: text(form, "platformRole"), status: text(form, "status") });
