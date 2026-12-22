# Deployment — KrishiHaat Frontend (Vercel)

The API is deployed separately from `krishihaat-server` (see that repository's
`DEPLOYMENT.md`). This document covers only the frontend project.

## Vercel project settings

- Import the `krishihaat-client` repository; framework preset **Next.js**,
  root directory = repository root. No `vercel.json` is required.
- Build command `npm run build`, output handled by Next.js.

## Environment variables (names only)

| Name | When | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Required in production builds | Public https origin of the API project |

`NEXT_PUBLIC_*` values are inlined at build time, so changing the API URL
requires a redeploy. The client refuses to build in production without it and
rejects `localhost` URLs in production (`src/lib/api/http.ts`).

## Cross-domain notes

- The API project must set `CLIENT_URL` to this deployment's origin and
  `BETTER_AUTH_URL` to its own origin.
- If the two projects are on different sites (different `*.vercel.app`
  subdomains qualify), the API needs `AUTH_COOKIE_SAME_SITE=none` (https) so
  the session cookie is sent. Same registrable domain custom domains
  (e.g. `app.example.com` + `api.example.com`) keep the safer `lax`.
- Google sign-in: the redirect URI is registered on the **API** domain
  (`<API_URL>/api/auth/callback/google`); this project only needs the API URL.
- Login redirects use `?next=<internal path>` and `window.location.origin`,
  so they keep working on the production domain without changes.

## Manual steps

1. Create the Vercel project from the GitHub repository.
2. Add `NEXT_PUBLIC_API_URL` (Production and Preview as needed).
3. Deploy the API project first, then this one.
4. Verify sign-in, dashboard redirects and checkout navigation in the browser.

Nothing is deployed automatically from this repository.
