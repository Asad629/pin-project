import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import fs from "fs";
import { fileURLToPath } from "node:url";
import path from "path";
import pg from "pg";
import { PrismaClient } from "../generated/client.js";
import { tenantStore } from "./tenant-context.js";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL!,
  max: parseInt(process.env.DB_POOL_MAX || "20", 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (err) => {
  console.error("Unexpected pg pool error", err);
});

const adapter = new PrismaPg(pool);
const currentDir = path.dirname(fileURLToPath(import.meta.url));

function parseSchemaModelFields() {
  const schemaDirCandidates = [
    path.resolve(currentDir, "../prisma/schema"),
    path.resolve(currentDir, "../../prisma/schema"),
    path.resolve(process.cwd(), "packages/database/prisma/schema"),
    path.resolve(process.cwd(), "prisma", "schema"),
  ];
  const schemaDir = schemaDirCandidates.find(
    (p) => fs.existsSync(p) && fs.statSync(p).isDirectory(),
  );
  if (!schemaDir)
    throw new Error(
      `prisma/schema/ directory not found in: ${schemaDirCandidates.join(", ")}`,
    );
  const schemaFiles = fs
    .readdirSync(schemaDir)
    .filter((f) => f.endsWith(".prisma"))
    .map((f) => fs.readFileSync(path.join(schemaDir, f), "utf-8"));
  const schema = schemaFiles.join("\n");
  const tenantScopedModels = new Set<string>();
  const softDeleteModels = new Set<string>();
  let currentModel = "";
  for (const line of schema.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("//")) continue;
    const modelMatch = trimmed.match(/^model\s+(\w+)\s*\{/);
    if (modelMatch) currentModel = modelMatch[1];
    if (currentModel && trimmed === "}") {
      currentModel = "";
      continue;
    }
    if (currentModel && /^\s*tenantId\s/.test(line)) {
      tenantScopedModels.add(currentModel);
    }
    if (currentModel && /^\s*deletedAt\s/.test(line)) {
      softDeleteModels.add(currentModel);
    }
  }
  return { tenantScopedModels, softDeleteModels };
}

const {
  tenantScopedModels: TENANT_SCOPED_MODELS,
  softDeleteModels: SOFT_DELETE_MODELS,
} = parseSchemaModelFields();

function requireTenantId(model: string): string | null {
  if (!TENANT_SCOPED_MODELS.has(model)) return null;
  const id = tenantStore.getStore()?.tenantId;
  if (!id) {
    throw new Error(
      `[tenant-scope] ${model} queried without tenant context. Use unscopedPrisma for intentional cross-tenant access.`,
    );
  }
  return id;
}

function scopeWhere(model: string, args: any) {
  args ??= {};
  const t = requireTenantId(model);
  const where = { ...(args.where ?? {}) };
  if (
    SOFT_DELETE_MODELS.has(model) &&
    !Object.prototype.hasOwnProperty.call(where, "deletedAt")
  ) {
    where.deletedAt = null;
  }
  if (t) where.tenantId = t;
  args.where = where;
  return args;
}

function scopeData(model: string, args: any) {
  const t = requireTenantId(model);
  if (t) {
    if (Array.isArray(args.data)) {
      args.data = args.data.map((d: any) => ({ ...d, tenantId: t }));
    } else {
      args.data = { ...args.data, tenantId: t } as any;
    }
  }
  return args;
}

export const unscopedPrisma = new PrismaClient({
  adapter,
  transactionOptions: {
    timeout: 30000,
  },
});

const prisma = unscopedPrisma.$extends({
  query: {
    $allModels: {
      async findMany({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async findFirst({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async findFirstOrThrow({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async create({ model, args, query }) {
        return query(scopeData(model, args));
      },
      async createMany({ model, args, query }) {
        return query(scopeData(model, args));
      },
      async createManyAndReturn({ model, args, query }) {
        return query(scopeData(model, args));
      },
      async update({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async updateMany({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async upsert({ model, args, query }) {
        const t = requireTenantId(model);
        if (t) {
          args.where = { ...args.where, tenantId: t };
          args.create = { ...args.create, tenantId: t } as any;
        }
        return query(args);
      },
      async delete({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async deleteMany({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async count({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async aggregate({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
      async groupBy({ model, args, query }) {
        return query(scopeWhere(model, args));
      },
    },
  },
});

export type TenantPrismaClient = typeof prisma;

export default prisma;
export { prisma };
