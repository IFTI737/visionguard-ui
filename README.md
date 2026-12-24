# VisionGuard UI

The web app for VisionGuard. Next.js 16, React 19, Tailwind CSS 4.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Two ways to run it

| `NEXT_PUBLIC_DATA_SOURCE` | What you see |
|---|---|
| `demo` (default) | Sample data. No backend needed. |
| `api` | The real NestJS backend. |

To use the backend:

1. Start the backend on port 5001 (PostgreSQL and Redis running, migrations and seed done).
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_DATA_SOURCE=api`.
3. Fill the empty database once: `npm run fill-backend`. It needs `EXPOSE_DEV_CODES=true` in the backend's `.env`.
4. `npm run dev` and log in as `rahim.owner@demo.com` with `Passw0rd!demo`.

Restart after every change in `.env.local`.

## Where things are

```
src/proxy.ts                     checks the login before a page opens, and renews it
src/app/api/auth/[action]        login, register, two-step login, logout (sets httpOnly cookies)
src/lib/api-client.ts            one function for every call to the backend
src/lib/api/index.ts             the pages read from here; it picks demo or real data
src/resources/<module>/service   <module>.service.ts reads, <module>.actions.ts writes
src/lib/api/mock.ts              the sample data
```

The browser never talks to the backend and never sees a token. Pages call the services on the Next.js server, and buttons call server actions.
