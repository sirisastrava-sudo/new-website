# SASTRAVA Corporate Platform

Full-stack corporate website and client/admin workspace built with Next.js App Router, TypeScript, PostgreSQL, Prisma 7's PostgreSQL driver adapter, and Google OAuth through NextAuth.

## What is included

- Public Home, About Us, Services, Contact Us, and database-backed detail pages for the four seeded SASTRAVA service categories.
- Google sign-in, verified-email enforcement, profile completion, role-based dashboards, and an isolated local-only test-auth fixture.
- Client profiles, consent-backed service interests, contact enquiries, duplicate-interest protection, and private client record access.
- Admin clients, lead status and assignment, follow-up history, persistent in-app notifications, service publishing, contact settings, and image uploads.
- REST route handlers for public services, contact enquiries, client profiles/dashboards/interests, and protected admin management.
- PostgreSQL migrations, unit tests, Playwright end-to-end coverage, and a local PostgreSQL Compose file.

No client, project, achievement, testimonial, contact detail, or external credential is represented as real unless SASTRAVA supplies it. The four service descriptions are editable starter copy and can be changed by an Admin.

## Requirements

- Node.js 20.9 or newer (Node 22 LTS recommended).
- Docker Compose for the included local PostgreSQL setup, or a separately managed PostgreSQL instance.
- Google OAuth client credentials for real sign-in. They are not required for local fixture-based development.

## Run locally

1. Copy `.env.example` to `.env`. Set a random `NEXTAUTH_SECRET` (for example `openssl rand -base64 32`) and the PostgreSQL URLs.
2. Start the local database with `docker compose up -d db`. The Compose file binds only to localhost and creates `sastrava` and `sastrava_test` databases.
3. Install packages and prepare the database:

   ```sh
   npm install
   npm run db:migrate -- --name init
   npm run db:seed
   ```

4. Start the app:

   ```sh
   npm run dev
   ```

   Open `http://localhost:3000`.

The seed command creates the four editable service categories and blank contact settings. It creates **one synthetic Admin and one synthetic Client fixture** only when `ENABLE_TEST_AUTH=true`, `TEST_AUTH_SECRET` is set, and the process is not in production. Their reserved `.invalid` emails are not real accounts. Keep this option disabled outside isolated local/test environments.

### Frontend preview without database credentials

The public Home, About Us, Services, service-detail, and Contact Us pages can render without a database. When `DATABASE_URL` is unset, the site labels itself as a preview and displays the same starter service copy used by the database seed. The contact form is disabled and does not send or store information; service-interest actions stay inactive. Sign-up and login pages remain visible, but authentication requires both a configured database and Google OAuth credentials. This preview fallback does not affect the database-backed APIs or replace persisted data when a database is configured.

### Home page (3D scroll experience)

The Home route is a five-scene, scroll-driven experience built with one client-only React Three Fiber canvas behind server-rendered, semantic HTML: SASTRAVA, The New Creation Cycle, Consultant/Innovator/Incubator, Our Services, and Transform. Scene copy, links and interactions remain available if WebGL is unsupported, the WebGL context is lost, or reduced motion is enabled. The supplied visual references are optimized local poster images in `public/home/`; they contain no live page copy.

The scene order and timing are in `src/components/home/scroll/sceneTimeline.ts`. On desktop, `src/app/globals.css` sizes the scene sections and transition spacers to 700svh total (600svh scroll travel plus the final Transform viewport hold), matching the 0–1 scene ranges. The shared scroll hook also measures the rendered sections, so the camera, progress rail and cross-fades stay aligned when responsive content changes those heights. Transform's interactive overlay stays within the viewport during its final hold. The camera follows Catmull–Rom poses in the order SASTRAVA → New Creation → Roles → Services → Transform; each transition window also cross-fades its outgoing and incoming 3D scene. Camera, scene-specific movement, and the cycle pulse read normalized scroll progress, so reversing scroll reverses their movement rather than advancing an independent animation clock. `progressStore.ts` provides that shared value. `quality.ts` sets capped high/medium/low rendering tiers, and the renderer can downgrade once after its initial frame-time sample. The particle cloud and pixel ratio follow the selected tier; coarse-pointer devices use the low tier.

```sh
npm run test:e2e:home
```

This dedicated Playwright workflow starts a database-free preview server and covers scene content, navigation, keyboard role details, reduced motion, WebGL fallback, and a narrow mobile viewport. It does not run the database-resetting test setup used by the full application E2E suite. Install the Playwright Chromium browser first if needed with `npx playwright install chromium`.

## Google OAuth

1. Create a Google OAuth client in the Google Cloud project owned by SASTRAVA.
2. Add `http://localhost:3000` (or your deployed origin) as an authorized JavaScript origin.
3. Add `http://localhost:3000/api/auth/callback/google` (or `<deployed-origin>/api/auth/callback/google`) as an authorized redirect URI.
4. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_URL`, and `NEXTAUTH_SECRET` in the deployment's secret store. Never commit actual credentials.

Google sign-in requires a verified Google email. Public OAuth accounts always begin as `CLIENT`; a submitted role is never accepted. For production, create the initial Admin account by signing in once with Google, setting `ADMIN_EMAIL` to that exact verified address, and running `npm run db:bootstrap-admin` against the intended database. The command refuses unverified or nonmatching accounts and refuses to create another Admin when one already exists. The first client profile completion requires an Admin to be provisioned so its notification can be persisted.

## Development authentication fixture

For an OAuth-free local test session, set these values in `.env`:

```dotenv
ENABLE_TEST_AUTH=true
TEST_AUTH_SECRET=<a-random-local-only-secret>
TEST_ADMIN_EMAIL=admin@example.invalid
TEST_CLIENT_EMAIL=client@example.invalid
```

Run `npm run db:seed` to create the two clearly synthetic fixtures. On `/login`, use one fixture email and the shared local fixture secret. The fixture provider is omitted in production, requires `.invalid` addresses, and looks up roles only from the database. Do not copy fixture credentials into deployed environments.

## Database and migrations

- `prisma/schema.prisma` contains the authentication adapter models plus users, profiles, services, interests, leads, lead activities, notifications, contact messages, site settings, media metadata, rate-limit counters, audit logs, and optional testimonials. `prisma.config.ts` loads `DATABASE_URL` from `.env`; runtime database access uses Prisma's PostgreSQL driver adapter.
- `npm run db:migrate -- --name <change>` creates a development migration.
- `npm run db:deploy` applies checked-in migrations in a deployment.
- `npm run db:seed` safely upserts starter services and settings.
- `npm run db:bootstrap-admin` provisions the configured, verified Admin account.

Use managed PostgreSQL backups and retention in production. The application does not create database backups itself.

## Validation and tests

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
```

Playwright uses `TEST_DATABASE_URL` only and resets that database before running. Its database name must contain `test` (for example `sastrava_test`); **the database must be disposable**. Tests use synthetic fixture authentication, exercise the public navigation/contact form, client service-interest and notification workflow, duplicate prevention, lead follow-up, and client/admin access boundaries. Never point `TEST_DATABASE_URL` at production or important data. Unit tests require no database.

## Production setup and security notes

- Configure PostgreSQL, Google OAuth, `NEXTAUTH_URL`, and a high-entropy `NEXTAUTH_SECRET` using deployment secrets. Run `npm run db:deploy` and `npm run db:seed` as controlled release steps.
- Set SASTRAVA's approved contact details in Admin → Website settings. The `.env` contact values are initial display fallbacks only.
- Update and approve the privacy notice and data-retention policy for applicable legal requirements before production use.
- Contact and service-interest writes require explicit consent and are committed together with a lead and persistent Admin notification. Client identifiers and roles come from the server session/database; client APIs return only the signed-in client's records.
- Admin APIs require a current database-backed Admin role. Only profile-safe data is returned by APIs; OAuth tokens are never exposed to the UI.
- Sensitive mutating APIs require a same-origin `Origin` header and use database-backed rate limits. Behind a reverse proxy, configure it to overwrite `X-Real-IP` (not append/forward user-supplied values). Without a trusted client IP, the app uses a shared fallback bucket.
- Admin image uploads accept PNG/JPEG/WebP only, inspect file signatures, use generated filenames, and limit files to 5 MiB. They are stored under `public/uploads`; production must provide durable persistent disk or replace this adapter with approved object storage.
- Admin notifications are persistent and the dashboard refreshes their unread count periodically. No WebSocket service or email delivery credentials are configured, and the app does not claim that external email notifications were sent.
- Social links, office address, phone, email, real testimonials, team details, and verified achievements are intentionally not invented.

## Available checks

- `npm test` covers request validation and media signature/name handling.
- `npm run test:e2e` is the integration workflow; it needs the disposable PostgreSQL test DB and a Playwright Chromium installation.
- Google OAuth, production email delivery, cloud media storage, and the legal adequacy of the placeholder privacy notice require SASTRAVA-owned configuration/review.
