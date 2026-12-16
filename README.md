# InsightForge

**Enterprise analytics for revenue, orders and customers — with CSV import and automated, data-grounded insights.**

InsightForge is a SaaS-style analytics dashboard built with Next.js, TypeScript and Recharts. Every KPI, chart, table row and insight is computed from the active dataset through a single filtering pipeline. Nothing is hard-coded.

> Screenshots: see [Screenshots](#screenshots) below.

---

## Features

- **KPI cards**: Total Revenue, Orders, Active Customers and Conversion Rate, each with period-over-period change, the prior-period value, a trend indicator and an SVG sparkline.
- **Interactive charts**: revenue trend (line), sales by category (bar; click a bar to filter), revenue distribution (donut with % legend), customer growth (cumulative area plus new-customer bars).
- **Global filters**: date range, category and free-text search. All views (KPIs, charts, table, insights, exports) react to one filter state.
- **Transactions table**: sortable columns, pagination, status badges, responsive column hiding.
- **CSV import**: drag-and-drop or browse, parsed locally with PapaParse. The importer:
  - maps header aliases (`Order Date`, `Total`, `Qty`, …)
  - validates each row (dates, amounts, duplicate IDs, unknown statuses)
  - shows a preview and stats before you import, and lists rejected rows with reasons
  - handles invalid file type, empty file, missing columns, loading state and success
- **AI Insights**: a deterministic rules engine produces findings such as revenue change, top category, the largest dip, category momentum, AOV, customer growth, conversion and refund rate. It sits behind an `InsightProvider` interface, so an LLM can be swapped in later.
- **Reports**: export the filtered transactions, a category performance summary or a time series as CSV.
- **Persistence**: uploaded datasets, filters and preferences are saved in `localStorage`, with schema guards and quota handling.
- **Notifications**: imports, exports and resets raise in-app notifications, with unread state, mark-all-read and clear.
- **Responsive shell**: collapsible desktop sidebar, mobile drawer and a compact mobile header.
- **Public landing page** at `/` with a dashboard preview built from real demo-data figures (rendered on the server, no client JS).
- **Sign-up** at `/signup`:
  - live password-strength meter and requirements checklist
  - terms checkbox, duplicate-email detection
  - automatic sign-in, then redirect to the dashboard
- **Clickable logo everywhere**: goes to the dashboard when signed in, otherwise to the home page.
- **Authentication and profiles (demo)**:
  - login page with validation, show/hide password, remember me and loading/error states
  - protected routes, plus a personalised greeting, avatar and profile menu
  - editable profile with avatar upload and toasts, and logout with confirmation
  - see [Authentication](#authentication-demo) for details

## Tech stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript (strict, no `any`) |
| Styling | Tailwind CSS v4 with design tokens declared in `@theme` |
| Charts | Recharts 3, plus a hand-rolled SVG sparkline |
| Icons | Lucide React |
| CSV | PapaParse |
| State | React Context + `useReducer`, with all derived data memoised |
| Persistence | `localStorage` (versioned keys) |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```

Create your own account at `/signup`, or sign in with a demo account (also shown on the login page):

| Account | Email | Password |
| --- | --- | --- |
| Admin · Shivani Kapoor | `demo@insightforge.app` | `Demo@2026` |
| Analyst · Marcus Chen | `analyst@insightforge.app` | `Analyst@2026` |

To test the importer, try the files in `samples/`:

| File | Demonstrates |
| --- | --- |
| `orders-sample.csv` | Clean import (400 rows) |
| `orders-with-errors.csv` | Header aliases, `$` amounts, an ignored column, 5 rejected rows with reasons |
| `orders-missing-columns.csv` | Missing-column validation |

## Architecture

```
src/
  app/                 Routes (App Router). (dashboard)/ group shares the shell + provider
  components/
    layout/            Sidebar, header, notifications, user menu
    dashboard/         KPI cards, filter bar, transactions table, insight list
    charts/            Recharts wrappers, shared chart theme, tooltip, sparkline
    ui/                Design-system primitives (Card, Button, Badge, Select, …)
  features/            Page-level views: analytics, datasets, insights, reports, settings
  context/             AuthProvider (user/session) and DashboardProvider (data/filters)
  hooks/               useInsights, useClickOutside
  lib/                 Pure logic: analytics, csv, date, format, export, storage
  services/insights/   InsightProvider interface, rules engine, LLM provider stub
  services/auth/       AuthService interface, demo provider (hashed seeds), shared constants
  middleware.ts        Server-side route protection
  data/                Seeded demo dataset generator
  types/               Domain types
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the data flow and key decisions.

## Authentication (demo)

> ⚠️ **This is demo authentication for a portfolio MVP. It is not production-secure.**

**How it works.** UI components never call a provider directly. They use `useAuth()` from `src/context/auth-context.tsx`, which wraps an `AuthService` interface (`src/services/auth/types.ts`). The active implementation is selected in one place, `src/services/auth/index.ts`. It is currently `demoAuthProvider`.

**Routes**

| Route | Access |
| --- | --- |
| `/` | Public; shows "Go to dashboard" when signed in |
| `/login`, `/signup` | Guests only; signed-in users are redirected to `/overview` |
| `/dashboard` | Redirects to `/overview` |
| `/overview`, `/analytics`, `/datasets`, `/reports`, `/insights`, `/settings`, `/profile` | Protected |

Flows:

- **New user:** Home → Sign up → Dashboard (signed in automatically)
- **Existing user:** Home → Sign in → Dashboard
- **Logo:** goes to the dashboard when signed in, otherwise to Home

Route protection has two layers:

1. **`src/middleware.ts`** redirects anonymous requests for protected routes to `/login?next=…`, and redirects signed-in users away from `/login`. Protected responses are sent with `Cache-Control: no-store`.
2. **`<AuthGuard>`** wraps the dashboard layout. It validates the real session on the client, covers client-side navigation, and redirects after logout. It also re-checks on `pageshow` (back/forward cache) and on `storage` events, which handle logout in another tab.

**Demo provider behaviour**

- Seeded and newly registered accounts store a salted SHA-256 hash, never a plain-text password. The demo passwords shown on the login page are intentionally public.
- Sign-up rules: at least 8 characters, upper- and lowercase letters, a number, and a unique email. The provider re-validates with the same shared rules as the form. New accounts are signed in immediately and remembered on the device.
- "Remember me" keeps the session in `localStorage` for 30 days. Without it, the session lives in `sessionStorage` for up to 12 hours or until the browser closes.
- A JS-readable `if_session` cookie mirrors the session so middleware can route.
- Profile edits are saved per account in `localStorage` and survive refreshes and logout/login. The original demo email keeps working after you change your email.

**Security limitations (why this isn't production auth)**

- Everything runs in the browser. Anyone with devtools can edit `localStorage` or set the cookie and reach the dashboard UI.
- The cookie is not `HttpOnly`, not signed and not verified server-side. Middleware only checks that it exists.
- Client-side SHA-256 is not a password-storage strategy. Real systems hash on the server with Argon2id, bcrypt or scrypt.
- There is no rate limiting, account lockout, CSRF protection, password reset or MFA.
- Dashboard data, including uploaded datasets, is stored per browser, not per user.

**Moving to production**

- Implement `AuthService` with Auth.js (Google/Microsoft OAuth or credentials), or with a backend issuing `HttpOnly` session cookies or JWTs.
- Export that implementation from `services/auth/index.ts`.
- Replace the cookie-presence check in `middleware.ts` with real verification, e.g. Auth.js `auth()` or a JWT signature check.
- The login page, profile menu, profile page and guards do not need to change.

## Screenshots

Add screenshots to `docs/screenshots/`:

- `overview.png`: Overview dashboard
- `analytics.png`: Analytics and category performance
- `datasets.png`: CSV import preview with validation
- `insights.png`: AI Insights

## Future improvements

- LLM narrative insights via `/api/insights`, with structured output validated against the `Insight` type.
- A FastAPI + Postgres backend for multi-tenant datasets; move aggregation to SQL.
- Custom date ranges and comparison against the same period last year.
- Column-mapping UI for arbitrary CSV schemas; Web Worker parsing for very large files.
- Dark mode (the tokens are already centralised in `globals.css`).
- Unit tests for `lib/analytics` and `lib/csv` (both are pure and framework-free), plus Playwright E2E tests for the import flow.
- Production authentication (Auth.js/OAuth with server sessions), role-based permissions and saved report schedules.
