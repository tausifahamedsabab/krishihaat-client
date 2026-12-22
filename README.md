# KrishiHaat Client

Farm-to-Home Harvest Pre-Order Platform — web client (Next.js App Router).

UI rebuilt from the Google Stitch export in `../design/` using the design
tokens in `tailwind.config.ts` / `src/app/globals.css` and the optimized
images in `public/images/design/` (provenance: `docs/design-assets.md`).
The original export is read-only reference material and is never copied
into production pages as raw HTML.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS 3 + shadcn-compatible primitives (`src/components/ui`)
- Better Auth client (`better-auth/react`, JWT plugin) — session cookie
  mints short-lived JWTs kept in memory only
- Lucide icons

## Pages

Public: `/`, `/batches`, `/batches/[id]`, `/about`, `/login`, `/register`,
`/payment/result`, custom 404. Dashboards: `/dashboard/user` (+orders,
payments, profile, ai-assistant), `/dashboard/operator` (+batches, new,
edit, batch orders, profile), `/dashboard/admin` (+crops, users, batches,
transactions, profile). Listing filters live in the URL query string;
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

Only `NEXT_PUBLIC_*` (non-secret) values belong in the client. `.env.local`
is git-ignored; never commit secrets.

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
`NEXT_PUBLIC_API_URL` to the production API origin (HTTPS). The API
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
- Git history: the assignment requires ≥20 client commits; the project is
  at 14 after G10. The remaining commits should come from future meaningful
  work (deployment, E2E tests, manual-QA fixes) — not filler commits.
