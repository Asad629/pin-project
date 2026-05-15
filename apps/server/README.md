# Pinpoint Server

## Prerequisites

- Node.js 22+
- Yarn
- Docker and Docker Compose

## Initial Setup

1. **Install dependencies:**

   ```bash
   yarn install
   ```

2. **Start PostgreSQL and Redis:**

   ```bash
   docker-compose up -d
   ```

3. **Setup database:**
   ```bash
   yarn dev:setup
   ```
   This resets the dev database and seeds test data.

## Daily Development

```bash
docker-compose up -d  # Start database + redis
yarn dev              # Start server (auto-kills existing processes)
```

## Database

**Local development:**

```bash
yarn db:migrate --name "description"  # Create migration from repo root
yarn db:generate                      # Update client
yarn db:studio                        # View database
yarn db:seed                          # Re-seed data
```

Prisma is owned by `packages/database` in the monorepo. You do not need to `cd apps/server` for migrations.

**Important:** Never use `prisma db push` or `prisma db pull`.

## Testing

Tests are integration tests that run against a **real PostgreSQL database**. To keep your dev database and active sessions safe, tests use a separate `pinpoint_test` database.

### How It Works

- `.env.test` defines a `DATABASE_URL` pointing to `pinpoint_test` (not `pinpoint_dev`)
- When you run `yarn test`, Vitest automatically loads `.env.test` which overrides `.env` values
- The test setup (`setup.ts`) mocks external services (Redis, Stream Chat, email, S3) but uses the real database
- Tests run sequentially (`--no-file-parallelism`) to avoid DB conflicts between test files
- From the repo root, `yarn test --filter=@pin/server` runs through Turborepo and can skip DB setup plus Vitest on a cache hit. Use `yarn test --force` to rerun the tests intentionally.

### First-Time Setup (New Dev)

```bash
docker-compose up -d       # Start postgres (init script auto-creates pinpoint_test)
yarn test:db:setup         # Run migrations and seed the test database
yarn test                  # Run tests
```

If your Docker container was already running before this PR, the `pinpoint_test` database won't exist yet. The `test:db:setup` script handles this — it creates the database if missing, then migrates and seeds it.

### Existing Dev (Test DB Already Set Up)

```bash
yarn test                  # Run tests once, or replay from Turbo cache
```

### After Schema Changes

When you or someone else adds a new Prisma migration, the test database needs to be updated:

```bash
yarn test:db:setup         # Applies new migrations and re-seeds
```

If the seed fails (e.g., due to conflicting data from a previous run), do a full reset:

```bash
yarn test:db:reset         # Drops pinpoint_test, re-creates, migrates, and seeds
```

### Available Scripts

| Script                | What it does                                            |
| --------------------- | ------------------------------------------------------- |
| `yarn test`           | Run all tests once                                      |
| `yarn test:watch`     | Run all tests in watch mode                             |
| `yarn test:coverage`  | Run all tests with coverage report (single run)         |
| `yarn test:db:create` | Create the `pinpoint_test` database if it doesn't exist |
| `yarn test:db:setup`  | Create + migrate + seed the test database               |
| `yarn test:db:reset`  | Drop and fully recreate the test database from scratch  |

### CI vs Local

|                          | CI (GitHub Actions)                                                                            | Local                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **Database**             | `my_app_db_test` — ephemeral Postgres container, created fresh every run                       | `pinpoint_test` — persistent in your local Docker Postgres           |
| **Env source**           | Env vars set directly in the workflow YAML                                                     | `.env.test` loaded automatically by Vitest via `loadEnv('test')`     |
| **Setup**                | `yarn workspace @pin/database db:deploy && yarn workspace @pin/database db:seed` (in workflow) | `yarn test:db:setup` (one-time, or after schema changes)             |
| **Cleanup**              | Container is destroyed after the workflow finishes                                             | Database persists — use `yarn test:db:reset` to start fresh          |
| **Stream/external APIs** | No real API keys — skipped automatically                                                       | `.env.test` sets fake keys; setup scripts blank them out during seed |

### Edge Cases

**Tests fail with "relation does not exist":**
The test database is out of date. Run `yarn test:db:setup` to apply pending migrations.

**Tests fail with unique constraint errors:**
Leftover data from a previous run. Run `yarn test:db:reset` for a clean slate.

**Tests seem to run twice or have Stream Chat errors:**
You probably have a `dist/` folder with compiled test files. Vitest is configured to only run `src/**/*.test.ts`, but if you see issues, delete `dist/` and re-run.

**App logs you out when you run tests:**
This should no longer happen. If it does, verify `.env.test` exists and has `DATABASE_URL` pointing to `pinpoint_test` (not `pinpoint_dev`). Vitest must load the test env to isolate the databases.

## Deployment

- Push to `staging` branch → Deploys to staging
- Push to `main` branch → Deploys to production
- GitHub Actions starts the server CodePipeline for every deployment push
- AWS CodePipeline runs CodeBuild (inside the VPC), which runs `yarn workspace @pin/database db:deploy` against RDS before producing the artifact
- CodePipeline deploy triggers are started by GitHub Actions rather than AWS
  push path filters. See `docs/deployment-triggers.md`.
- Turbo builds use Vercel Remote Cache when `TURBO_TOKEN` and `TURBO_TEAM` are
  configured in the running environment.

## Connecting to Staging / Production DB

RDS is in a private VPC and not reachable from the public internet. Developer access goes through an **SSM port-forwarding tunnel** via the `pinpoint-bastion` instance.

### One-time setup

1. **AWS CLI** with a profile that has `ssm:StartSession`, `ec2:Describe*`, and `elasticbeanstalk:DescribeConfigurationSettings`:

   ```bash
   aws sts get-caller-identity   # should return your user/role
   ```

2. **Session Manager plugin** (required by `aws ssm start-session`):
   ```bash
   # Official installer (recommended)
   curl "https://s3.amazonaws.com/session-manager-downloads/plugin/latest/mac_arm64/sessionmanager-bundle.zip" -o /tmp/smp.zip
   cd /tmp && unzip -oq smp.zip
   sudo /tmp/sessionmanager-bundle/install -i /usr/local/sessionmanagerplugin -b /usr/local/bin/session-manager-plugin
   session-manager-plugin --version
   ```

### Open a tunnel

```bash
./scripts/tunnel.sh prod    # production
./scripts/tunnel.sh stg     # staging
```

Leave the terminal running. Ctrl+C closes the tunnel.

### Connect

Point Postico / psql / scripts at `localhost:15432`:

| Field           | Value                        |
| --------------- | ---------------------------- |
| Host            | `localhost`                  |
| Port            | `15432`                      |
| Database        | `pinpoint`                   |
| User / Password | pull from EB — see below     |
| SSL Mode        | Prefer / Allow (not Require) |

### Getting the DB credentials

Credentials live in the Elastic Beanstalk environment config:

```bash
aws elasticbeanstalk describe-configuration-settings \
  --application-name pinpoint \
  --environment-name PinpointPROD-ENV \
  --query 'ConfigurationSettings[0].OptionSettings[?OptionName==`DATABASE_URL`].Value' \
  --output text
```

Replace `PinpointPROD-ENV` with `PinPointSTG-ENV` for staging.

### Running scripts against prod

```bash
# Terminal 1: tunnel
./scripts/tunnel.sh prod

# Terminal 2: script
export DATABASE_URL='postgresql://<user>:<password>@localhost:15432/pinpoint?sslmode=no-verify'
npx tsx scripts/my-script.ts
```

### Running ad-hoc migrations

Production migrations run automatically on deploy via CodeBuild. If you need to run one manually (backfill, hotfix):

```bash
# Terminal 1: tunnel
./scripts/tunnel.sh prod

# Terminal 2: migrate
DATABASE_URL='postgresql://<user>:<password>@localhost:15432/pinpoint?sslmode=no-verify' \
  yarn workspace @pin/database db:deploy
```

### Troubleshooting the tunnel

**"Connection refused" on localhost:15432** — tunnel isn't open. Check the tunnel terminal for errors.

**"Bastion 'pinpoint-bastion' not running"** — the bastion instance is stopped. Start it:

```bash
aws ec2 start-instances --instance-ids $(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=pinpoint-bastion" \
  --query 'Reservations[0].Instances[0].InstanceId' --output text)
```

**Auth fails against the DB** — creds may have been rotated. Re-pull from EB (section above).

## Test Accounts

After seeding (both dev and test databases):

- Manager: `m1@pin.com` / `123456`
- User: `u1@pin.com` / `123456`

## Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

The `.env.example` file contains all required environment variables with staging values. For local development, the default `DATABASE_URL` is already configured for Docker PostgreSQL.

Key environment variables:

- `DATABASE_URL` — PostgreSQL connection string (local/staging/production options included)
- `AWS_ACCESS_KEY_ID` & `AWS_SECRET_ACCESS_KEY` — AWS credentials for S3
- `MEDIA_BUCKET` — S3 bucket for uploaded media
- `JWT_TOKEN_SECRET` — JWT signing secret
- `FROM_EMAIL` — Email sender address
- `FEEDBACK_EMAIL` — Support email destination

## VPC Architecture

All production traffic to/from the database runs inside a VPC. The database has no public IP and cannot be reached from the internet. This section documents the setup built for [PP-1224](https://linear.app/pinpoint-app/issue/PP-1224).

### Diagram

```
                          INTERNET
                             │
                             ▼
    ┌────────────────────────────────────────────────────────┐
    │                Internet Gateway (IGW)                  │
    └────────────────────────────────────────────────────────┘
                             │
    ┌────────────────────────┼───────────────────────────────┐
    │ VPC vpc-0fdc03a30c4b1aa2c (172.31.0.0/16, us-east-1)   │
    │                        │                               │
    │  ┌─────────────────────┴──────────────────────────┐    │
    │  │  PUBLIC SUBNETS (default, 6 AZs)               │    │
    │  │  ─────────────────────────────────             │    │
    │  │  • EB instances (public IPs, behind ALB)       │    │
    │  │  • NAT Gateway (with Elastic IP)               │    │
    │  │  route 0.0.0.0/0 → IGW                         │    │
    │  └──────────────────────┬─────────────────────────┘    │
    │                         │                              │
    │                         │ egress only                  │
    │                         ▼                              │
    │  ┌────────────────────────────────────────────────┐    │
    │  │  PRIVATE SUBNETS (pinpoint-private-1a/1b/1c)   │    │
    │  │  ─────────────────────────────────             │    │
    │  │  • RDS  (pinpoin-prod, PubliclyAccessible=F)   │    │
    │  │  • Bastion EC2 (SSM agent, no public IP)       │    │
    │  │  • CodeBuild ENIs (transient, during builds)   │    │
    │  │  route 0.0.0.0/0 → NAT Gateway                 │    │
    │  └────────────────────────────────────────────────┘    │
    └────────────────────────────────────────────────────────┘
```

### Resources

| Resource            | ID / Name                               | Purpose                                            |
| ------------------- | --------------------------------------- | -------------------------------------------------- |
| VPC                 | `vpc-0fdc03a30c4b1aa2c`                 | The pinpoint VPC (172.31.0.0/16)                   |
| Private subnet (1a) | `pinpoint-private-1a` (172.31.96.0/20)  | Private workloads in us-east-1a                    |
| Private subnet (1b) | `pinpoint-private-1b` (172.31.112.0/20) | Private workloads in us-east-1b                    |
| Private subnet (1c) | `pinpoint-private-1c` (172.31.128.0/20) | Private workloads in us-east-1c (matches RDS's AZ) |
| Private route table | `pinpoint-private-rt`                   | Routes 0.0.0.0/0 → NAT for the 3 private subnets   |
| NAT Gateway         | `pinpoint-nat-1b`                       | Outbound-only internet for private subnets         |
| Elastic IP          | `pinpoint-nat-eip`                      | Static IP for the NAT Gateway                      |
| DB subnet group     | `pinpoint-private`                      | Groups the 3 private subnets for RDS               |
| Bastion EC2         | `pinpoint-bastion` (t4g.nano)           | SSM-only jump host for dev DB access               |
| Bastion IAM role    | `pinpoint-bastion-role` + `-profile`    | Grants `AmazonSSMManagedInstanceCore` to bastion   |

### Security Groups

Each SG is scoped so that no component trusts the internet. All ingress to RDS is by **SG reference**, not IP range.

| SG                     | Name                   | Ingress                                                      |
| ---------------------- | ---------------------- | ------------------------------------------------------------ |
| `sg-02fccd1e67f87788b` | `pinpoint-rds-private` | 5432/tcp from EB SG, CodeBuild SG, bastion SG — nothing else |
| `sg-0d9e9c8981b9c0abe` | `pinpoint-bastion`     | **None** (SSM traffic is outbound-only via the agent)        |
| `sg-09fb75933afaa86db` | `pinpoint-codebuild`   | **None** (CodeBuild creates outbound-only ENIs)              |

### How traffic flows

**Production app → RDS (normal traffic)**

```
User → CloudFront/ALB → EB instance (public subnet)
                           │
                           │ VPC internal (SG allowed)
                           ▼
                         RDS (private subnet)
```

EB still lives in the public subnets (for ALB reachability) but connects to RDS over private VPC routing. The RDS endpoint DNS resolves to a private IP only.

**CodeBuild → RDS (migrations during deploy)**

```
CodePipeline → CodeBuild (runs inside private subnets 1a/1b)
                  │
                  │ npm/GitHub/etc → via NAT Gateway → IGW → internet
                  │
                  │ RDS connection (internal VPC)
                  ▼
                RDS
```

CodeBuild ENIs are created transiently in the private subnets for each build. They can reach the public internet for dependencies via the NAT Gateway, and reach RDS directly over VPC internal routing.

**Developer laptop → RDS (SSM tunnel)**

```
Laptop  ──► AWS SSM API  ──► Bastion SSM agent  ──► RDS
  (IAM-authenticated)      (outbound-only)      (SG-allowed)
        │                                           │
        └── localhost:15432 ←────── tunnel ─────────┘
```

The bastion's SSM agent polls AWS outbound. When you start a session, AWS stitches your local port to a forwarding connection the bastion opens to RDS. No inbound port is ever opened on the bastion.

### What's protected and how

| Threat                                                      | Mitigation                                                                                                                                                          |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Someone on the internet scans port 5432 on the RDS endpoint | RDS has no public IP. The endpoint DNS resolves to a private IP only reachable inside the VPC.                                                                      |
| Someone on the internet scans the bastion                   | Bastion has no public IP and no open inbound ports. SSM agent only dials outbound.                                                                                  |
| Leaked DB password gives unrestricted DB access             | An attacker also needs valid AWS IAM credentials with `ssm:StartSession` on the bastion. Two-factor effectively.                                                    |
| EB instance is compromised                                  | EB's security group is allowed into RDS, but the attacker still needs the DB creds (which live in EB env config — this is the next hardening candidate; see below). |
| CodeBuild is compromised                                    | CodeBuild role is least-privilege. Network-level, CodeBuild's SG can only reach RDS and the public internet via NAT; no lateral access to bastion or EB.            |
| Unauthorized DB change from a developer                     | Every SSM session is logged in CloudTrail (who, when, duration, target). Postgres-level auth still applies.                                                         |
| AZ failure takes down RDS                                   | DB subnet group spans 3 AZs (1a/1b/1c), so RDS can failover. (Instance is currently single-AZ; enabling Multi-AZ is a one-setting change away.)                     |

### Known security gaps (future work)

- **DB credentials are stored as plaintext in EB environment config.** Anyone with `elasticbeanstalk:DescribeConfigurationSettings` can read them (including the CLI IAM user). Move to AWS Secrets Manager with IAM-gated read access, referenced from EB config as `{"resolve:secretsmanager:..."}`.
- **Single NAT Gateway in us-east-1b.** If us-east-1b goes down, CodeBuild builds lose internet access until a new NAT is provisioned in another AZ. Low enough probability that we're accepting it; add a second NAT if deploy availability becomes critical.
- **RDS is single-AZ.** Consider enabling Multi-AZ for production. Adds ~$35/mo but gives automatic failover.

## Troubleshooting

**Port conflicts:**

```bash
brew services stop postgresql  # Stop local postgres
yarn dev:clean                 # Kill server processes
```

**Database errors:**

```bash
yarn dev:setup  # Reset dev database
```
