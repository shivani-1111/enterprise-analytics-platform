# Architecture overview

## Data flow

```
Dataset (demo | uploaded CSV)          DashboardFilters { range, category, search }
            │                                        │
            └──────────────┬─────────────────────────┘
                           ▼
              scopeOrders()  ── lib/analytics.ts
     { range, previousRange, scoped, current, previous }
                           │
          ┌────────────────┼──────────────────┬─────────────────┐
          ▼                ▼                  ▼                 ▼
   computeAnalytics()  filteredOrders     InsightProvider    Exports
   KPIs · series ·     (table, CSV)       .generate()        (lib/export)
   categories                              (services/insights)
          │
          ▼
   Charts / KPI cards (pure presentational components)
```

`DashboardProvider` (React Context + `useReducer`) stores only **source state**: the dataset, filters, preferences and notifications. Everything else is **derived** with `useMemo`, so the UI cannot show inconsistent numbers.

## Key decisions

| Decision | Why |
| --- | --- |
| **Single filter pipeline** (`scopeOrders`) | KPIs, charts, table, insights and exports all consume one scoped result, so there is one source of truth. |
| **Ranges anchored to the dataset's latest date** | "Last 30 days" stays meaningful for historical or uploaded data. |
| **Previous period only when fully covered** | A partial comparison window produces misleading growth rates, so the UI shows "No comparable prior period" instead. |
| **ISO date strings plus UTC math** | No timezone drift between server and client, or between users. |
| **Seeded PRNG demo data** | Deterministic output means SSR and client markup match and the numbers are reproducible in demos. |
| **Dip detection on average daily revenue** | Partial buckets (e.g. the current month) don't trigger false "decline" insights. |
| **`InsightProvider` interface** | UI depends on the interface; providers are chosen by env config. The LLM provider falls back to the rules engine, so numbers are never fabricated. |
| **Pure `lib/` modules** | Analytics, CSV validation and formatting have no React dependency, so they are unit-testable and portable to a backend. |
| **Hydration in one effect** | The server renders the demo dataset; `localStorage` is read once on mount behind a skeleton, which avoids hydration mismatches. |
| **Persistence in event handlers, not effects** | Writes happen where the change happens, so there are no extra render cycles and no effect chains. |
| **Pagination clamped, not reset by effect** | `currentPage = min(page, totalPages)` keeps the table valid when filters shrink the result set. |
| **Custom primitives instead of shadcn CLI** | Five small components cover the needs without adding generator overhead. |
| **SVG sparklines** | Four tiny charts don't need Recharts' resize observers. |

## Metric definitions

- **Revenue**: sum of `amount` excluding Refunded and Cancelled orders.
- **Orders**: all orders in the period.
- **Active customers**: distinct customers with at least one order in the period.
- **Conversion rate**: orders ÷ sessions. Only available when the dataset includes session data (the demo does; CSV uploads don't), and the UI says so.
- **New customers**: customers whose first order, within the current category/search scope, falls in the period.
- **AOV**: revenue ÷ revenue-bearing orders.

## Authentication flow (demo)

```
/login ──signIn()──▶ AuthProvider (context) ──▶ authService (AuthService interface)
                          │                         └─ demoAuthProvider: verify salted hash,
                          │                            write session + if_session cookie
                          ▼
            status = authenticated ──▶ LoginView redirects to ?next (sanitised) or /overview

Request to a protected route
  1. middleware.ts   no if_session cookie → 302 /login?next=…   (has cookie on /login → /overview)
  2. <AuthGuard>     validates the stored session; unauthenticated → router.replace(/login…)

Logout: signOut() clears storage + cookie → status unauthenticated (signedOut) → AuthGuard → /login?signedOut=1
        "Back" is blocked by the no-store headers, the pageshow/bfcache re-check and the guard.
```

| Decision | Why |
| --- | --- |
| **`AuthService` interface plus a single `authService` export** | Providers are swappable (Auth.js, OAuth, a JWT backend) without touching UI code. |
| **One `AuthProvider` owns user state** | Header, greeting, profile menu and profile page read the same `user`, so an edit appears everywhere in one render. |
| **Two-layer protection** | Middleware stops protected HTML before it is sent. The client guard verifies the real session and handles router-cache navigations and logout. |
| **Guard performs the logout redirect** | One place decides where unauthenticated users go, so components never navigate on auth changes themselves. |
| **`sanitizeRedirect`** | Blocks open redirects (`//evil.com`, absolute URLs) and `/login` redirect loops. |
| **Cookie re-sync in `getSession`** | Storage and cookie can't disagree, so redirect loops between middleware and the client are impossible. |
| **Avatars downscaled to 160px JPEG data URLs** | Keeps localStorage small. A real backend would upload the original to object storage. |
