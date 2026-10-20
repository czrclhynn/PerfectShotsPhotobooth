# Perfect Shots Photobooth

The existing dark React interface now uses a same-origin Express API and MySQL. Customer bookings, admin changes, gallery metadata, availability, reports, and sessions persist in the database. The package prices come from the repository artwork, as confirmed by the owner.

## Requirements

- Node.js 24 LTS (tested with 24.14), npm, and MySQL 8.0.16 or later (tested with 8.0.45).
- Chrome for browser tests, or a Playwright Chromium installation.
- An HTTPS domain and reverse proxy for production. This is a full-stack application; uploading only `dist/` to static hosting is insufficient.

## Local setup

1. Clone your repository and install the locked dependencies:

   ```sh
   git clone <repository-url> PerfectShotsPhotobooth
   cd PerfectShotsPhotobooth
   npm ci
   ```

   If Git LFS is enabled on your repository, also run `git lfs pull` so the real image files are available. The npm lockfile is authoritative.

2. Open MySQL as a database administrator and run the following, replacing the password before executing. Use a database host/account matching your installation:

   ```sql
   CREATE DATABASE perfectshots_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'perfectshots'@'127.0.0.1' IDENTIFIED BY 'replace-with-a-long-random-password';
   GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
     ON perfectshots_dev.* TO 'perfectshots'@'127.0.0.1';
   ```

3. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`). Set `DB_HOST`, `DB_PORT`, `DB_NAME=perfectshots_dev`, `DB_USER`, and `DB_PASSWORD`. Keep `APP_ORIGIN=http://localhost:8443` for the default local URL. Use that exact hostname in your browser. Database values never use the public `VITE_` prefix.

4. Create the schema, import the real business catalog and gallery, and optionally insert the two development bookings:

   ```sh
   npm run db:migrate
   npm run db:catalog
   npm run db:seed
   ```

   Migrations record checksums and run under a MySQL advisory lock. Do not edit an applied migration; add a new numbered SQL file with statements separated by `-- statement`. MySQL DDL is not transactionally rolled back: if a migration fails partway, inspect/repair the affected schema or restore a backup before retrying.

   Catalog import inserts only missing IDs and preserves admin edits. It imports 8 package variants, 3 add-ons, service areas, event types, terms, settings, and all **35 real sample outputs** from `assets/images/`. Layouts and feedback begin empty. `packages/` provides the four real flyers. `theme (ui)/` is absent from this checkout; visual reference material is never package data.

   Development seeding inserts only **Maricel Santos** (confirmed birthday, Polaroid Standee) and **Mark & Charize** (pending wedding, Polaroid Standee Magnet), with fictional contact details and November 2026 dates. It runs only outside production with a database ending in `_dev` or `_test`, skips a nonempty bookings table, and never deletes data. There is no automatic reset or startup seed.

5. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters in your private environment, then provision the first Super Admin:

   ```sh
   npm run db:admin
   ```

   Remove `ADMIN_PASSWORD` from the runtime environment after provisioning. There is no built-in/default production password. Reset an existing account only when intended with `npm run db:admin -- --reset-password`; this revokes its sessions. Super Admins can create additional accounts through Admin Accounts.

6. Start the development frontend and API:

   ```sh
   npm run dev
   ```

   Visit **http://localhost:8443** and **http://localhost:8443/#/admin**. Vite proxies `/api`, `/media`, and `/uploads` to the API on port 3001. If the frontend is already running, use `npm run dev:api` only. `npm run preview` also requires the API; use `npm start` for the complete production server.

## Production deployment

1. Provision an empty production database, e.g. `perfectshots`, and a dedicated account. Grant the migration privileges above only to the deployment identity; the runtime account needs SELECT, INSERT, UPDATE, DELETE on that database. Keep MySQL private and use verified TLS (`DB_SSL=true`) when the database is remote.
2. Deploy the repository, including `server/`, `assets/images/`, and `packages/`. Set a private environment file or service environment:

   ```dotenv
   NODE_ENV=production
   API_HOST=127.0.0.1
   API_PORT=3001
   APP_ORIGIN=https://bookings.your-domain.com
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=perfectshots
   DB_USER=perfectshots
   DB_PASSWORD=your-production-database-password
   DB_SSL=false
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

   Expose only HTTPS/HTTP at the proxy, with MySQL and the Node port private. Check `https://bookings.your-domain.com/api/health`, sign in, and verify an uploaded image. Production cookies require HTTPS; development HTTP is intentionally separate.

5. Review live package availability, service-area fees, business contacts, payment instructions, and terms in admin before launch. Staging remains unindexed by default through `.figma/make/site.json`; set `robots.index=true` and rebuild when ready for public indexing. Hash routing supports direct navigation but does not provide separate server-rendered SEO pages.

### Backups and operations

Back up MySQL and `UPLOAD_DIR` together, retain the repository image folders, and test a restore before accepting customer bookings. For a small single-server installation, a database administrator can use `mysqldump --single-transaction --no-tablespaces -h 127.0.0.1 -u backup_user -p --result-file=perfectshots-backup.sql perfectshots` (password prompt). Keep backups outside the public document root and protect customer information. New releases must preserve the upload directory. Archived records and uploaded files are retained deliberately; do not delete files referenced by database rows. Uploaded but unused files can be reviewed and removed by an operator after checking all media references.

Monitor `/api/health`, service errors and storage space. Server errors include request IDs without SQL, passwords, or customer payloads. Session records expire after eight hours; expired records are pruned on sign-in. Rate limits are per process; add a shared limiter before running multiple Node instances. Schedule availability uses a MySQL lock, so concurrent booking writes cannot reserve an overlapping slot.

## Behavior and access

- Customer flow: package/add-ons → available schedule → customer/event details → layout/venue → terms/review → saved reference. Status lookup requires the reference **and** the matching email or mobile number.
- Pending, under-review, confirmed and requires-changes bookings reserve their time. Cancelled, no-show and completed records do not. All schedules use Philippine time, stay within one day, and assume **one booth/team**. Use blocked periods for travel/setup buffers. Multiple booths and overnight events require a capacity/schedule extension.
- Totals and coverage are recalculated server-side. Existing bookings retain package, add-on, layout, travel-fee and accepted-terms snapshots. Optimistic versions prevent silently overwriting another booking editor.
- Staff can manage bookings and read operational data. Managers also manage the catalog, media, feedback, blocks, terms and settings. Only Super Admins manage accounts. Account changes revoke active sessions; the last active Super Admin cannot be removed.
- Sample Outputs supports upload, metadata edits, package/event dropdowns, featuring, numeric ordering, hide/show and archival. Featured samples sort first, then display order. Referenced packages/add-ons/layouts are archived instead of deleted. Removing a blocked period uses a confirmation dialog.
- Reports use MySQL aggregates and export CSV. Collected payments are manually recorded amounts; booking value includes confirmed/completed events. Feedback is accepted only for a completed booking and appears publicly after approval.
- Authentication uses salted scrypt hashes, hashed opaque session tokens, HttpOnly/SameSite cookies, production Secure cookies, CSRF and Origin checks, request limits, prepared SQL and strict validation. Password hashes are never returned by the API. Uploads are decoded/re-encoded to WebP with size and pixel limits.

## Verification

Create an isolated database and grant the same account access before running tests:

```sql
CREATE DATABASE perfectshots_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON perfectshots_test.* TO 'perfectshots'@'127.0.0.1';
```

```sh
npm test
npm run test:e2e
npm run build
npm run format:check
```

Tests require a database name ending in `_test` and never target the development or production database. Override its name with `TEST_DB_NAME`; other connection settings come from the private environment. Browser tests use ports 8444/3002, provision the two sample bookings only if empty, and require `ADMIN_EMAIL`/`ADMIN_PASSWORD` for their isolated account. Use a disposable test database, and do not run API and browser suites concurrently against the same database. Tests remove records created by their run; interrupted runs may require manual cleanup in that disposable database. Chrome is the default; install a Playwright Chromium build and set `PLAYWRIGHT_CHANNEL=chromium` if needed.

The API suite covers authentication/roles/CSRF, validation, catalog/images, CRUD/uploads, blocked slots, concurrent booking writes, idempotency, version conflicts, historical snapshots, lookup privacy, moderation, reports and logout. Browser checks cover all major routes at 360/768/1280/1600 widths, gallery keyboard controls, and a complete customer-to-admin booking. Screenshots/traces are local ignored files.

## Integrations still owned by deployment

There is no connected payment gateway, email/SMS/Viber sender, automatic confirmation delivery, cloud image storage, or public password-reset service. Customers receive an on-screen reference and use status lookup; staff review requests and contact customers manually using the configured business channels. Configure real hosting, HTTPS, production database credentials, backup jobs, and your final business terms before launch. Google Fonts is an external font dependency; local fallback fonts remain usable if unavailable.
