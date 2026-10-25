# Perfect Shots Photobooth

Perfect Shots Photobooth is a React 19, Vite 8, and Tailwind CSS 4 application with a same-origin Express API. The current backend uses **PostgreSQL through `pg`**. Customer bookings, admin changes, gallery metadata, availability, reports, and sessions use database records. Package prices come from the repository artwork, as confirmed by the owner.

## What changed

- Replaced browser-only mock data and simulated login with a database-backed API, password hashing, server sessions, and role-based administration.
- Added customer booking submission, reference/contact status lookup, availability checks, admin CRUD, gallery management, feedback moderation, report exports, editable terms, and settings.
- Preserved the dark Perfect Shots identity while standardizing controls, forms, dialogs, responsive navigation, loading/error states, and image fallbacks. The latest homepage update labels the Strip and Strip Dedication samples and adjusts the hero collage and Polaroid crop.
- Initialized the real package catalog and 35 repository samples separately from the two optional development bookings. No invented testimonials or layout records are required to populate empty screens.
- Ported the database adapter, schema, migrations, report queries, and session queries from MySQL to PostgreSQL. Recent fixes preserve `clientName`/`eventType` response names and return booking event dates as text.

The PostgreSQL transition still has follow-up work listed under [Current verification and migration gaps](#current-verification-and-migration-gaps). Earlier MySQL test results do not establish that the current PostgreSQL version is deployment-ready.

## Project structure

| Path                                               | Responsibility                                                        |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| `src/App.tsx`, `src/pages/`                        | Hash routing, customer pages, and protected admin screens             |
| `src/components/`, `src/lib/`                      | Shared forms/dialogs, API client, catalog context, and types          |
| `src/index.css`, `src/admin.css`, `src/polish.css` | Global styles and the approved dark visual system                     |
| `server/routes/`, `server/services/`               | Public/admin endpoints, validation, authentication, and booking rules |
| `server/db/`, `server/scripts/`                    | PostgreSQL adapter, schema, catalog, migrations, and provisioning     |
| `assets/images/`, `packages/`                      | Real event outputs and authoritative package flyers                   |
| `tests/`                                           | API integration and Playwright browser suites                         |
| `var/uploads/`                                     | Default upload storage; ignored by Git                                |

`docs/AUDIT.md` records the original implementation audit and MySQL-era decisions; it is historical context. This README describes the current PostgreSQL checkout.

## Requirements

- Node.js 24 or later, npm, and a PostgreSQL server. `.mise.toml` selects Node 24; the repository does not pin a PostgreSQL server version.
- Git LFS to retrieve the image files tracked by `.gitattributes`.
- Chrome for browser tests, or a Playwright Chromium installation.
- An HTTPS domain and reverse proxy for production. This is a full-stack application; uploading only `dist/` to static hosting is insufficient.

## Local setup

1. Clone your repository and install the locked dependencies:

   ```sh
   git clone <repository-url> PerfectShotsPhotobooth
   cd PerfectShotsPhotobooth
   npm ci
   ```

   Run `git lfs install` and `git lfs pull` so the real image files are available. The npm lockfile is authoritative.

2. Open `psql` as a PostgreSQL administrator, for example `psql -h 127.0.0.1 -p 5432 -U postgres -d postgres`. Create the application role and database, replacing the password before executing:

   ```sql
   CREATE ROLE perfectshots LOGIN PASSWORD 'replace-with-a-long-random-password';
   CREATE DATABASE perfectshots_dev OWNER perfectshots ENCODING 'UTF8';
   \connect perfectshots_dev
   GRANT USAGE, CREATE ON SCHEMA public TO perfectshots;
   ```

3. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`). **Override `DB_PORT=5432`** for a default PostgreSQL installation: both the example file and the fallback in `server/config.mjs` still contain the old port `3306`. Configure:

   ```dotenv
   NODE_ENV=development
   PORT=8443
   API_PORT=3001
   API_HOST=127.0.0.1
   APP_ORIGIN=http://localhost:8443
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_NAME=perfectshots_dev
   DB_USER=perfectshots
   DB_PASSWORD=your-local-database-password
   DB_SSL=false
   UPLOAD_DIR=var/uploads
   TRUST_PROXY_HOPS=0
   ```

   Use the exact `APP_ORIGIN` hostname in your browser; mutation requests check the origin. Connection settings are read from individual `DB_*` variables; the application does not read `DATABASE_URL`. Database values never use the public `VITE_` prefix. For remote TLS connections, set both `DB_SSL=true` and `DB_SSL_REJECT_UNAUTHORIZED=true`; the latter must be added manually because it is missing from `.env.example`. The current code disables certificate verification when it is omitted.

4. Create the schema, import the real business catalog and gallery, and optionally insert the two development bookings:

   ```sh
   npm run db:migrate
   npm run db:catalog
   npm run db:seed
   ```

   Migrations record checksums and run within a PostgreSQL transaction protected by a migration advisory lock. Do not edit an applied migration; add a new numbered SQL file with statements separated by `-- statement`. Failed migration transactions are rolled back.

   The current `001_initial.sql` creates a fresh PostgreSQL schema. It is not a MySQL-to-PostgreSQL data converter. Existing MySQL installations need a separately planned export/import that preserves IDs, references, booking history, and media paths; there is no automatic transfer script.

   Catalog import inserts only missing IDs and preserves admin edits. It imports 8 package variants, 3 add-ons, service areas, event types, terms, settings, and all **35 real sample outputs** from `assets/images/`. Layouts and feedback begin empty. `packages/` provides the four real flyers. `theme (ui)/` is absent from this checkout; visual reference material is never package data.

   Development seeding inserts only **Maricel Santos** (confirmed birthday, Polaroid Standee, November 14, 2026) and **Mark & Charize** (pending wedding, Polaroid Standee Magnet, November 21, 2026), with fictional contact details. These dates are fixed seed values. It runs only outside production with a database ending in `_dev` or `_test`, skips a nonempty bookings table, and never deletes data. There is no automatic reset or startup seed. These are the intended seed records, not a live assertion about the contents of an existing database.

5. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters in your private environment, then provision the first Super Admin:

   ```sh
   npm run db:admin
   ```

   Remove `ADMIN_PASSWORD` from the runtime environment after provisioning. There is no built-in/default production password. Reset an existing account only when intended with `npm run db:admin -- --reset-password`; this revokes its sessions. Super Admins can create additional accounts through Admin Accounts.

6. Start the development frontend and API:

   ```sh
   npm run dev
   ```

   Visit [the website](http://localhost:8443) and [admin](http://localhost:8443/#/admin). Vite proxies `/api`, `/media`, and `/uploads` to the API on port 3001. If the frontend is already running, use `npm run dev:api` only. `npm run preview` also requires the API; use `npm start` with `NODE_ENV=production` for the complete production server.

## Initial package prices

| Package            | Standee / non-magnet | Magnet |
| ------------------ | -------------------: | -----: |
| 4R                 |               ₱2,300 | ₱3,300 |
| Strip Bookmark     |               ₱2,300 | ₱3,300 |
| Strip with Message |               ₱2,800 | ₱3,300 |
| Polaroid           |               ₱3,800 | ₱4,800 |

These are catalog initialization values from the artwork. The API reads the database, so later admin price changes take effect without changing frontend constants. Polaroid Standee includes two hours of unlimited shots, a 3×4 Polaroid frame, two shots per session, high-quality 4R prints, non-fade/waterproof output, a customized layout, and five ref magnets.

## Production deployment

Resolve the [migration gaps](#current-verification-and-migration-gaps) and validate against PostgreSQL before using this deployment workflow for customer bookings.

1. Provision an empty PostgreSQL production database, e.g. `perfectshots`, and a dedicated migration role that owns its schema objects. Use a separate runtime role with database CONNECT, schema USAGE, table SELECT/INSERT/UPDATE/DELETE, and sequence USAGE/SELECT privileges; arrange default privileges for future migrations. Keep PostgreSQL private and use verified TLS (`DB_SSL=true` and `DB_SSL_REJECT_UNAUTHORIZED=true`) when the database is remote.
2. Deploy the repository, including `server/`, `assets/images/`, and `packages/`. Set a private environment file or service environment:

   ```dotenv
   NODE_ENV=production
   API_HOST=127.0.0.1
   API_PORT=3001
   APP_ORIGIN=https://bookings.your-domain.com
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_NAME=perfectshots
   DB_USER=perfectshots
   DB_PASSWORD=your-production-database-password
   DB_SSL=false
   DB_SSL_REJECT_UNAUTHORIZED=true
   UPLOAD_DIR=/srv/perfectshots-data/uploads
   TRUST_PROXY_HOPS=1
   ```

   Replace the domain, credentials, and upload path. `APP_ORIGIN` is the exact public origin without a trailing slash. `TRUST_PROXY_HOPS=1` assumes exactly one trusted proxy; use 0 for a direct connection. On Windows, choose an absolute writable upload directory, such as `C:/PerfectShotsData/uploads`. Never commit `.env`, uploads, database data, or credential files.

3. Build with development dependencies, then apply migrations and catalog initialization using the deployment database identity:

   ```sh
   npm ci --include=dev
   npm run build
   npm run db:migrate
   npm run db:catalog
   npm run db:admin
   npm prune --omit=dev
   npm start
   ```

   Set temporary `ADMIN_*` variables before `db:admin` as described above, then remove the bootstrap password. **Do not run `db:seed` in production.** Set `NODE_ENV=production` before starting; the API then serves the built frontend and media itself. Start under your operating system's service manager with automatic restart, a non-administrator account, and logs captured. For a subsequent build, reinstall dev dependencies with `npm ci --include=dev`.

4. Terminate TLS at a reverse proxy. For example, Caddy can use this configuration after your domain points to the server:

   ```caddyfile
   bookings.your-domain.com {
     reverse_proxy 127.0.0.1:3001
   }
   ```

   Expose only HTTPS/HTTP at the proxy, with PostgreSQL and the Node port private. Check `https://bookings.your-domain.com/api/health`, sign in, and verify an uploaded image. The health endpoint runs `SELECT 1`; it confirms connectivity, not schema completeness or booking correctness. Production cookies require HTTPS; development HTTP is intentionally separate.

5. Review live package availability, service-area fees, business contacts, payment instructions, and terms in admin before launch. Staging remains unindexed by default through `.figma/make/site.json`; set `robots.index=true` and rebuild when ready for public indexing. Hash routing supports direct navigation but does not provide separate server-rendered SEO pages.

### Backups and operations

Back up PostgreSQL and `UPLOAD_DIR` together, retain the repository image folders, and test a restore before accepting customer bookings. Use an appropriately privileged backup role and a PostgreSQL client compatible with the server:

```sh
pg_dump -h 127.0.0.1 -p 5432 -U backup_user -W -Fc -f perfectshots-backup.dump perfectshots
```

Restore into a separately provisioned empty database for verification, rather than overwriting the live database:

```sh
pg_restore -h 127.0.0.1 -p 5432 -U restore_user -W --no-owner --no-acl -d perfectshots_restore perfectshots-backup.dump
```

Restore media files and verify permissions alongside the database. Keep backups outside the public document root and protect customer information. New releases must preserve the upload directory. Archived records and uploaded files are retained deliberately; do not delete files referenced by database rows. Uploaded but unused files can be reviewed and removed by an operator after checking all media references.

Monitor `/api/health`, service errors and storage space. Server errors include request IDs without SQL, passwords, or customer payloads. Session records expire after eight hours; expired records are pruned on sign-in. Rate limits are per process; add a shared limiter before running multiple Node instances. Booking transactions attempt PostgreSQL advisory locking, but the lock ordering currently needs correction before concurrent reservation safety can be guaranteed.

## Behavior and access

- Customer flow: package/add-ons → available schedule → customer/event details → layout/venue → terms/review → saved reference. Status lookup requires the reference **and** the matching email or mobile number.
- Pending, under-review, confirmed and requires-changes bookings reserve their time. Cancelled, no-show and completed records do not. All schedules use Philippine time, stay within one day, and assume **one booth/team**. Use blocked periods for travel/setup buffers. Multiple booths and overnight events require a capacity/schedule extension.
- Totals and coverage are recalculated server-side. Existing bookings retain package, add-on, layout, travel-fee and accepted-terms snapshots. Optimistic versions prevent silently overwriting another booking editor.
- Staff can manage bookings and read operational data. Managers also manage the catalog, media, feedback, blocks, terms and settings. Only Super Admins manage accounts. Account changes revoke active sessions; the last active Super Admin cannot be removed.
- Sample Outputs supports upload, metadata edits, package/event dropdowns, featuring, numeric ordering, hide/show and archival. Featured samples sort first, then display order. Referenced packages/add-ons/layouts are archived instead of deleted. Removing a blocked period uses a confirmation dialog.
- Reports query PostgreSQL aggregates and provide CSV export; the revenue aliases still need the correction noted below. Collected payments are manually recorded amounts; booking value is intended to include confirmed/completed events. Feedback is accepted only for a completed booking and appears publicly after approval.
- Authentication uses salted scrypt hashes, hashed opaque session tokens, HttpOnly/SameSite cookies, production Secure cookies, CSRF and Origin checks, request limits, prepared SQL and strict validation. Password hashes are never returned by the API. Uploads are decoded/re-encoded to WebP with size and pixel limits.

## Verification

Create an isolated PostgreSQL database using an administrator connection:

```sql
CREATE DATABASE perfectshots_test OWNER perfectshots ENCODING 'UTF8';
\connect perfectshots_test
GRANT USAGE, CREATE ON SCHEMA public TO perfectshots;
```

```sh
npm test
npm run test:e2e
npm run build
npm run format:check
```

These commands describe the available checks; they are not a claim that the current PostgreSQL port passes them. In particular, `npm run test:e2e` requires the browser suite's remaining MySQL cleanup code to be ported first.

Tests require a database name ending in `_test`. Override its name with `TEST_DB_NAME`; other connection settings come from the private environment, including the PostgreSQL `DB_PORT`. Browser tests use ports 8444/3002, provision the two sample bookings only if empty, and require `ADMIN_EMAIL`/`ADMIN_PASSWORD` for their isolated account. Use a disposable test database, and do not run API and browser suites concurrently against the same database. Test cleanup also needs the correction listed below. Chrome is the default; run `npx playwright install chromium` and set `PLAYWRIGHT_CHANNEL=chromium` if using Playwright's browser build instead.

The API suite covers authentication/roles/CSRF, validation, catalog/images, CRUD/uploads, blocked slots, concurrent booking writes, idempotency, version conflicts, historical snapshots, lookup privacy, moderation, reports and logout. Browser checks cover all major routes at 360/768/1280/1600 widths, gallery keyboard controls, and a complete customer-to-admin booking. Screenshots/traces are local ignored files.

### Current verification and migration gaps

The following are visible in the current source and must be resolved and retested before a production sign-off:

- **Connection defaults:** `.env.example` and `server/config.mjs` still default to port 3306. Explicitly set the PostgreSQL port and the TLS verification flag described above.
- **Browser tests and cleanup:** `tests/browser.spec.ts` still imports `mysql2/promise`, which is no longer a declared dependency, and uses MySQL cleanup calls. The API test helper can also match an unrelated record when both `reason` values are undefined; its cleanup should target the exact created record.
- **Concurrent bookings:** `server/db/index.mjs` acquires a transaction-scoped advisory lock before `BEGIN`, so it does not cover the subsequent booking transaction. Acquire the lock inside the transaction and rerun the conflicting-booking tests.
- **Update timestamps:** the PostgreSQL schema gives `updatedAt` an insert default, but no update trigger or explicit assignment replaces MySQL's former automatic update behavior. Terms-version checks and edit timestamps require this to be restored.
- **Result compatibility:** report revenue aliases are unquoted camelCase names, and blocked-schedule deletion still checks MySQL's `affectedRows` although the PostgreSQL query helper returns rows. Correct these before relying on those admin actions.

The documentation refresh does not rerun the application test suites or certify live database contents. A frontend build alone would not validate these database behaviors.

## Integrations still owned by deployment

There is no connected payment gateway, email/SMS/Viber sender, automatic confirmation delivery, cloud image storage, or public password-reset service. Customers receive an on-screen reference and use status lookup; staff review requests and contact customers manually using the configured business channels. Configure real hosting, HTTPS, production database credentials, backup jobs, and your final business terms before launch. Google Fonts is an external font dependency; local fallback fonts remain usable if unavailable.
