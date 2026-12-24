"use server";

import { revalidatePath } from "next/cache";
import { attempt, save, text, to } from "@/lib/action";
import { api } from "@/lib/api-client";
import { isLive } from "@/lib/data-source";
import { getSessions } from "./user.service";

export const updateProfile = async (form: FormData) => save("PATCH", "/me", { name: text(form, "name") });

/** The backend ends every login after this, this one too, so the next page is the login page. */
export async function changePassword(form: FormData) {
  if (!isLive) return { ok: true as const };
  return attempt(async () => {
    await api("POST", "/auth/password/change", { currentPassword: String(form.get("currentPassword") ?? ""), newPassword: String(form.get("newPassword") ?? "") });
    return { open: "/api/auth/expired?why=password" };
  });
}

export const setTwoFactor = async (on: boolean, form: FormData) => save("POST", on ? "/auth/2fa/enable" : "/auth/2fa/disable", { password: String(form.get("password") ?? "") });

export const revokeSession = async (id: string) => save("DELETE", to`/auth/sessions/${id}`);

export async function revokeOtherSessions() {
  if (!isLive) return { ok: true as const };
  return attempt(async () => {
    const others = (await getSessions()).filter((s) => !s.current);
    for (const session of others) await api("DELETE", to`/auth/sessions/${session.id}`);
    revalidatePath("/", "layout");
    return { message: others.length ? `Logged out of ${others.length} other device${others.length === 1 ? "" : "s"}.` : "There are no other devices." };
  });
}

export const removeEndpoint = async (id: string) => save("DELETE", to`/me/endpoints/${id}`);

export const linkTelegram = async () =>
  save<{ token: string; deepLink: string | null }>(
    "POST", "/me/telegram/link", undefined,
    (r) => (r.deepLink ? { open: r.deepLink } : { reveal: { title: "Telegram code", value: `/start ${r.token}`, note: "The backend has no Telegram bot yet (TELEGRAM_BOT_TOKEN). Send this through the webhook from the Postman collection to test it." } }),
  );
