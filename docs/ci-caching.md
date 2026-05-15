# CI Caching And Deployment Builds

This repo uses GitHub Actions as a preflight layer and AWS Amplify /
CodePipeline as the deployment build layer. Keep those responsibilities
separate:

- Pull requests run app lint/build checks and one workspace-wide format check.
- Push deploy workflows start every deployment target for the branch.
- Turborepo owns task graph caching through Vercel Remote Cache. GitHub Actions
  passes `TURBO_TOKEN` and `TURBO_TEAM` to jobs that invoke `turbo`, and the
  same values must be present in Amplify and CodeBuild.

## Turborepo Remote Cache

Local development is linked with:

```bash
npx turbo login
npx turbo link
```

GitHub Actions needs:

```txt
Repository secret:   TURBO_TOKEN
Repository variable: TURBO_TEAM=pin-dot-works
```

The reusable app workflow and the format workflow inherit `TURBO_TOKEN` from
callers and expose `TURBO_TEAM` from repository variables. If either value is
missing, Turbo still works, but it falls back to the runner-local cache only.

Amplify and CodeBuild also run `turbo` during deployment. Configure the same
environment variables in those platforms so production deploy builds can read
and write the shared cache. Do not commit the token to the repo.

To verify that a CI or deploy build is authenticated, inspect the build log for:

```txt
Remote caching enabled
```

If the log says `Remote caching disabled`, the build did not receive a usable
`TURBO_TOKEN` / `TURBO_TEAM` pair. GitHub `actions/cache` hits for Yarn
archives or `node_modules` are separate from Turborepo Remote Cache hits.

The local `npx turbo link` command writes machine-local Turbo config under
`.turbo/`, which is gitignored. That links a developer checkout, but it does
not configure GitHub Actions, Amplify, or CodeBuild.

## Yarn Install Cache

The repo uses Yarn 4 with `nodeLinker: node-modules`, so `actions/setup-node`
package-manager caching is not enough by itself. The local
`.github/actions/yarn-install` action caches:

```txt
.yarn/cache
**/node_modules
.yarn/ci-cache
```

This follows the same practical pattern used by large Yarn node-modules
monorepos such as Cal.com: cache downloaded archives, the installed
`node_modules` tree, and Yarn's install state separately.

## Deploy Workflow Build Policy

The unified `deploy.yml` workflow does not rebuild apps in GitHub after a push
to `main` or `staging`:

- Pull request workflows already run lint/build checks plus a workspace-wide
  format check before merge.
- Amplify runs the real production Next.js build from `amplify.yml`.
- CodePipeline runs the real server build from `buildspec.yml`.
- Running a GitHub build first duplicates the slowest step without producing
  the deployed artifact.

`server.yml` and `contracts.yml` only run on pull requests. On `main` /
`staging` pushes, `deploy.yml` starts the web, tenant-management, and server
deployment systems. CodePipeline and Amplify build the actual deployed
artifacts, and Turborepo Remote Cache keeps unchanged workspace tasks fast.

Server preflight passes a placeholder `DATABASE_URL` into `app-ci.yml` because
Prisma generate validates the datasource URL while building `@pin/database`.
The placeholder is only for lint/build preflight; the server test job creates
its own Postgres service database, and CodeBuild uses the deployment
environment `DATABASE_URL` before running `@pin/database` migrations.

`server.yml` keeps server preflight as one GitHub check. It starts the
Postgres/Redis services that server tests need, installs once, and runs server
lint, build, and tests through one Turbo graph:

```bash
yarn exec turbo run lint build @pin/server#test --filter=@pin/server --output-logs=new-only
```

That keeps the workflow simple and documented:

- The pull request `paths` filter decides when the server workflow should run.
- Remote Cache lets Turbo skip the `@pin/server#test` script itself, including
  DB setup and Vitest, when the task has a cache hit.

The root `yarn test` script also runs this same Turbo task. It sets
`DATABASE_URL` to the local `pinpoint_test` database only when the caller has
not already provided one, so CI keeps using its own service database URL. Use
`yarn test --force` when you intentionally want to ignore the cache and rerun DB
setup plus Vitest.

## Amplify Cache

Amplify runs app builds from the monorepo root, so each app caches:

```txt
.yarn/cache
.yarn/install-state.gz
apps/<app>/.next/cache
```

Do not cache root `node_modules` in Amplify. It is much larger than the useful
Yarn archive cache, and recent staging deploys spent more time compressing and
uploading that cache than running Turbo itself. Do not cache `.turbo/cache`
there either; Vercel Remote Cache is the shared Turbo artifact store for local
machines, GitHub Actions, Amplify, and CodeBuild when the platform has
`TURBO_TOKEN` and `TURBO_TEAM` configured.

The app-specific `.next/cache` path stays because it helps Next.js rebuilds when
an app has a real cache miss.

## CodeBuild Cache

The server deployment build uses `turbo prune`, installs the pruned workspace in
`out/`, then ships production `node_modules` to Elastic Beanstalk. CodeBuild
should cache only Yarn package archives, not the generated `out/node_modules`
tree or deployment artifact:

```txt
.codebuild-yarn-cache
```

`buildspec.yml` sets `YARN_CACHE_FOLDER` to that root-level cache directory so
both `yarn dlx turbo@2.9.8 prune` and the pruned workspace install can reuse
downloaded package archives. The CodeBuild project must use an S3 cache type for
this buildspec cache block to take effect. Local CodeBuild cache is
intentionally avoided because the server project runs in a VPC to reach the
private deployment database, and AWS documents local cache mode as unsupported
for VPC builds.

`@pin/server` builds with `tsconfig.build.json`, which excludes Vitest files and
test helpers from the production `dist/` artifact. The build clears `dist/`
first so stale test outputs from older local builds cannot be uploaded by the
explicit Sentry sourcemap step.

References:

- Turborepo GitHub Actions guide: https://turborepo.dev/docs/guides/ci-vendors/github-actions
- Turborepo Vitest guide: https://turborepo.dev/docs/guides/tools/vitest
- Turborepo Remote Caching: https://turborepo.dev/docs/core-concepts/remote-caching
- Cal.com `cal.diy` GitHub workflows: https://github.com/calcom/cal.diy/tree/main/.github
