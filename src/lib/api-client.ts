import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, getApiBaseUrl, readJson, upstreamMessage, visitorHeaders } from "@/lib/auth-server";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** A failed request. `digest` survives to the browser in production, so error.tsx can pick the right screen. */
export class ApiError extends Error {
  digest: string;
  constructor(readonly status: number, message: string, readonly code?: string) {
    super(message);
    this.name = "ApiError";
    this.digest = `VG_${status}`;
  }
}

/** One request to the backend with the visitor's token. Throws ApiError when it is refused. */
export async function api<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const visitor = visitorHeaders(await headers());
  let response: Response;
  try {
    response = await fetch(getApiBaseUrl() + path, {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
      headers: {
        ...visitor,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(503, "Can't reach the VisionGuard server.");
  }
  if (response.status === 204) return undefined as T;
  const payload = await readJson(response);
  if (response.ok) return payload as T;
  const message = upstreamMessage(payload, "Something went wrong.");
  // The login ended somewhere else (logged out everywhere, account disabled): start again.
  // "Wrong password" is also a 401, but there the person only has to type it again.
  if (response.status === 401 && token && message !== "Wrong password") redirect("/api/auth/expired");
  throw new ApiError(response.status, message, (payload as { code?: string } | null)?.code);
}

export const apiGet = <T>(path: string) => api<T>("GET", path);

/** For one record: null when it does not exist or the id in the address is not an id, so the page can show "not found". */
export async function apiFind<T>(path: string): Promise<T | null> {
  try {
    return await apiGet<T>(path);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
    throw error;
  }
}

/** For extra details a role may not be allowed to see. The page still works without them. */
export async function apiOptional<T>(path: string, fallback: T): Promise<T> {
  try {
    return await apiGet<T>(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return fallback;
    throw error;
  }
}
