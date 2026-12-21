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
- Localization is enabled in config, but fields are not yet marked `localized: true` and routes are not `/en` `/sw` prefixed.
- Collections added: `Projects` (case study, results, gallery, testimonial, confidential-client flag) and `Services` (offerings, join to related projects). Both are drafts-enabled, localized (en/sw), searchable, have SEO fields and redirects. Slugs are shared across locales.
- No public routes yet: `/projects`, `/services`, their sitemaps, header links and the Archive block still need building, so draft preview links 404 for now.
- To do: branding, real SEO defaults, Turnstile on the form, newsletter signup, Cloudflare Access in front of `/admin`, production deploy (Caddy and systemd or Docker), off-site backups.
- `pnpm lint` currently fails with an ESLint config error inherited from the template (`eslint-config-next` via FlatCompat); not yet fixed.
- `pnpm audit --prod` reports one moderate advisory (esbuild inside `drizzle-kit`, a dev-time migration tool).
