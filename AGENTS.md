# PROJECT KNOWLEDGE BASE

This file provides guidance to AI agents when working in the Pin monorepo.
Keep this as the canonical project memory. `CLAUDE.md` imports this file for
Claude Code.

## KEY NOTES

- Work from the repo root unless a command explicitly says otherwise.
- Package manager is Yarn 4.13.0 with the `node-modules` linker. Node must be
  `>=22.12.0 <23 || >=24.0.0`.
- `yarn dev` starts the normal local stack: server, web, and tenant-mgmt.
  Mobile is intentionally opt-in via `yarn dev:mobile`, `yarn ios`, or
  `yarn android`.
- Default local ports: server `3000`, web dashboard `3001`, tenant management
  `3002`.
- For readable Turbo output, append `--ui=stream` or run with
  `TURBO_UI=stream`.
- Server tests use a real local PostgreSQL database named `pinpoint_test`.
  They rebuild/migrate/seed that database before running and require Redis.
- Start local infrastructure with
  `docker compose -f apps/server/docker-compose.yml up -d`.
- Never use `prisma db push` or `prisma db pull`. Use migrations through
  `yarn db:migrate --name <name>` and deploy with `yarn db:deploy`.
- The default Prisma client is tenant-scoped. Use `unscopedPrisma` only for
  intentional cross-tenant work such as auth resolution, tenant lookup, or
  platform administration, and leave a short comment explaining why.
- Shared API shapes belong in `@pin/contracts`; shared TanStack Query keys
  belong in `@pin/query-keys`. Do not create app-local copies or inline query
  key arrays when a shared key should exist.
- Treat mobile compatibility as a release constraint. Prefer additive API
  changes while older mobile binaries may still be installed.
- `yarn dev` runs the server under nodemon, but the worker is a plain `tsx`
  process. If worker, scheduler, or queue behavior changes during a live dev
  session, restart the worker before trusting manual verification.

## Project Overview

Pin is a multi-tenant workplace operations platform. It includes:

- An Express API for auth, tenants, RBAC, pins, incidents, projects, equipment,
  inventory, locations, notifications, chat, analytics, and background jobs.
- A Next.js admin dashboard for tenant users.
- A Next.js internal tenant management portal.
- An Expo / React Native mobile app distributed through EAS builds and OTA
  updates.
- Shared packages for contracts, query keys, Prisma, linting, and TypeScript
  configuration.

## Monorepo Layout

```text
apps/
  server/        Express API, BullMQ workers, cron/job scheduling
  web/           Next.js tenant/admin dashboard, port 3001
  tenant-mgmt/   Next.js internal tenant management app, port 3002
  mobile/        Expo / React Native app

packages/
  database/      Prisma schema, migrations, generated client, tenant scoping
  contracts/     Zod schemas, response types, shared domain values
  query-keys/    TanStack Query key factories
  eslint-config/ Shared ESLint presets
  typescript-config/
                 Shared tsconfig presets
```

## Common Commands

Run from the repo root unless noted.

```bash
yarn install
yarn dev                  # server + web + tenant-mgmt
yarn dev --ui=stream      # same stack, stream logs instead of Turbo TUI
yarn dev:all              # every workspace with a dev script, including mobile
yarn dev:mobile           # Expo dev client
yarn dev:mobile:clear     # Expo dev client with cleared Metro cache
yarn ios                  # mobile iOS simulator
yarn android              # mobile Android emulator

yarn build
yarn lint
yarn typecheck
yarn test
yarn test:watch
```

Workspace-scoped examples:

```bash
yarn workspace @pin/server test -- src/features/pins/pins.test.ts
yarn workspace @pin/server test -- -t "creates a pin"
yarn workspace @pin/web typecheck
yarn workspace @pin/mobile lint
```

## Database

Prisma is owned by `packages/database`. The schema is split across
`packages/database/prisma/schema/*.prisma`; generated output lands in
`packages/database/generated/`.

```bash
yarn db:generate
yarn db:migrate --name your_migration_name
yarn db:deploy
yarn db:reset
yarn db:seed
yarn db:studio
```

Important rules:

- Write migrations deliberately. Do not use `prisma db push` or
  `prisma db pull`.
- When schema files change, regenerate and rebuild the database package before
  relying on server typecheck/test output.
- The default `prisma` export enforces tenant scoping and soft-delete filters
  based on schema fields. Tenant-scoped models require an active
  `runWithTenant(...)` context.
- `unscopedPrisma` bypasses tenant scoping. Reserve it for cross-tenant
  resolution/admin paths and make the reason visible in code.

## Tenant Scoping

`packages/database/src/client.ts` exports:

- `prisma`: a `$extends`-wrapped Prisma client that auto-injects `tenantId`
  into tenant-scoped model operations and auto-filters `deletedAt: null` on
  soft-delete models.
- `unscopedPrisma`: the raw client for intentional cross-tenant access.

Tenant context comes from `AsyncLocalStorage` in
`packages/database/src/tenant-context.ts` and is established by:

- `tenantMiddleware` for `/api/v1/public/<tenantCode>/...` routes.
- `authenticate` for authenticated routes. It resolves the token, validates the
  user against the database, sets `req.user`, `req.permissions`, `req.ctx`, and
  wraps downstream work in `runWithTenant(user.tenant, ...)`.

If you see `[tenant-scope] <Model> queried without tenant context`, either move
the query under the correct authenticated/public tenant path or use
`unscopedPrisma` only if the access is genuinely cross-tenant.

## Server

- Entry points: `apps/server/src/server.ts` for HTTP and
  `apps/server/src/worker.ts` for workers.
- App setup lives in `apps/server/src/app.ts`: helmet, request IDs,
  compression, CORS, JSON/body parsing with raw webhook body preservation,
  optional Clerk middleware, Bull Board, tenant middleware, HTTP logger, routes,
  404 handling, and the shared error handler.
- Routes mount under `/api/v1` from `apps/server/src/routes/v1/index.ts`.
- Feature modules live in `apps/server/src/features/<feature>/`. Routers export
  an Express router; domain logic usually belongs under `services/`.
- Use `asyncHandler` for async Express handlers.
- Throw `@hapi/boom` errors for expected HTTP failures. The shared
  `errorHandler` maps Boom, Zod, HTTP body parser, and known Prisma errors into
  the JSON API error shape.
- Validate `req.params`, `req.query`, and `req.body` with Zod schemas from
  `@pin/contracts` when a shared request shape exists.
- Authenticated routes compose `authenticate` with `requirePermission(...)` or
  `requireSelfOrPermission(...)`.
- RBAC permission names and scope helpers live in `apps/server/src/lib/rbac/`.
  Respect `OWN | TEAMS | ALL`; team-scoped reads should be clamped to the
  request context's department IDs.
- Path alias: `@/*` maps to `apps/server/src/*`.

### Background Jobs

BullMQ queues live under `apps/server/src/lib/jobs/` and notification/external
email queue code lives under the relevant feature folders.

- The HTTP process registers schedulers and enqueues work.
- The worker process starts cron, jobs, notifications, and external email
  workers.
- Scheduled tenant jobs are registered in `apps/server/src/lib/jobs/queue.ts`
  and dispatched through handlers in `apps/server/src/lib/jobs/registry.ts`.
- Existing scheduled jobs include location sync, recurring pins, overdue
  checks, notification cleanup, daily summaries, daily summary emails, and
  equipment end-of-life reminders.
- Cron schedules use the `America/New_York` timezone.

## Web Dashboard

- App: `apps/web`, Next.js 16 App Router, React 19, Tailwind v4.
- Port: `3001`.
- Route groups: `(auth)` for login/forgot password and `(org)` for the
  authenticated dashboard. Public request pages live under `app/request`.
- Components are organized by domain under `src/components/<domain>/`; shared
  primitives live under `src/components/shared/` and `src/components/ui/`.
- Data fetching uses TanStack Query. Import key factories from
  `@pin/query-keys` instead of inline arrays.
- Shared request/response types should come from `@pin/contracts`.
- `apps/web/src/proxy.ts` owns auth redirects, security headers, and CSP.
  Add new external origins there when browser features need them.
- Path alias: `@/*` maps to `apps/web/src/*`.

## Tenant Management

- App: `apps/tenant-mgmt`, Next.js 16, internal-only portal.
- Port: `3002`.
- Used for DEV/STG/PROD tenant configuration and activity review.
- API access is protected by `NEXT_PUBLIC_API_KEY`, which must match the
  server's `PLATFORM_API_KEY`.
- Keep this app operationally focused. It is not a public marketing surface.

## Mobile

- App: `apps/mobile`, Expo SDK 55, React Native 0.83, Expo Router.
- Routes live under `src/app` with `(auth)` and `(protected)` groups.
- Feature code lives under `src/features/`; reusable UI/services/hooks live
  under `src/shared`, `src/services`, and `src/hooks`.
- Path aliases are configured in both `apps/mobile/tsconfig.json` and
  `apps/mobile/babel.config.js`. Keep those in sync when adding aliases.
- EAS owns native build numbers with `appVersionSource: "remote"`. The
  human-readable app version is `apps/mobile/package.json`.
- `runtimeVersion.policy = "appVersion"`, so OTA updates only reach binaries
  with the same app version.
- Native changes, Expo SDK changes, native dependency changes, bundle ID
  changes, and app-version/runtime changes require a new EAS build, not just an
  OTA.

### Mobile Release Flow

```bash
yarn eas:mobile:ios:preview
yarn eas:mobile:android:preview
```

- Production native release: publish a GitHub Release tagged
  `mobile-vX.Y.Z`; `.github/workflows/mobile-release.yml` triggers EAS builds
  and submission.
- Preview OTA: push to `stg-mobile-release-*`; publishes to the `preview`
  channel.
- Production OTA: push to `mobile-release-*`; publishes to the `production`
  channel.
- For production OTA hotfixes, branch from the release line, keep
  `apps/mobile/package.json` pinned to the installed binary's app version, and
  back-merge or cherry-pick the fix to `main`.

## Contracts And Query Keys

When the server and clients need the same shape:

1. Add or update the Zod schema/type/domain values in `packages/contracts/src/`.
2. Export new contract entrypoints through `packages/contracts/package.json`.
3. Update the server route/service to parse with the shared schema.
4. Update web, tenant-mgmt, and/or mobile consumers.
5. Update `packages/query-keys/src/index.ts` when cache identity changes.

Prefer additive contract changes for mobile-facing APIs. Server behavior must
remain compatible with currently released mobile binaries before an OTA depends
on new fields or semantics.

## Testing Strategy

Server tests are Vitest tests against a real local PostgreSQL test database.
External services such as Redis, Stream Chat, email, and S3 are mocked in test
setup where appropriate.

Start dependencies:

```bash
docker compose -f apps/server/docker-compose.yml up -d
```

Run tests:

```bash
yarn test
yarn workspace @pin/server test
yarn workspace @pin/server test -- src/features/pins/pins.test.ts
yarn workspace @pin/server test -- -t "test name"
```

Notes:

- Root `yarn test` defaults `DATABASE_URL` to
  `postgresql://dev:devpass@localhost:5432/pinpoint_test` if unset.
- The server test script runs `test:db:setup`, which recreates/migrates/seeds
  `pinpoint_test`.
- Tests use `--no-file-parallelism` because they share the seeded database.
- Missing relations: run `yarn workspace @pin/server test:db:setup`.
- If tests fail with leftover data or unique constraints, run
  `yarn workspace @pin/server test:db:reset`.
- Turborepo may replay cached test results. Use `yarn test --force` when you
  need a deliberate rerun through Turbo.

## Code Quality

- TypeScript is strict repo-wide. `noUncheckedIndexedAccess` and
  `noImplicitOverride` are enabled.
- Prettier uses semicolons, double quotes, `printWidth: 80`, and
  `prettier-plugin-organize-imports`.
- Respect the existing framework and folder patterns before adding abstractions.
- Keep shared domain contracts in packages, not copied into apps.
- Avoid adding dependencies when local utilities or existing packages solve the
  problem cleanly.
- Keep comments sparse and useful; add them when they explain a non-obvious
  constraint, not when they narrate syntax.

## Deployment

- Pushes to `main` and `staging` trigger `.github/workflows/deploy.yml`.
- Amplify builds `apps/web` and `apps/tenant-mgmt` using `amplify.yml`.
- Server deploys are started by GitHub Actions but built/deployed through AWS
  CodePipeline and CodeBuild using `buildspec.yml`.
- CodeBuild runs Prisma migrations inside the VPC before packaging the Elastic
  Beanstalk artifact. Command: `yarn workspace @pin/database db:deploy`.
- CodePipeline push triggers must stay disabled; GitHub Actions is the deploy
  trigger.
- Turborepo Remote Cache is shared across local, GitHub Actions, Amplify, and
  CodeBuild. Environments need `TURBO_TOKEN` and `TURBO_TEAM=pin-dot-works`.
- Sentry sourcemaps upload only when `SENTRY_AUTH_TOKEN` is configured.

More detail lives in `docs/ci-caching.md` and
`docs/deployment-triggers.md`.

## Creating A Plan

When asked to create an implementation plan, research the relevant code first.
Include:

- Issues to address: the behavior or problem the change is meant to solve.
- Important notes: constraints, existing patterns, and risks discovered in the
  codebase.
- Implementation strategy: high-level files/flows to change.
- Tests: the smallest meaningful verification set.

Do not include timelines or rollback plans unless explicitly requested. Do not
write code as part of a plan unless the user asks for implementation too.
