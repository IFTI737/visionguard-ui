import { cookies } from "next/headers";
import { cache } from "react";
import { apiGet } from "@/lib/api-client";
import { REFRESH_COOKIE } from "@/lib/auth-server";
import type { PlatformRole } from "@/lib/permissions";
import type { Endpoint, Session, User } from "@/lib/api/types";

interface ApiMe { id: string; name: string; email: string; emailVerified: boolean; platformRole: PlatformRole; twoFactorEnabled: boolean }
interface ApiSession { id: string; userAgent: string | null; ip: string | null; createdAt: string; lastUsedAt: string | null }
interface ApiEndpoint { id: string; kind: Endpoint["kind"]; label: string | null; createdAt: string }

/** GET /me */
export const getMe = cache(async (): Promise<User> => {
  const me = await apiGet<ApiMe>("/me");
  return { id: me.id, name: me.name, email: me.email, role: me.platformRole, emailVerified: me.emailVerified, twoFactorEnabled: me.twoFactorEnabled, status: "active", createdAt: "" };
});

/** GET /auth/sessions. The id of a session is the id inside its refresh token, so we can mark this one. */
export async function getSessions(): Promise<Session[]> {
  const rows = await apiGet<ApiSession[]>("/auth/sessions");
  const mine = tokenId((await cookies()).get(REFRESH_COOKIE)?.value);
  return rows
    .map((s) => ({ id: s.id, device: deviceName(s.userAgent), location: s.ip ?? "Unknown address", lastUsedAt: s.lastUsedAt ?? s.createdAt, current: s.id === mine }))
    .sort((a, b) => Number(b.current) - Number(a.current));
}

/** GET /me/endpoints */
export async function getEndpoints(): Promise<Endpoint[]> {
  const rows = await apiGet<ApiEndpoint[]>("/me/endpoints");
  return rows.map((e) => ({ id: e.id, kind: e.kind, label: e.label ?? (e.kind === "telegram" ? "Telegram" : "This browser"), createdAt: e.createdAt }));
}

function tokenId(token: string | undefined) {
  try {
    return JSON.parse(Buffer.from(token!.split(".")[1], "base64url").toString()).jti as string;
  } catch {
    return null;
  }
}

/** "Mozilla/5.0 (Windows NT 10.0…) Chrome/…" -> "Chrome on Windows" */
function deviceName(agent: string | null) {
  if (!agent) return "Unknown device";
  const pick = (list: [RegExp, string][]) => list.find(([test]) => test.test(agent))?.[1];
  const browser = pick([[/Edg\//, "Edge"], [/OPR\//, "Opera"], [/Firefox\//, "Firefox"], [/Chrome\//, "Chrome"], [/Safari\//, "Safari"], [/Postman/i, "Postman"]]);
  const system = pick([[/Android/, "Android"], [/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Windows/, "Windows"], [/Mac OS/, "Mac"], [/Linux/, "Linux"]]);
  return browser && system ? `${browser} on ${system}` : (browser ?? agent.slice(0, 40));
}
