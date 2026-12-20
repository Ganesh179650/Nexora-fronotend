# NEXORA AI — Frontend

Next.js 14 (App Router) + React + TypeScript + Tailwind CSS + shadcn-style UI. Talks to the backend exclusively via REST (`NEXT_PUBLIC_API_URL`).

## Setup

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
npm run dev                  # http://localhost:3000
```

## Scripts

`npm run dev` · `npm start` · `npm run build` · `npm run typecheck` · `npm test` (Vitest+RTL) · `npm run e2e` (Playwright)

## Structure

- `src/app/` — routes: landing `/`, `/login`, `/register`, `/dashboard/*` (overview, projects, tasks, analytics, reports, assistant, notifications, settings)
- `src/components/ui` — design-system primitives · `layout/` shell · domain components
- `src/services/api.ts` — typed API client (cookie credentials + CSRF header)
- `src/hooks`, `src/providers`, `src/schemas` (Zod), `src/types`

## Auth

Cookie-based: backend sets HttpOnly `nexora_token` + readable `nexora_csrf`. The API client sends `credentials:'include'` and echoes the CSRF token on mutations. `useAuth` guards `/dashboard/*` (redirects to `/login` on 401 / `nexora:unauthorized` event).

## Deployment

See `render.yaml` and root `docs/DEPLOYMENT.md`. Browser API calls use the same-origin `/api/v1` path; Next.js rewrites those requests to `NEXT_PUBLIC_API_URL`. Set the backend URL before building.
