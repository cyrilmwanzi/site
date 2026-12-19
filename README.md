# Scace Site

Marketing site and embedded Sanity Studio (`https://www.scace.io`) built with **TanStack Start**, **React 19**, **Tailwind CSS v4**, **Nitro**, and **Sanity CMS**.

- **Sanity Project ID**: `ue631l5m`
- **Dataset**: `production`
- **Embedded Studio**: `/studio`
- **Auth Portal**: `https://auth.scace.io/sign-in` and `https://auth.scace.io/sign-up`
- **App Releases**: Pulled live from `github.com/cyrilmwanzi/erpm` on `/downloads`

For non-technical editing instructions, see [`CONTENT_GUIDE.md`](./CONTENT_GUIDE.md).

---

## Local Development

```bash
pnpm install
cp .env.example .env
pnpm dev
```

The dev server starts on `http://localhost:3000`.

## Scripts

| Command             | Description                                     |
| ------------------- | ----------------------------------------------- |
| `pnpm dev`          | Run Vite dev server on port 3000                |
| `pnpm build`        | Build production SSR bundle                     |
| `pnpm start`        | Start built Nitro server (`PORT=${PORT:-3000}`) |
| `pnpm typecheck`    | Generate TanStack routes and run `tsc --noEmit` |
| `pnpm lint`         | Run `oxlint` and `eslint`                       |
| `pnpm format:check` | Check Prettier formatting                       |
| `pnpm test`         | Run Vitest suite                                |

---

## Environment Variables

Copy `.env.example` to `.env`:

- `VITE_SANITY_PROJECT_ID` — Sanity project ID (leave empty to use local seed fallbacks).
- `VITE_SANITY_DATASET` — Sanity dataset name (default: `production`).
- `VITE_SANITY_API_VERSION` — Sanity API version (default: `2025-02-01`).
- `SANITY_API_TOKEN` — Server-side **write token** (never prefix with `VITE_`). Required for persisting `/demo` leads to Sanity (`demoLead.<uuid>`) and running `scripts/seed-sanity.ts`.
- `SENTRY_DSN` / `VITE_SENTRY_DSN` — Optional Sentry error tracking DSNs.
- `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` — Optional PostHog analytics settings.

---

## Seeding Sanity CMS

`scripts/seed-sanity.ts` is **idempotent** and uses stable document `_id`s matching the embedded Studio structure. By default, existing documents are preserved and only missing/blank fields are filled.

Preview what would be created without writing anything:

```bash
npx tsx scripts/seed-sanity.ts --dry-run
```

Create missing documents and fill empty fields (safe to run repeatedly):

```bash
SANITY_API_TOKEN=<your-write-token> npx tsx scripts/seed-sanity.ts
```

Force-overwrite all seeded documents with the local defaults:

```bash
SANITY_API_TOKEN=<your-write-token> npx tsx scripts/seed-sanity.ts --force
```

> Never commit `SANITY_API_TOKEN`. After seeding, review and publish drafts inside `/studio`.
