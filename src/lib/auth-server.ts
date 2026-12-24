import type { NextResponse } from "next/server";
import type { AuthSession } from "@/lib/auth-schema";

export const ACCESS_COOKIE = "vg_access_token";
export const REFRESH_COOKIE = "vg_refresh_token";
export const CHALLENGE_COOKIE = "vg_2fa_challenge";

const REFRESH_DAYS = 30; // JWT_REFRESH_TTL_DAYS in the backend

export function getApiBaseUrl() {
  const value = process.env.API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!value) throw new Error("API_BASE_URL is not configured. Copy .env.example to .env.local.");
  return `${value}/v1`;
}

/** httpOnly: JavaScript in the browser can never read the tokens. */
export function cookieOptions(maxAge: number) {
  const setting = process.env.AUTH_COOKIE_SECURE;
  const secure = setting === "true" ? true : setting === "false" ? false : process.env.NODE_ENV === "production";
  return { httpOnly: true, secure, sameSite: "lax" as const, path: "/", maxAge: Math.max(0, Math.floor(maxAge)) };
}

export function setSessionCookies(response: NextResponse, session: AuthSession) {
  // The cookie ends 30 seconds before the token does, so a request never leaves with a token that dies on the way.
  response.cookies.set(ACCESS_COOKIE, session.accessToken, cookieOptions(session.expiresIn - 30));
  response.cookies.set(REFRESH_COOKIE, session.refreshToken, cookieOptions(REFRESH_DAYS * 86_400));
}

export function clearSessionCookies(response: NextResponse) {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, CHALLENGE_COOKIE]) response.cookies.set(name, "", cookieOptions(0));
}

/** The backend limits logins per IP address and lists devices by browser, so it must see the visitor, not this server. */
export function visitorHeaders(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {};
  const agent = headers.get("user-agent");
  const ip = headers.get("x-forwarded-for");
  if (agent) out["user-agent"] = agent;
  if (ip) out["x-forwarded-for"] = ip;
  return out;
}

export async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/** Nest answers { message: "..." } or { message: ["...", "..."] }. */
export function upstreamMessage(payload: unknown, fallback: string) {
  const message = (payload as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) return message.filter((m) => typeof m === "string").join(". ") || fallback;
  return typeof message === "string" ? message : fallback;
}

/** Only paths inside this app: "/sites/1" is fine, "//evil.com" and "/\evil.com" are not. */
export function safeNext(next: string | null | undefined, fallback = "/sites") {
  return next && /^\/(?![/\\])/.test(next) ? next : fallback;
}
