/**
 * Where the app gets its data.
 *   demo : the sample data in src/lib/api/mock.ts. No backend needed (default).
 *   api  : the NestJS backend at API_BASE_URL.
 * Set it in .env.local and restart `npm run dev`. See .env.example.
 */
export const isLive = process.env.NEXT_PUBLIC_DATA_SOURCE === "api";

/** "Now" for the demo: 9 Dec 2026, 2:00 pm in Dhaka. */
export const DEMO_NOW = "2026-12-09T08:00:00.000Z";
