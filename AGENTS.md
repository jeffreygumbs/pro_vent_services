# Monorepo Notes

- Portal production build verification: `npx nx run client-portal:build` and `npx nx run management-portal:build` from the repository root. Nx 24 infers these targets as direct `next build` commands; there are no `:production` configurations.
- Main website build verification: `npm run build` from `apps/provent`.
- `.nxignore` must continue to ignore `dist`. Without it, Nx infers generated apps under `dist/apps/*` as duplicate projects and subsequent portal builds fail with "Couldn't find any pages or app directory".
- Portal TypeScript aliases `react-hook-form` to the root copy in `apps/*/tsconfig.json` because portals compile shared Provent components across two node_modules trees. Keep react, react-dom, react-hook-form, zod, and resolver versions aligned between root `package.json` and `apps/provent/package.json`.
- If portal typecheck errors reappear after dependency or tsconfig changes, remove the generated incremental caches `apps/client-portal/.next/cache/.tsbuildinfo` and `apps/management-portal/.next/cache/.tsbuildinfo` before rebuilding.
- Portal booking availability is read-only from live ServiceMonster scheduling. `apps/provent/lib/booking/store.ts` is only a local mirror of portal-submitted appointments, not an availability source.
- Production environment variables, migration commands, admin provisioning, deployment topology, and launch verification are documented in `DEPLOYMENT.md`.
- Runtime authentication is portal-local Better Auth; `apps/api` is currently the schema/migration workspace and its legacy Hono auth service returns 410.
- Use `bun run build:all` from the repository root to build the marketing site and both portals. The API workspace is intentionally not part of `build:all` because it is not a deployed runtime service.
- Use `bun run db:migrate` from the repository root for production migrations.
- `nx.json` intentionally includes root lockfiles and `apps/provent/lib/**/*` in shared build inputs because both portals compile that shared code outside their project roots. Do not remove those inputs; otherwise Nx can reuse stale portal build caches after dependency or shared auth/database code changes.
- Bun remains the local package-manager workflow, but the root `package-lock.json` is intentionally committed for reproducible npm-based Vercel builds. Keep it synchronized when dependencies change.
