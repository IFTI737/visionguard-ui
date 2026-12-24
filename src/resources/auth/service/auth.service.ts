/** Called by the login, register and password forms in the browser. */

export interface AuthReply {
  next: "signed-in" | "two-factor" | "done";
  home?: string;
  /** Only while the backend runs in development: the code that would have been emailed. */
  devCode?: string;
}

export class AuthFormError extends Error {
  constructor(message: string, readonly fields: Record<string, string> = {}) {
    super(message);
  }
}

async function send(action: string, body: object = {}): Promise<AuthReply> {
  let response: Response;
  try {
    response = await fetch(`/api/auth/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new AuthFormError("You seem to be offline. Check your connection and try again.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new AuthFormError(payload?.message ?? "That didn't work. Try again.", payload?.fields);
  return payload;
}

export type AuthAction = "login" | "two-factor" | "register" | "verify-email" | "forgot-password" | "reset-password" | "resend-code";
export const submitAuth = (action: AuthAction, values: Record<string, string>) => send(action, values);
export const signOutOfBackend = () => send("logout");
