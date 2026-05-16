# Serenity Massage Therapy

A full-featured massage therapy website with public-facing pages, booking system, and admin dashboard — built on React + Vite frontend, Express 5 backend, and PostgreSQL via Drizzle ORM.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/massage-therapy run dev` — run the frontend (proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 7, TailwindCSS 4, Wouter routing
- API: Express 5, JWT auth via `SESSION_SECRET`, bcryptjs for password hashing
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/massage-therapy/` — React + Vite frontend
  - `src/pages/` — all public pages (Home, About, Services, Booking, Gallery, Contact, Testimonials)
  - `src/pages/admin/` — admin pages (Login, Dashboard)
  - `src/components/` — shared components (Navbar, Footer, Layout, ScrollToTop, WhatsAppButton)
  - `src/hooks/use-auth.ts` — JWT auth hook (reads token from localStorage)
  - `src/index.css` — warm stone/sage palette, Playfair Display + Plus Jakarta Sans fonts
- `artifacts/api-server/` — Express 5 API
  - `src/routes/` — auth, services, bookings, testimonials, contact, gallery, dashboard
  - `src/middlewares/auth.ts` — JWT middleware (`requireAuth`)
- `lib/db/src/schema/` — Drizzle ORM schemas (admins, services, bookings, testimonials, contact, gallery)
- `lib/api-spec/` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/` — generated React Query hooks + Zod schemas
- `lib/api-zod/` — generated Zod validation schemas for API server

## Architecture decisions

- **Contract-first API**: OpenAPI spec drives both client hooks (Orval → React Query) and server validation (Orval → Zod schemas). Never hand-code API types.
- **JWT in localStorage**: Admin auth uses Bearer tokens stored in localStorage. `setAuthTokenGetter` registers the token getter in `custom-fetch.ts` so all generated hooks automatically attach the Authorization header.
- **Date serialization**: Drizzle returns `Date` objects for timestamp columns; all routes explicitly call `.toISOString()` before passing to Zod response schemas (which expect strings).
- **Soft gallery fallback**: Gallery page uses curated Unsplash images when the database has no uploaded gallery entries.
- **Path-based routing**: Shared proxy routes `/api` to port 8080 and `/` to the Vite frontend port.

## Product

- **Home**: Hero with CTA, services preview, benefits grid, testimonials carousel
- **About**: Therapist bio, stats, certifications, timeline
- **Services**: Full treatment list with images, pricing table
- **Booking**: Multi-step form with service/date/time selection, confirmation on submit
- **Gallery**: Masonry photo grid with click-to-open lightbox
- **Contact**: Contact form + hours + Google Maps embed
- **Testimonials**: Client reviews grid + submit-your-own form
- **Admin**: JWT-protected dashboard with bookings management, testimonial moderation, and message inbox

## Admin credentials

- URL: `/admin/login`
- Username: `admin`
- Password: `admin123`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing the OpenAPI spec before editing frontend/backend code.
- Drizzle timestamp columns return `Date` objects — always `.toISOString()` before Zod parsing in routes.
- Do not run `pnpm dev` or `pnpm run dev` at the workspace root — use the workflow runner or restart individual workflows.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- OpenAPI spec: `lib/api-spec/openapi.yaml`
