# Pro-Vent Production Deployment

This repository contains three production Next.js applications:

- `apps/provent`: public marketing website and quote/booking intake
- `apps/client-portal`: customer portal, booking, quotes, invoices, and Stripe payment links
- `apps/management-portal`: staff/admin portal

The `apps/api` workspace is currently used for the shared PostgreSQL/Drizzle schema and migrations. Its legacy Hono auth service is disabled; authentication is served directly by each portal through Better Auth.

## Repository requirement

The monorepo root must be version-controlled for a reproducible portal deployment. Versioning only `apps/provent` is not sufficient because the client and management portals, root dependency lockfile, migrations, and deployment documentation live outside that nested repository. Do not commit `.env` files or the local `data/` directory; the root `.gitignore` excludes them.

## Production architecture

- PostgreSQL stores Better Auth users/sessions, portal records, booking appointments, application rate limits, and processed Stripe webhook events.
- Client and management portals share the same auth database but must be deployed as separate HTTPS origins.
- ServiceMonster remains the operational CRM/scheduling system. Portal booking availability is read from ServiceMonster; public leads are submitted to ServiceMonster web leads.
- Stripe is used only for hosted customer invoices. Invoice payment status is synchronized through the signed Stripe webhook.
- Cloudflare Turnstile protects public contact and quote forms.
- Resend sends auth, contact, and commercial-quote email.

## Required environment variables

Use a production database and production secrets. Do not copy development `.env` files into a production deployment.

Local generated secret files `.env.production.marketing`, `.env.production.client`, `.env.production.management`, and `.env.production.admin` are intentionally ignored by Git. They contain generated random auth/rate-limit/admin secrets and copied local service credentials where available. Before deployment, replace every `PASTE_...` placeholder with the corresponding production service value, then upload the values to the appropriate Vercel project. Do not commit or print these files.

| Variable | Marketing site | Client portal | Management portal | Notes |
| --- | --- | --- | --- | --- |
| `DATABASE_URL` | required | required | required | PostgreSQL connection string. Use the same production database for all three apps. |
| `RATE_LIMIT_SALT` | required | required | required | Random long secret used to hash rate-limit identifiers; production runtime fails closed if it is missing. |
| `BETTER_AUTH_SECRET` | not used | required | required | Same cryptographically random secret on both portals; must be at least 32 characters. |
| `BETTER_AUTH_URL` | not used | required | required | Exact HTTPS origin of that portal, for example `https://<client-portal-host>` or `https://<management-portal-host>`. Must not be localhost. |
| `BETTER_AUTH_TRUSTED_ORIGINS` | not used | required | required | Comma-separated exact HTTPS origins allowed to call auth. Include each app's own origin; add `www`/preview variants only if intentionally used. |
| `RESEND_API_KEY` | required | required | required | Production Resend key. |
| `RESEND_FROM_EMAIL` | required | required | required | Verified production sender. Do not use `onboarding@resend.dev`. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | required | not used | not used | Public Turnstile site key. |
| `TURNSTILE_SECRET_KEY` | required | not used | not used | Turnstile server secret. |
| `NEXT_PUBLIC_SITE_URL` | required | not used | not used | `https://proventservices.ca` for production canonical metadata. |
| `NEXT_PUBLIC_CLIENT_PORTAL_URL` | required | not used | not used | Exact HTTPS client-portal origin. If unset or non-HTTPS in production, the public portal link is hidden. |
| `API_SERVICEMONSTER_USERNAME` or `SERVICEMONSTER_API_USERNAME` | required | required | required | ServiceMonster API username. |
| `API_SERVICEMONSTER_PASSWORD` or `SERVICEMONSTER_API_PASSWORD` | required | required | required | ServiceMonster API password. |
| `SERVICEMONSTER_API_URL` or `API_SERVICEMONSTER_URL` | optional | optional | optional | Defaults to `https://api.servicemonster.net`. Legacy hostnames are normalized. |
| `STRIPE_SECRET_KEY` | not used | required | not used | Stripe secret key for invoice creation. |
| `STRIPE_WEBHOOK_SECRET` | not used | required | not used | Signing secret for the client portal webhook endpoint. |
| `AUTH_REQUIRE_EMAIL_VERIFICATION` | not used | optional | optional | Defaults to `true` in production. Keep it `true` unless there is a deliberate operational reason otherwise. |
| `BETTER_AUTH_DISABLE_SIGNUP` | not used | omit/false | `true` | Set to `true` on the management portal so only the client portal exposes public credential signup. Do not set this while running the initial admin creation script. |

Optional ServiceMonster tuning variables:

- `SERVICEMONSTER_TIMEOUT_MS` default `15000`
- `SERVICEMONSTER_BOOKING_START_TIMES` default `09:30,12:30`
- `SERVICEMONSTER_BOOKING_LEAD_TIME_MINUTES`
- `SERVICEMONSTER_BOOKING_WORK_END_MINUTES`
- `SERVICEMONSTER_DRY_RUN=true` only for non-production testing; do not enable in production

## First-time database setup

From the monorepo root:

```bash
bun install
bun run db:migrate
```

The migration command uses `apps/api/drizzle.config.ts` and the migrations in `apps/api/drizzle`.

Use a fresh production database for launch. The current development database has contained demo/test accounts; do not reuse it for production without auditing and removing non-production data.

## Create the first admin

Prefer passing the password through the environment so it does not appear in shell history:

```bash
export ADMIN_PASSWORD='<generated-long-random-password>'
export ADMIN_NAME='Pro-Vent Admin'
bun run create-admin admin@example.com
unset ADMIN_PASSWORD ADMIN_NAME
```

The script creates a Better Auth credential user and promotes that user to `role=admin`. If the user already exists, the script refuses to promote them unless `--promote-existing` is explicitly supplied.

After the first sign-in, save the admin password in the company password manager. There is no self-service role-management UI yet; additional admins require a deliberate database/script operation.

## Build and verification commands

From the monorepo root:

```bash
bun install
npm ci --prefix apps/provent
bun run typecheck
bun run build:all
bun run verify:integrations
```

Useful focused checks:

```bash
npm run build --prefix apps/provent
npx nx run client-portal:build
npx nx run management-portal:build
npm audit --omit=dev --prefix apps/provent
bun run audit:production
```

The Next.js production output used by the applications is each app's normal `.next` output. The root `dist` directory is an Nx auxiliary output area and is not the canonical deployment artifact.

For process-based/Node hosting, build first and then start each app from the monorepo checkout:

```bash
cd apps/provent && npm start -- -p 4200
cd apps/client-portal && npx next start -p 4201
cd apps/management-portal && npx next start -p 4202
```

Use the platform-assigned public port/reverse proxy in real deployments rather than exposing those example ports directly. The portal start commands depend on the monorepo root `node_modules`, so deploy the full monorepo artifact rather than copying only a portal subdirectory.

## Deployment topology

Deploy three separate HTTPS applications:

1. Marketing site: `proventservices.ca`
2. Client portal: `portal.proventservices.ca`
3. Management portal: `manage.proventservices.ca`

The portals import shared code from `apps/provent`, so build them from the monorepo rather than treating each portal directory as a standalone repository.

Set each app's environment variables independently. In particular, do not reuse the same `BETTER_AUTH_URL` for both portals; it must match the origin of the app being deployed.

### Vercel project settings

Create three Vercel projects connected to the same monorepo. Set the project root directories as follows:

| Project | Root directory | Production domain |
| --- | --- | --- |
| Marketing site | `apps/provent` | `proventservices.ca` |
| Client portal | `apps/client-portal` | `portal.proventservices.ca` |
| Management portal | `apps/management-portal` | `manage.proventservices.ca` |

Each app directory contains a `vercel.json` with the required framework, install command, and build command. The portal install commands run `npm ci` at the monorepo root because portals compile shared code against the root dependency tree. The root `package-lock.json` is therefore required for reproducible Vercel builds even though Bun remains the local package-manager workflow.

When importing the projects, keep Vercel's default monorepo behavior that includes source files outside each root directory. The portals require `apps/provent/lib` and `apps/provent/components` to be present during the build.

## Stripe webhook setup

In Stripe, create a webhook endpoint pointing to the client portal:

```text
https://<client-portal-host>/api/stripe/webhook
```

Subscribe at minimum to:

- `invoice.paid`

Copy the webhook signing secret into `STRIPE_WEBHOOK_SECRET` on the client portal. The endpoint verifies Stripe signatures and records processed event IDs in `stripe_events` to avoid duplicate processing.

## Domain/indexing behavior

- `provent.jeffreygumbs.com` is a client-review/staging host and receives `X-Robots-Tag: noindex, nofollow, noarchive`.
- `proventservices.ca` and `www.proventservices.ca` are treated as production hosts.
- Canonical metadata points to `https://proventservices.ca`.
- Do not remove staging protection until the production DNS and canonical domain are live.

## Production launch date and DNS cutover

Target public launch date: **2027-01-01**.

The production domains have been assigned to the Vercel projects, but DNS is still controlled at the external DNS provider (currently Hostinger-style `dns-parking.com` nameservers). Do not change the apex records early unless an early public cutover is acceptable. To cut over DNS, create/update these records at the DNS provider:

| DNS record | Type | Value |
| --- | --- | --- |
| `@` / `proventservices.ca` | `A` | `216.198.79.1` |
| `@` / `proventservices.ca` | `A` | `64.29.17.1` |
| `www` | `CNAME` | `6b3a8d0cd12c00e6.vercel-dns-017.com.` |
| `portal` | `CNAME` | `fc47d129d1a6fa50.vercel-dns-017.com.` |
| `manage` | `CNAME` | `c65a73893a0db4ed.vercel-dns-017.com.` |

Remove conflicting Hostinger/CDN records for the same names. After DNS propagates, verify with:

```bash
npx vercel domains verify proventservices.ca
npx vercel domains verify www.proventservices.ca
npx vercel domains verify portal.proventservices.ca
npx vercel domains verify manage.proventservices.ca
```

## Production launch checklist

1. Create a fresh production PostgreSQL database and run `bun run db:migrate`.
2. Configure every required environment variable for all three deployed apps.
3. Generate secrets with a cryptographic random generator; never reuse development secrets.
4. Create the first admin with `bun run create-admin`.
5. Configure the Stripe webhook and confirm signature verification.
6. Confirm the Resend sender domain is verified.
7. Confirm the Turnstile site key and secret are for the production hostnames.
8. Confirm `SERVICEMONSTER_DRY_RUN` is absent or `false`.
9. Run `bun run verify:integrations` with `NODE_ENV=production`; it must complete without missing production configuration.
10. Build all apps with `bun run build:all`.
11. After deployment, verify:
    - marketing homepage returns 200
    - staging host still returns the restrictive `X-Robots-Tag`
    - production host does not return the restrictive `X-Robots-Tag`
    - unauthenticated client API routes return 401
    - unauthenticated management API routes return 401 or 403
    - client signup sends verification email
    - password-reset request sends email and the reset link reaches `/auth/reset-password`
    - admin sign-in cannot access admin APIs until the account has `role=admin`
    - a test Stripe webhook appears in `stripe_events` without creating a real customer invoice

## Operational security notes

- Rotate ServiceMonster, Stripe, Resend, Turnstile, database, and Better Auth secrets if they were ever placed in a development file shared outside the secret manager.
- Restrict the Google Maps API key by HTTP referrer and enabled APIs if the map component is enabled.
- Keep email verification enabled in production.
- Do not create admins through the public signup UI. Use the admin script or a deliberate audited database operation.
- Set `BETTER_AUTH_DISABLE_SIGNUP=true` on the management portal after provisioning the first admin. Client-role users still cannot access management APIs because authorization is role-checked server-side.
- Review existing database users before launch and remove demo/test accounts only with an explicit backup and operator approval.
- Keep dependencies updated and run `npm audit --omit=dev --prefix apps/provent` before each release.
