import { z } from "zod";

// The rules are the same as in the backend DTOs, so people see the problem before the request is sent.
const email = z.string().trim().min(1, "Enter your email.").email("That doesn't look like an email address.");
const newPassword = z.string().min(8, "Use at least 8 characters.");
const code = z.string().transform((v) => v.replace(/\s/g, "")).pipe(z.string().regex(/^\d{6}$/, "The code has 6 digits."));

export const signInSchema = z.object({ email, password: z.string().min(1, "Enter your password.") });
export const registerSchema = z.object({ name: z.string().trim().min(2, "Enter your full name.").max(80), email, password: newPassword });
export const verifyEmailSchema = z.object({ email, code });
export const twoFactorSchema = z.object({ code });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ email, code, newPassword });

/** What POST /auth/login, /auth/2fa/verify and /auth/refresh return. */
export const authSessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.number().positive(),
});
export type AuthSession = z.infer<typeof authSessionSchema>;

/** First message per field, ready to show under the input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    out[field] ??= issue.message;
  }
  return out;
}
