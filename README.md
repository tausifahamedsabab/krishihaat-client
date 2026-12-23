# KrishiHaat Client

Farm-to-Home Harvest Pre-Order Platform — web client (Next.js App Router).

KrishiHaat connects verified Bangladeshi farmer groups (operators) with city buyers: operators publish upcoming harvest batches, buyers pre-order by the kilogram and pay online through SSLCommerz, and admins manage crops, verify operators and watch platform analytics.

- **Live site:** `https://krishihaat.vercel.app` *(placeholder — replace with the deployed frontend URL)*
- **API:** `https://krishihaat-server-xi.vercel.app` *(intended production API; see the server repository)*
- **Repositories:** [client](https://github.com/tausifahamedsabab/krishihaat-client) · [server](https://github.com/tausifahamedsabab/krishihaat-server)

## Demo accounts

Created by `npm run seed` in the server repository (password for all: `Demo1234`).

| Role | Email | Notes |
|---|---|---|
| Admin | `admin@krishihaat.demo` | Crops CRUD, operator verification, analytics |
| Operator (verified) | `operator1@krishihaat.demo` | Can publish and manage batches |
| Operator (unverified) | `operator-pending@krishihaat.demo` | Waits for admin verification |
| User (buyer) | `buyer@krishihaat.demo` | Places pre-orders and pays |

These are development seed credentials only; never use them in production.

## AI feature

**KrishiHaat AI Assistant** — a Gemini-powered farm-produce assistant. Buyers (and operators) ask questions such as "Do you have mangoes in Dhaka this month?" and the server answers from the live open harvest batches stored in MongoDB, with a system instruction that keeps it on topic and prevents invented listings. The Gemini API key stays on the Express server; the client only calls `POST /api/ai/chat`. Reachable from the navbar and the buyer dashboard (`/dashboard/user/ai-assistant`), with loading and friendly error states.

## Stack & npm packages

- `next` 15 (App Router), `react` 19, `typescript` (strict)
- `tailwindcss` 3 + shadcn-compatible primitives in `src/components/ui`
- `better-auth` (+ `@better-auth/mongo-adapter` on the server) with the JWT plugin
- `lucide-react` icons, `clsx` + `tailwind-merge` (`cn`), `sonner` toasts, `motion` animations, `recharts` admin chart
- ESLint (`eslint-config-next`), PostCSS, Autoprefixer

## Pages

Public: `/`, `/batches`, `/batches/[id]`, `/about`, `/login`, `/register`,
`/payment/success`, `/payment/fail`, `/payment/cancel`, custom 404.
Dashboards: `/dashboard/user` (+orders, payments, ai-assistant),
`/dashboard/operator` (+batches, new, edit, batch orders), `/dashboard/admin`
(+crops, users, batches, transactions), shared `/dashboard/profile` and
`/dashboard/notifications`. Listing filters live in the URL query string;
dashboards are role-guarded client-side **and** enforced by server
middleware (never trust the UI guard alone).

## Prerequisites & setup

- Node.js >= 20.9, npm
- A running KrishiHaat server (see the server repo README): MongoDB,
  Better Auth secret/URL, optional Google/SSLCommerz/Gemini/ImgBB keys.

```bash
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm install
npm run dev                  # http://localhost:3000
```

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes for data/auth calls | Base URL of the API server incl. Better Auth (`http://localhost:5000` locally) |
| `SERVER_URL` | Server-side only | Target of the `/api/:path*` rewrite in `next.config.mjs`; falls back to `NEXT_PUBLIC_API_URL`, then `http://localhost:5000`. Never exposed to the browser |
| `NEXT_PUBLIC_ENABLE_STOCK_OUT_PREORDER` | No (default `false`) | Extra feature: enables the stock-out preorder queue; the PDF "Sold Out" behavior applies when off |

`NEXT_PUBLIC_*` values are exposed to the browser; keep secrets out of them.
`SERVER_URL` is read only by the Next.js server. `.env.local` is git-ignored;
never commit secrets.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm audit` | Dependency audit |

## Deployment (Vercel)

Import this repository with root directory `client/`. Set
`NEXT_PUBLIC_API_URL` to the production API origin (HTTPS) and `SERVER_URL`
to the same API origin so the Next.js `/api/:path*` rewrite can proxy
same-origin requests (no CORS, first-party cookies). The API
origin must allow this deployment's origin in CORS/`CLIENT_URL` and
Better Auth trusted origins. For cookie-based sessions to work smoothly,
prefer same-site subdomains (e.g. `app.` + `api.`); cross-site setups need
`AUTH_COOKIE_SAME_SITE=none` (https) on the server. See `DEPLOYMENT.md` and
the server repository's `DEPLOYMENT.md`. Nothing is deployed from this
repo automatically.

## Known limitations

- Public marketplace pages call the crops/batches APIs; until the server
  is configured and seeded (`npm run seed` in the server repo) they show
  explicit error/empty states rather than placeholder data.
- Google sign-in needs server-side Google credentials and the redirect URI
  `<API_URL>/api/auth/callback/google` registered in Google Cloud Console.
- The AI assistant needs `GEMINI_API_KEY` on the server; without it the
  server returns 503 and the UI shows that state honestly.
- Checkout redirects to SSLCommerz from My Orders; payment confirmation
  always happens server-side (see server `DECISIONS.md`).
- No client-side test runner is configured; the server suite covers the
  business logic.
