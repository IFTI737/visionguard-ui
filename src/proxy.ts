import { NextResponse, type NextRequest } from "next/server";
import { authSessionSchema, type AuthSession } from "@/lib/auth-schema";
import {
  ACCESS_COOKIE, REFRESH_COOKIE, clearSessionCookies, getApiBaseUrl, readJson, setSessionCookies, visitorHeaders,
} from "@/lib/auth-server";
import { isLive } from "@/lib/data-source";

/**
 * Runs before every page that needs a login.
 *   token still valid        -> continue
 *   token ended, refresh ok  -> get a new pair, then continue
 *   neither                  -> login page, and back here afterwards
 */
export async function proxy(request: NextRequest) {
  if (!isLive) return NextResponse.next();
  if (request.cookies.has(ACCESS_COOKIE)) return NextResponse.next();

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  const result = refreshToken ? await refreshOnce(refreshToken, request.headers) : "refused";

  // The backend is down, not the login: keep the cookies and let the page show "can't reach the server".
  if (result === "unreachable") return NextResponse.next();
  if (result === "refused") {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    const response = NextResponse.redirect(login);
    clearSessionCookies(response);
    return response;
  }
  // The page that runs next must already see the new token, so it goes into this request too.
  request.cookies.set(ACCESS_COOKIE, result.accessToken);
  request.cookies.set(REFRESH_COOKIE, result.refreshToken);
  const response = NextResponse.next({ request: { headers: request.headers } });
  setSessionCookies(response, result);
  return response;
}

type RefreshResult = AuthSession | "refused" | "unreachable";

/**
 * A refresh token works once; using it twice looks like theft and closes the login.
 * Next.js prefetches several pages at the same moment, so they share one refresh,
 * and the answer is kept for 30 seconds for requests that were already on their way.
 */
const running = new Map<string, Promise<RefreshResult>>();

function refreshOnce(refreshToken: string, headers: Headers): Promise<RefreshResult> {
  let job = running.get(refreshToken);
  if (!job) {
    job = refresh(refreshToken, headers);
    running.set(refreshToken, job);
    void job.then((result) => setTimeout(() => running.delete(refreshToken), result === "unreachable" ? 0 : 30_000));
  }
  return job;
}

async function refresh(refreshToken: string, headers: Headers): Promise<RefreshResult> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      headers: { "Content-Type": "application/json", ...visitorHeaders(headers) },
      body: JSON.stringify({ refreshToken }),
    });
    if (response.status >= 500 || response.status === 429) return "unreachable";
    const session = authSessionSchema.safeParse(await readJson(response));
    return response.ok && session.success ? session.data : "refused";
  } catch {
    return "unreachable";
  }
}

export const config = {
  matcher: ["/sites/:path*", "/account/:path*", "/onboarding", "/support/:path*", "/admin/:path*", "/invite/:path*"],
};
