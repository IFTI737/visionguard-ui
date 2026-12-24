import "server-only";
import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api-client";
import type { ActionResult } from "@/lib/action-result";
import { isLive } from "@/lib/data-source";

type Done = Partial<Extract<ActionResult, { ok: true }>>;

/**
 * Sends one change to the backend and refreshes what is on the screen.
 * With the sample data nothing is sent; `sample` is what the button shows instead.
 */
export async function save<T>(
  method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown, then?: (reply: T) => Done, sample: Done = {},
): Promise<ActionResult> {
  if (!isLive) return { ok: true, ...sample };
  return attempt(async () => {
    const reply = await api<T>(method, path, body);
    revalidatePath("/", "layout");
    return then?.(reply);
  });
}

/** Turns a refused request into a message for the form. Anything unexpected still reaches the error page. */
export async function attempt(work: () => Promise<Done | void>): Promise<ActionResult> {
  try {
    return { ok: true, ...(await work()) };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 429) return { ok: false, message: "Too many tries. Wait a minute and try again." };
    if (error.status >= 500) return { ok: false, message: "The VisionGuard server didn't answer. Nothing was changed. Try again in a moment." };
    return { ok: false, message: error.message };
  }
}

/** Builds an address and makes sure an id can never change which route is called. */
export function to(parts: TemplateStringsArray, ...ids: string[]) {
  return parts.reduce((path, part, i) => {
    const id = ids[i - 1];
    if (/^\.*$/.test(id)) throw new ApiError(400, "This page is out of date. Reload it and try again.");
    return path + encodeURIComponent(id) + part;
  });
}

// Reading form fields
export const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
export const optional = (form: FormData, name: string) => text(form, name) || undefined;
export const number = (form: FormData, name: string) => Number(text(form, name)) || 0;

/** "01711-000111" and "+880 1711 000111" -> "+8801711000111", the only form the backend accepts. */
export function phone(form: FormData, name: string) {
  const digits = text(form, name).replace(/[\s()-]/g, "");
  if (!digits) return undefined;
  return /^01\d{9}$/.test(digits) ? `+88${digits}` : digits.replace(/^880/, "+880");
}
