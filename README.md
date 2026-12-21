# munywele.co.ke

Consultancy website and portfolio. Payload CMS 3 + Next.js 16 + PostgreSQL.
Locales: English (default) and Kiswahili, with fallback to English.

*IITA Internal Use*

## Local setup

1. Create a dedicated database and role (run as a Postgres superuser):

   ```sql
   CREATE ROLE munywele LOGIN PASSWORD 'choose-a-strong-password';
   CREATE DATABASE munywele OWNER munywele;
   ```

   Or use Docker: `docker compose up -d` (user, password and database are all `munywele`; development only).
2. Edit `.env` and set `DATABASE_URL`. Secrets for `PAYLOAD_SECRET`, `CRON_SECRET` and `PREVIEW_SECRET` are already generated. `.env` is gitignored.
3. `pnpm install`, then `pnpm dev` and open http://localhost:3000/admin to create the first admin user.
4. Optional demo content: use the seed button on the admin dashboard.

## Commands

- `pnpm dev`: dev server
- `pnpm build` / `pnpm start`: production build and server (needs a reachable database)
- `pnpm generate:types` and `pnpm generate:importmap`: run after changing collections or components
- `pnpm payload migrate:create` and `pnpm payload migrate`: use migrations in production; dev mode auto-pushes the schema

## Status and next steps

- Scaffolded from the official Payload `website` template v3.97.0, switched from MongoDB to Postgres.
- Bilingual routing: every public page lives under `/en` or `/sw` (`src/proxy.ts` redirects unprefixed paths using the `NEXT_LOCALE` cookie, then `Accept-Language`). UI strings are in `src/i18n/dictionary.ts`; content fields are `localized: true` with fallback to English. The language switcher is in the header.
- Collections added: `Projects` (case study, results, gallery, testimonial, confidential-client flag) and `Services` (offerings, join to related projects). Both are drafts-enabled, localized (en/sw), searchable, have SEO fields and redirects. Slugs are shared across locales.
- Public routes: `/{locale}/projects`, `/{locale}/projects/[slug]`, `/{locale}/services`, `/{locale}/services/[slug]`, plus per-collection sitemaps (`/projects-sitemap.xml`, `/services-sitemap.xml`, with hreflang alternates). Confidential clients are hidden from the public API and pages.
- Verified on a disposable PostgreSQL 17: `next build` succeeds, both languages render, and the confidential-client field is stripped from unauthenticated API reads.
- To do: branding (site name is a placeholder in `src/utilities/siteConfig.ts`), a home page and header links, the template seed script (`/next/seed`) has not been re-checked with localized fields, real SEO defaults, Turnstile on the form, newsletter signup, Cloudflare Access in front of `/admin`, production deploy (Caddy and systemd or Docker), off-site backups.
- `pnpm lint` currently fails with an ESLint config error inherited from the template (`eslint-config-next` via FlatCompat); not yet fixed.
- `pnpm audit --prod` reports one moderate advisory (esbuild inside `drizzle-kit`, a dev-time migration tool).
- CI (`.github/workflows/ci.yml`) runs on push to `main` and on pull requests: frozen install, generated-types check, `tsc`, `payload migrate` on a Postgres 17 service, then `pnpm build`. A separate advisory job runs `pnpm audit --prod`. Dependabot (`.github/dependabot.yml`) opens weekly grouped PRs for npm and GitHub Actions.
- Database schema is managed with Payload migrations in `src/migrations/`. After changing collections or fields run `pnpm payload migrate:create <name>` and commit the result; apply with `pnpm payload migrate` on deploy. Dev mode still auto-pushes the schema.
