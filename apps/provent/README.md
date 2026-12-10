# Pro-Vent Services Website

Production marketing website and quote-intake application for Pro-Vent Services. In the full monorepo, this workspace also contains shared authentication, database, ServiceMonster, security, and portal-store code used by the client and management portals.

## Commands

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

From the monorepo root, use:

```bash
bun install
bun run typecheck
bun run build:all
bun run verify:integrations
```

## Production configuration

Required production configuration is documented in `DEPLOYMENT.md` at the monorepo root. At minimum, the marketing deployment requires PostgreSQL, ServiceMonster credentials, Resend, Turnstile, a rate-limit salt, and the production canonical site URL.

Do not commit `.env` files or the legacy local `data/` directory. Production persistence uses PostgreSQL; local JSON files are development fallback data only.

## Security notes

- Public contact and quote forms are protected by Cloudflare Turnstile and database-backed rate limiting.
- The staging/client-review host is noindexed through `proxy.ts`; `proventservices.ca` is the intended production host.
- ServiceMonster credentials must remain server-side secrets.
- Run `npm audit --omit=dev` before release and keep Next.js patched.
