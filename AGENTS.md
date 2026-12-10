# Provent App Notes

- Build verification: `npm run build` from `apps/provent`.
- TypeScript verification: `npx tsc --noEmit --pretty false` can be affected by stale generated types in `.next/dev` while a Next dev server is running; `npm run build` performs the authoritative Next.js typecheck.
- ESLint is currently blocked by the project's TypeScript 7 / typescript-eslint compatibility, not by application source errors.
- ServiceMonster web leads use `/v1/webleads` with Basic auth derived from the configured API username/password. Relevant environment variable names are `API_SERVICEMONSTER_USERNAME`, `API_SERVICEMONSTER_PASSWORD`, `API_SERVICEMONSTER_URL`, `SERVICEMONSTER_API_USERNAME`, `SERVICEMONSTER_API_PASSWORD`, and `SERVICEMONSTER_API_URL`.
- The canonical ServiceMonster REST API host is `https://api.servicemonster.net`; `lib/service-monster.ts` normalizes legacy `.com` host variants.
- Commercial/contact/auth emails require `RESEND_API_KEY`; production also requires a verified `RESEND_FROM_EMAIL` and must not rely on Resend's onboarding sender.
- Exact WCB status, liability limits, and crew safety certifications have not been verified. Commercial compliance copy should stay framed as documentation/coordination support until the client confirms exact facts.

## Integration verification

- Run `npm run verify:integrations` from `apps/provent` for a read-only ServiceMonster/Resend configuration check. It verifies authenticated account, route, and schedule reads without creating leads or jobs.
- ServiceMonster residential availability is derived from active routes and `/v1/scheduling` conflicts. Default public booking starts are `09:30` and `12:30`; override with `SERVICEMONSTER_BOOKING_START_TIMES` if operations change.
- Optional ServiceMonster tuning env vars: `SERVICEMONSTER_TIMEOUT_MS`, `SERVICEMONSTER_BOOKING_LEAD_TIME_MINUTES`, `SERVICEMONSTER_BOOKING_WORK_END_MINUTES`, and `SERVICEMONSTER_DRY_RUN=true` for non-production form testing.
- Residential submissions re-check the selected slot before calling `/v1/webleads`; when `selectedTime` is present, duration and route ID are included so ServiceMonster can create the job on the correct active route.
- `proxy.ts` adds `X-Robots-Tag: noindex, nofollow, noarchive` on non-production hosts so staging/preview deployments do not compete with `proventservices.ca`. Production hosts are `proventservices.ca` and `www.proventservices.ca`.
- Portal links are hidden unless `NEXT_PUBLIC_CLIENT_PORTAL_URL` is configured. Never fall back to `localhost` in public navigation.
- Do not use unsupported "hospital-grade", exact pathogen-efficacy percentages, or 24/7 emergency-support claims unless the client supplies substantiating product/business documentation.
- Production deployment requirements are documented in the monorepo root `DEPLOYMENT.md`; keep that file current when auth, database, Stripe, Turnstile, Resend, or ServiceMonster configuration changes.
- Better Auth, portal persistence, application rate limits, and Stripe webhook idempotency are PostgreSQL-backed. Production must not use the legacy JSON-file persistence fallback.
- `scripts/create-admin.ts` is the supported first-admin provisioning path. Prefer `ADMIN_PASSWORD` over command-line password arguments.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
