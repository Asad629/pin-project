import { runWithTenant } from "@/lib/tenantContext";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import { NextFunction, Request, Response } from "express";
import { log } from "./logger";

const PUBLIC_TENANT_PREFIX = "/api/v1/public/";

function extractPublicTenantCode(path: string): string | null {
  if (!path.startsWith(PUBLIC_TENANT_PREFIX)) return null;
  const rest = path.slice(PUBLIC_TENANT_PREFIX.length);
  const [tenantCode] = rest.split("/");
  return tenantCode ? decodeURIComponent(tenantCode) : null;
}

export async function tenantMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const tenantCode = extractPublicTenantCode(req.path);

  if (!tenantCode) {
    return next();
  }

  try {
    const tenant = await prisma.tenant.findFirst({
      where: {
        code: { equals: tenantCode, mode: "insensitive" },
        active: true,
      },
    });

    if (!tenant) {
      return next(Boom.notFound("Tenant not found"));
    }

    runWithTenant(tenant, () => next());
  } catch (e) {
    log.error({ err: e }, "Tenant middleware error");
    next(Boom.internal("Tenant resolution failed"));
  }
}
