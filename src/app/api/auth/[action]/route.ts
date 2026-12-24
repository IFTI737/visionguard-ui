import { NextResponse, type NextRequest } from "next/server";
import type { ZodType } from "zod";
import {
  authSessionSchema, fieldErrors, forgotPasswordSchema, registerSchema, resetPasswordSchema, signInSchema, twoFactorSchema, verifyEmailSchema,
} from "@/lib/auth-schema";
import {
  ACCESS_COOKIE, CHALLENGE_COOKIE, REFRESH_COOKIE, clearSessionCookies, cookieOptions, getApiBaseUrl, readJson, setSessionCookies, upstreamMessage, visitorHeaders,
} from "@/lib/auth-server";

/**
 * The browser logs in here, not at the backend. This route passes the request on,
 * keeps the tokens in httpOnly cookies, and returns only what the form needs.
 */

// 1. DATA: address in this app -> route in the backend, and the rules for the form
const ROUTES: Record<string, { to: string; schema: ZodType }> = {
  login: { to: "/auth/login", schema: signInSchema },
  "two-factor": { to: "/auth/2fa/verify", schema: twoFactorSchema },
  register: { to: "/auth/register", schema: registerSchema },
  "verify-email": { to: "/auth/verify-email", schema: verifyEmailSchema },
  "forgot-password": { to: "/auth/password/forgot", schema: forgotPasswordSchema },
  "reset-password": { to: "/auth/password/reset", schema: resetPasswordSchema },
  "resend-code": { to: "/auth/resend-code", schema: forgotPasswordSchema },
};

// 2. POST /api/auth/:action
export async function POST(request: NextRequest, { params }: RouteContext<"/api/auth/[action]">) {
  const { action } = await params;
  // Another website must not be able to log a visitor in or out.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return NextResponse.json({ message: "Not allowed" }, { status: 403 });

  if (action === "logout") return logout(request);
  const route = ROUTES[action];
  if (!route) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const parsed = route.schema.safeParse(await readJson(request as unknown as Response));
  if (!parsed.success) return NextResponse.json({ message: "Check the form.", fields: fieldErrors(parsed.error) }, { status: 400 });

  const body = { ...(parsed.data as Record<string, unknown>) };
  if (action === "two-factor") {
    const challengeToken = request.cookies.get(CHALLENGE_COOKIE)?.value;
    if (!challengeToken) return NextResponse.json({ message: "That took too long. Log in again to get a new code." }, { status: 401 });
    body.challengeToken = challengeToken;
  }
  if (action === "resend-code") body.purpose = "email_verify";

  let upstream: Response;
  try {
    upstream = await fetch(getApiBaseUrl() + route.to, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: { "Content-Type": "application/json", ...visitorHeaders(request.headers) }, body: JSON.stringify(body),
    });
  } catch {
    return NextResponse.json({ message: "Can't reach the VisionGuard server. Try again in a moment." }, { status: 503 });
  }
  const payload = (await readJson(upstream)) as Record<string, unknown> | null;
  if (!upstream.ok) {
    const message = upstream.status === 429 ? "Too many tries. Wait a little and try again." : upstreamMessage(payload, "That didn't work. Try again.");
    return NextResponse.json({ message }, { status: upstream.status });
  }

  // devCode only exists while the backend runs in development, where no email is sent.
  const devCode = typeof payload?.devCode === "string" ? payload.devCode : undefined;
  if (payload?.twoFactorRequired) {
    const response = NextResponse.json({ next: "two-factor", devCode });
    response.cookies.set(CHALLENGE_COOKIE, String(payload.challengeToken), cookieOptions(300));
    return response;
  }
  const session = authSessionSchema.safeParse(payload);
  if (!session.success) return NextResponse.json({ next: "done", devCode });

  const role = (payload as { user?: { platformRole?: string } }).user?.platformRole;
  const response = NextResponse.json({ next: "signed-in", home: role === "admin" || role === "support" ? "/admin/tickets" : "/sites" });
  setSessionCookies(response, session.data);
  response.cookies.set(CHALLENGE_COOKIE, "", cookieOptions(0));
  return response;
}

// 3. GET /api/auth/expired: the backend refused the token, so forget it and ask to log in again
export async function GET(request: NextRequest, { params }: RouteContext<"/api/auth/[action]">) {
  if ((await params).action !== "expired") return NextResponse.json({ message: "Not found" }, { status: 404 });
  const response = NextResponse.redirect(new URL(`/login?ended=${request.nextUrl.searchParams.get("why") === "password" ? "password" : "session"}`, request.url));
  clearSessionCookies(response);
  return response;
}

async function logout(request: NextRequest) {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (access)
    await fetch(`${getApiBaseUrl()}/auth/logout`, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(5_000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${access}` }, body: JSON.stringify({ refreshToken }),
    }).catch(() => null); // logging out here must work even when the backend is down
  const response = NextResponse.json({ next: "done" });
  clearSessionCookies(response);
  return response;
}
