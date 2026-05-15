# Pin

Monorepo for the Pin platform. It contains the backend, both web apps, the Expo
mobile app, and the shared packages those apps use to stay on the same API and
tooling contracts.

## Workspace Layout

```text
apps/
  server/        Node/Express API and backend jobs
  web/           Next.js admin dashboard for pin.works
  tenant-mgmt/   Next.js tenant management app
  mobile/        Expo / React Native app

packages/
  database/      Prisma schema, migrations, and generated client package
  contracts/     Shared API request schemas, response types, and domain values
  query-keys/    Shared TanStack Query cache key factories
  eslint-config/ Shared ESLint presets
  typescript-config/
                 Shared tsconfig presets
```

## Tooling

- Package manager: Yarn 4.13.0 with the `node-modules` linker
- Task runner: Turborepo
- Node: `>=22.12.0 <23 || >=24.0.0`
- Web framework: Next.js
- Mobile framework: Expo / React Native with EAS Build and EAS Update
- Formatting and linting: shared Prettier and ESLint config from the repo root

## Getting Started

Install once from the repo root:

```bash
yarn install
```

Run the main local stack:

```bash
yarn dev        # web, server, and tenant-mgmt
yarn dev:all    # every workspace with a dev task, including mobile
```

To stream all Turborepo output directly in the terminal instead of using the TUI,
override the configured UI mode:

```bash
yarn dev --ui=stream
TURBO_UI=stream yarn dev
```

Mobile is intentionally opt-in because it often needs an Expo-specific command:

```bash
yarn dev:mobile        # Expo dev client
yarn dev:mobile:clear  # Expo dev client with a cleared Metro cache
yarn ios               # iOS simulator
yarn android           # Android emulator
```

Common repo tasks:

```bash
yarn lint
yarn build
yarn typecheck
yarn db:generate
yarn db:migrate --name your_migration_name
yarn db:reset
```

## Shared Packages

Shared code should live in packages when it defines a contract between apps or
between an app and the server.

- `@pin/contracts` is the source of truth for API request types, response-facing
  types, schemas, and shared domain values. Apps should import contract types
  directly from package entrypoints such as `@pin/contracts/equipment`.
- `@pin/query-keys` is the source of truth for React Query query and mutation
  keys. Apps should use these factories instead of inline array keys.
- `@pin/database` owns Prisma schema, migrations, and generated database client
  output.
- `@pin/eslint-config` and `@pin/typescript-config` keep web, tenant-mgmt,
  server, packages, and mobile on the same baseline tooling.

Avoid app-local copies of shared API shapes. If web, mobile, tenant-mgmt, or the
server need the same type or cache key, move it to the shared package and import
it directly.

## Development Flow

Root scripts use Turborepo filters so each app can keep the commands that make
sense for its runtime:

- `yarn dev` starts the web dashboard, server, and tenant management app.
- `yarn dev:mobile` starts Expo without forcing every normal web/server dev
  session to boot mobile.
- `yarn ios` and `yarn android` call the mobile workspace directly.
- `yarn eas:mobile:*` wrappers call EAS from the mobile workspace while still
  using the monorepo install.

When changing shared contracts or query keys, update the package first, then the
server and app consumers. PR checks are path-aware: touching mobile or shared
mobile dependencies runs the mobile workflow, touching web/shared web
dependencies runs web checks, and so on.

## Mobile Builds And Releases

Run EAS from `apps/mobile` or use the root workspace wrappers:

```bash
yarn eas:mobile:ios:preview
yarn eas:mobile:android:preview
```

Equivalent direct command:

```bash
cd apps/mobile
eas build -p ios --profile preview
```

Production native releases are driven by GitHub Releases:

1. Make sure `apps/mobile/package.json` has the version you intend to ship.
2. Create and publish a GitHub Release tagged `mobile-vX.Y.Z`.
3. `.github/workflows/mobile-release.yml` starts production EAS builds for iOS
   and Android with `--auto-submit`.

EAS owns build numbers because `apps/mobile/eas.json` uses
`appVersionSource: "remote"`. The release tag and `apps/mobile/package.json`
version are the human-readable version of record.

## OTA Updates

The mobile app uses Expo Updates with `runtimeVersion.policy = "appVersion"`.
That means an OTA update can only reach binaries with the same app version.

- Preview OTA: push mobile or shared mobile changes to a
  `stg-mobile-release-*` branch. The `mobile-ota-stg` workflow publishes to the
  `preview` channel.
- Production OTA: push mobile or shared mobile changes to a
  `mobile-release-*` branch. The `mobile-ota-prod` workflow publishes to the
  `production` channel.
- Native changes, Expo SDK changes, native dependency changes, bundle
  identifier changes, and app version/runtime changes require a new EAS build,
  not just an OTA.

For production hotfixes, branch from the release line you are patching, keep the
mobile app version aligned with the installed production binary, and push only
OTA-safe changes. The recent `mobile-release-1.8.2-force-update` flow is an
example: it kept the app version on `1.8.2` so the OTA could target `1.8.2`
clients.

## Coordinating Updates

Shared packages make cross-app changes safer, but they also mean updates should
be coordinated deliberately:

- Contract changes: add or update the type/schema in `@pin/contracts`, update
  the server implementation, then update web, tenant-mgmt, and mobile imports.
  Prefer additive API changes when existing mobile binaries are still in use.
- Query cache changes: add or update keys in `@pin/query-keys`, then update all
  consumers. Do not introduce new inline query key arrays in app code.
- Mobile-sensitive API changes: deploy server changes in a way that remains
  compatible with the currently released mobile app before publishing an OTA
  that depends on new behavior.
- OTA hotfixes: use a `stg-mobile-release-*` branch for preview/staging updates
  and a `mobile-release-*` branch for the installed production version. Keep the
  app version unchanged, and cherry-pick or back-merge the fix to `main`
  afterward so the next native release does not lose it.
- Native mobile releases: bump the mobile version, test a preview EAS build,
  publish the `mobile-vX.Y.Z` GitHub Release, then monitor the EAS builds and
  submissions.
- Web/server releases: merges to `main` trigger the deploy workflow for web,
  tenant-mgmt, and server. The server job waits for CodePipeline; the web and
  tenant-mgmt jobs start Amplify builds.

For more CI and deployment detail, see `docs/ci-caching.md` and
`docs/deployment-triggers.md`.
