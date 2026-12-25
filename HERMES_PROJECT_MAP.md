# HERMES PROJECT MAP — gmk-3d-creations (GMK-CREATIONS)

> Generated 2026-09-22 during Hermes Phase 4 baseline analysis. Read-only documentation.
> Contains NO credentials — environment variable names only.

## Purpose
E-commerce storefront for GMK 3D Creations: product catalog, cart/checkout, Razorpay
payments, admin panel, uploads to S3, transactional email via Resend.

## Stack
| Layer | Technology |
|---|---|
| Framework | Next.js (App Router, `src/app`), React 19, TypeScript |
| UI | Tailwind CSS v4 (`@tailwindcss/postcss`), shadcn/base-ui, framer-motion, three.js, lucide-react |
| State | zustand (`src/lib/store`) |
| Database | Supabase (Postgres) via `@supabase/ssr` |
| Payments | Razorpay (`src/lib/razorpay.ts`, webhook) |
| Email | Resend (`src/lib/email.ts`) |
| Storage | AWS S3 (`src/lib/s3.ts`, `@aws-sdk/client-s3` + presigner) |
| Tests | Vitest 4 + Testing Library (`vitest.config.ts`, `src/__tests__/`) |
| Lint | ESLint flat config (`eslint.config.mjs`) |
| Deploy | Vercel (`vercel.json`) |

## Directory Layout (key paths)
- `src/app/` — App Router pages: `products/`, `products/[slug]/`, `cart/`, `checkout/`,
  `orders/`, `portfolio/`, `auth/`, `login/`, `signup/`, `admin/` (dashboard, products,
  orders, uploads), legal pages (`privacy`, `terms`, `refund`, `returns`, `contact`)
- `src/app/api/` — route handlers: `products/` (CRUD, bulk, seed, upload-image),
  `auth/` (login, register, me, logout, callback, seed-users), `admin/uploads/delete`,
  `orders/`, `webhooks/` (Razorpay)
- `src/components/` — UI components (`ui/` = shadcn primitives)
- `src/lib/supabase/` — `client.ts` (browser) + `server.ts` (server, cookie-based session)
- `src/lib/data/`, `src/lib/hooks/`, `src/lib/store/`, `src/lib/types/` — data access, hooks, zustand stores, types
- `src/lib/` — `razorpay.ts`, `s3.ts`, `email.ts`, `pricing.ts`, `payment-config.ts`, `validations.ts` (zod)
- `src/proxy.ts` — edge middleware: in-process sliding-window rate limiting for
  `/api/upload`, `/api/orders`, `/api/auth`, `/api/admin`
- `src/__tests__/` — unit tests
- SQL migrations at repo root: `supabase-schema.sql`, `supabase-rls-patch.sql`,
  `supabase-orders-soft-delete.sql`, `supabase-products-weight.sql`, `supabase-reviews.sql`,
  `supabase-custom-uploads.sql`

## Data Flow
1. Browser pages/components → Supabase JS client (`src/lib/supabase/client.ts`)
2. Server components / route handlers → cookie-authenticated server client (`src/lib/supabase/server.ts`)
3. Mutations flow through `/api/*` route handlers with zod validation (`src/lib/validations.ts`)
4. Auth: Supabase session cookies managed by `@supabase/ssr`; `src/app/auth/callback/route.ts` completes OAuth/magic-link flows

## Database Schema (public schema)
`profiles`, `products`, `orders`, `order_items`, `uploads`, `reviews`
(+ soft-delete columns on orders per migration file; RLS policies patched via `supabase-rls-patch.sql`)

## Environment Variables (NAMES ONLY — never print values)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public, client-side)
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, privileged — never expose to client)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `RESEND_API_KEY`, `EMAIL_FROM`
- S3 credentials (AWS SDK standard names), `CLEANUP_SECRET`, `NEXT_PUBLIC_APP_URL`
- Configured in `.env.local` (git-ignored)

## Commands
| Action | Command |
|---|---|
| Dev server | `npm run dev` (webpack, 0.0.0.0) |
| Tests (single run) | `npx vitest run` |
| Lint | `npm run lint` |
| Typecheck | `npx tsc --noEmit` |
| Build | `npm run build` |

## Prohibited Operations for Agents
- No `git push` (any variant), no `git reset --hard`, no `git clean`, no `git branch -D`
- No commits without explicit human approval
- Never print environment variable VALUES; names only
- No writes to production Supabase (no DROP/TRUNCATE/DELETE/ALTER); read-only/SELECT and
  migration-file inspection only
- No `npm install` of new packages without approval
- Do not modify `.env.local`, SQL migration files, or `vercel.json` without approval
