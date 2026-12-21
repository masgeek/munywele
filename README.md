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

## First content

```powershell
pnpm bootstrap:content                                  # Home, About, Contact, Privacy + nav, as drafts
$env:CONTACT_EMAIL_TO='you@example.com'; pnpm bootstrap:content   # also email contact messages to you
$env:BOOTSTRAP_PUBLISH='true'; pnpm bootstrap:content            # publish immediately
```

The copy is generic placeholder text in English and Kiswahili. Edit it in the admin before publishing. The script is safe to re-run (pages are matched by slug).
A high or medium impact hero needs an image, so the home page starts with a low impact hero; switch it in the admin once you have a photo.

## Forms, email and spam protection

- **Contact form:** the Form block posts to Payload's `form-submissions`. Submissions are stored in Postgres and emailed to `CONTACT_EMAIL_TO`.
- **Newsletter:** the footer form calls `POST /api/subscribe` (double opt-in). Subscribers live in the `subscribers` collection (admin only; tokens are never readable). There is no sending tool yet: export confirmed subscribers from the admin and send with the mail tool of your choice, or add a Listmonk or hosted provider later.
- **Turnstile:** set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Without the secret, development accepts submissions but production **rejects** them (fail closed).
- **Email:** set `SMTP_HOST` and friends (see `.env.example`). Without SMTP, emails are only logged to the console (recipient and subject, not the body).

## Production (VPS)

Files in `deploy/`; nothing here has been run on a real server yet.

1. Install Docker (compose plugin), Caddy and `age` on the VPS; clone the repo to `/srv/munywele`.
2. `cp .env.production.example .env.production` and fill it in (strong `POSTGRES_PASSWORD`, `PAYLOAD_SECRET`, Turnstile and SMTP values, `BACKUP_AGE_RECIPIENT`). Generate the age key pair elsewhere (`age-keygen`) and keep the private key off the server.
3. Copy `deploy/Caddyfile` to `/etc/caddy/Caddyfile` and reload Caddy.
4. `./deploy/deploy.sh`: starts Postgres, takes a backup (if a schema exists), builds, runs `payload migrate`, restarts the web container and waits for `/healthz`. The same script runs from the manual **Deploy** workflow (needs `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS` secrets).
5. First run only: `docker compose --env-file .env.production -f deploy/docker-compose.prod.yml run --rm migrate` happens inside `deploy.sh`; then open `/admin` to create the first admin user.
6. **Protect `/admin`** with Cloudflare Access (Payload has no built-in 2FA): add a self-hosted application for `munywele.co.ke/admin*` and `/api/users/*`.
7. **Backups:** add a cron entry such as `17 2 * * * cd /srv/munywele && ./deploy/backup.sh >> /var/log/munywele-backup.log 2>&1`. Set `BACKUP_RCLONE_REMOTE` for the off-site copy. Test restores quarterly with `AGE_IDENTITY=key.txt ./deploy/restore.sh <backup>` (restores into a scratch database and drops it).
8. Add an uptime monitor on `https://munywele.co.ke/healthz`.

## Status and next steps

- Scaffolded from the official Payload `website` template v3.97.0, switched from MongoDB to Postgres.
- Bilingual routing: every public page lives under `/en` or `/sw` (`src/proxy.ts`). UI strings are in `src/i18n/dictionary.ts`; content fields are `localized: true` with fallback to English.
- Collections: Pages, Posts, Projects, Services, Subscribers, Media, Categories, Users. Projects and Services are drafts-enabled, localized, searchable, with SEO fields. Confidential clients are stripped from public API reads.
- Branding uses the supplied logos (`src/components/Logo/Logo.tsx`, theme tokens in `globals.css`). **Brand:** red and black from the Munywele Consulting logo files (`public/brand/`: `logo.svg` dark, `logo-white.svg` for dark backgrounds and the footer, `mark.svg` is the favicon). **Placeholders to replace:** the bootstrap copy and the site description in `src/utilities/siteConfig.ts`. After running `pnpm bootstrap:content` against a live server, restart it (or redeploy): the header and footer are cached.
- SEO: Organization (ProfessionalService) and Service JSON-LD, hreflang, per-collection sitemaps, robots, default share image.
- CI (`.github/workflows/ci.yml`): frozen install, generated-types check, lint, `tsc`, migrate on Postgres 17, integration tests, build. An advisory job runs `pnpm audit --prod`. Dependabot opens weekly grouped PRs.
- Integration tests (`pnpm test:int`) refuse to run unless `DATABASE_URL` points at a database whose name contains test, ci, mig or scratch.
- Database schema is managed with Payload migrations in `src/migrations/`: after changing collections run `pnpm payload migrate:create <name>` and commit the result.
- Not done: Cloudflare Access setup, a newsletter sending tool, analytics with a consent notice, the template demo seed (`/next/seed`) has not been re-checked with localized fields, real photography and copy. The Docker and deploy files are untested on a server.
- `pnpm audit --prod` reports one moderate advisory (esbuild inside `drizzle-kit`, a dev-time migration tool).
