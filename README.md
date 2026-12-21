# KrishiHaat Client

Farm-to-Home Harvest Pre-Order Platform — web client.

## Stack

- Next.js (App Router) + React + TypeScript (strict)
- Tailwind CSS
- ESLint (Next.js config)
- shadcn/ui compatible (`components.json`, `@/` path alias, CSS variables in `src/app/globals.css`)
- Motion compatible (React 19; add Motion components client-side in later phases)

## Prerequisites

- Node.js >= 20.9 (LTS recommended)
- npm

## Getting started

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the API server (non-secret, safe placeholder in `.env.example`) |

> Never put secrets in client environment variables. `.env.local` is git-ignored.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type check (`tsc --noEmit`) |

## Project structure

```
src/
  app/          App Router routes and global styles
  components/
    layout/     Header/footer shell
    ui/         shadcn/ui components (added via shadcn CLI in later phases)
  lib/          Shared utilities (e.g. `cn` class-name helper)
public/         Static assets
```
