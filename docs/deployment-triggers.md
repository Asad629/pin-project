# Deployment Triggers

This monorepo intentionally keeps deployment triggering simple: every push to
`staging` or `main` starts every deployment target for that branch.

```txt
staging -> pin-web staging, pin-tenant-management staging, pinpoint-st
main    -> pin-web main,    pin-tenant-management main,    pinpoint-prod
```

Turborepo Remote Cache is the optimization layer. Amplify and CodeBuild still
run the production build commands from the monorepo root, but unchanged
workspace tasks should restore from the shared cache when `TURBO_TOKEN` and
`TURBO_TEAM=pin-dot-works` are configured in the build environment.

## Elastic Beanstalk API

The `pinpoint-st` and `pinpoint-prod` AWS CodePipeline pipelines own the server
deployment mechanics:

```txt
CodePipeline source -> CodeBuild buildspec.yml -> Prisma migrate deploy -> EB deploy
```

GitHub Actions starts the appropriate pipeline for every deploy push:

```txt
staging -> pinpoint-st
main    -> pinpoint-prod
```

Notes:

- CodePipeline push triggers should stay disabled so the GitHub deploy workflow
  is the only server deploy trigger.
- During rollout, disable live CodePipeline push triggers only after this
  GitHub deploy workflow exists on the target branch. Disabling them before the
  workflow is merged creates a temporary server deploy gap.
- The GitHub deploy workflow polls CodePipeline and fails if Source, Build, or
  Deploy fails.
- The GitHub OIDC deployment role must allow
  `codepipeline:StartPipelineExecution`, `codepipeline:GetPipelineExecution`,
  `codepipeline:GetPipelineState`, and `codepipeline:ListActionExecutions` for
  `pinpoint-st` and `pinpoint-prod`.
- The EB build itself still uses Turborepo's pruned workspace flow in
  `buildspec.yml`.
- CodeBuild should have `TURBO_TOKEN` and `TURBO_TEAM=pin-dot-works`
  configured so its server build can use Vercel Remote Cache.

Verify CodePipeline push triggers are disabled with:

```bash
aws codepipeline get-pipeline --name pinpoint-st --region us-east-1 \
  | jq '.pipeline.triggers'

aws codepipeline get-pipeline --name pinpoint-prod --region us-east-1 \
  | jq '.pipeline.triggers'
```

## Amplify Next.js Apps

Amplify branch auto-build should stay disabled for `pin-web` and
`pin-tenant-management`. GitHub Actions starts the correct branch job with
`aws amplify start-job`.

Amplify build commands should invoke Turborepo from the monorepo root for
Next.js apps that consume shared workspaces. AWS documents this with
`frontend.buildPath: /` in each monorepo application entry. In this repo that
means `pin-web` runs `yarn turbo run build --filter=@pin/web` from the root
instead of running plain `yarn build` inside `apps/web`.

Because the build runs from the repo root, artifact and cache paths are also
root-relative: `apps/web/.next`, `apps/tenant-mgmt/.next`, and
`node_modules/**/*`. This lets Turborepo build upstream workspace dependencies
such as `@pin/contracts` before Next.js resolves their package exports.

Amplify branch environments should include `TURBO_TOKEN` and
`TURBO_TEAM=pin-dot-works` so frontend builds can use the shared Turborepo
Remote Cache.

Current Amplify apps:

```txt
pin-web                 d1rn114wo66ziw
pin-tenant-management   d3qvefadule78q
```

Example deploy command:

```bash
aws amplify start-job \
  --region us-east-1 \
  --app-id d1rn114wo66ziw \
  --branch-name main \
  --job-type RELEASE
```

References:

- Turborepo Remote Caching: https://turborepo.com/docs/core-concepts/remote-caching
- Turborepo GitHub Actions guide: https://turborepo.com/docs/guides/ci-vendors/github-actions
- Turborepo prune: https://turborepo.com/docs/reference/prune
- Amplify monorepo app roots and root build path: https://docs.aws.amazon.com/amplify/latest/userguide/monorepo-configuration.html
