# msx-web

Separate frontend for `msx.dev`.

## Stack

- Vite
- React
- TypeScript
- React Router
- TanStack Query
- Radix/shadcn-style primitives
- Lucide icons
- `openapi-typescript` + `openapi-fetch`

## Env

Copy `.env.example` to `.env.local` and set:

- `VITE_API_BASE_URL`
- `VITE_DOCS_EMBED_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Optional live smoke creds:

- `SMOKE_USER_EMAIL`
- `SMOKE_USER_PASSWORD`

## Commands

- `npm run dev`
- `npm run build`
- `npm run test`
- `npm run lint`
- `npm run generate:api`
- `npm run sync:api`
- `npm run smoke:live`

## Deployment

Build output is `dist/`.

Cloudflare Pages needs the SPA fallback in [`public/_redirects`](/home/tornikeo/Documents/personal/projects/mothershipx-workspace/msx-web/public/_redirects).
