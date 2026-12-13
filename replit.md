# Омские сайты

Рабочая область содержит два самостоятельных сайта для локальных проектов: веломаркет «ВелоДвиж Омск» и барбершоп «Бритва и Ломбард».

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/velodvizh-omsk run dev` — run the ВелоДвиж Омск web app
- `pnpm --filter @workspace/britva-i-lombard run dev` — run the Бритва и Ломбард web app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `DATABASE_URL` is required by the separate API server; ВелоДвиж Омск does not use it.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Web artifacts: React, Vite, Tailwind CSS
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/velodvizh-omsk/src/data/products.ts` — local catalog and product data.
- `artifacts/velodvizh-omsk/src/pages/` — home, catalog, product, service, booking, cart, saved lists, and confirmation pages.
- `artifacts/velodvizh-omsk/src/state/StoreContext.tsx` — cart, favorites, comparison, demo orders, and bookings.
- `artifacts/velodvizh-omsk/src/components/` — shared layout, header, footer, product cards, and SEO metadata.
- `artifacts/velodvizh-omsk/src/assets/` — local product, category, and hero images.
- `artifacts/britva-i-lombard/src/` — the barbershop site's components, pages, local data, hooks, and context.
- `artifacts/britva-i-lombard/src/assets/` — generated barbershop photography.

## Architecture decisions

- The storefront uses local JavaScript data and browser `localStorage`; it does not call the separate API server.
- Checkout and repair booking are demonstrations: they save local records and never process payments or submit data to a server.
- Product and catalog structured data is added per route alongside page-specific title and description metadata.
- The barbershop stores bookings, reviews, profile details, service-price edits, blocked barber dates, and moderation settings in browser `localStorage`. Its booking and admin flows are demonstrations, not server-backed operations.

## Product

- **ВелоДвиж Омск:** visitors can browse and compare bicycle components, save favorites, build a cart, review Omsk delivery estimates, and save demo orders or repair appointments locally.
- **Бритва и Ломбард:** the Omsk barbershop includes service and master pages, multi-step local booking with overlap checks, a guest account, reviews, offers, a filtered/lightbox gallery, contacts, and a mock admin panel. Its admin password is client-side only.

## User preferences

- Keep both storefronts self-contained: no external backend; use local data files and `localStorage`.

## Gotchas

- Demo orders and bookings exist only in the browser that created them; clearing site storage removes them.
- Workflow-provided `PORT` and `BASE_PATH` are needed when building artifacts from the shell.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
