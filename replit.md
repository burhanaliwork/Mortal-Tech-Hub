# Mortal Store

متجر إلكتروني عراقي متخصص بالمنتجات التقنية — لاب توب، ملحقات، دركسون، شاشات، وتجميعات.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/mortal-store run dev` — run the frontend (port 24929)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS (dark mode, teal accent)
- API: Express 5 + express-session
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- DB schema: `lib/db/src/schema/products.ts`
- API spec: `lib/api-spec/openapi.yaml`
- Frontend pages: `artifacts/mortal-store/src/pages/`
- Frontend theme: `artifacts/mortal-store/src/index.css`
- API routes: `artifacts/api-server/src/routes/`
- Admin auth middleware: `artifacts/api-server/src/middlewares/auth.ts`

## Product Categories

- `laptops` — لاب توب
- `accessories` — ملحقات
- `controllers` — دركسون
- `monitors` — شاشات
- `builds` — تجميعات

## Admin Access

- URL: `/admin/login`
- Default credentials: username `admin` / password `mortal2024`
- Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` env vars to override defaults

## Architecture decisions

- Session-based admin auth (express-session) with signed cookies
- OpenAPI-first contract: all API contracts defined in `lib/api-spec/openapi.yaml`, codegen produces React Query hooks + Zod validators
- Single products table with category as a text enum — categories are hardcoded in routes (no separate table needed)
- Admin routes protected by `requireAdmin` middleware checking `req.session.isAdmin`
- Frontend uses dark mode class on root div, teal primary color derived from brand logo

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Run `pnpm run typecheck:libs` after any `lib/*` change before checking artifact typechecks
- The `featured` products endpoint is `/api/products/featured` — must be defined BEFORE `/api/products/:id` in the router or Express will match `featured` as an id

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
