import { isPublicSubmissionId } from "@pin/contracts/public-pins";
import { runWithTenant } from "@/lib/tenantContext";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import { NextFunction, Request, Response } from "express";
import { log } from "./logger";

const PUBLIC_TENANT_PREFIX = "/api/v1/public/";

function extractPublicPathSegment(path: string): string | null {
  if (!path.startsWith(PUBLIC_TENANT_PREFIX)) return null;
  const rest = path.slice(PUBLIC_TENANT_PREFIX.length);
  const [segment] = rest.split("/");
  return segment ? decodeURIComponent(segment) : null;
}

export async function tenantMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  if (!req.path.startsWith(PUBLIC_TENANT_PREFIX)) {
    return next();
  }

  const segment = extractPublicPathSegment(req.path);

  if (!segment || !isPublicSubmissionId(segment)) {
    return next(Boom.notFound("Not found"));
  }

  try {
    const tenant = await prisma.tenant.findFirst({
      where: {
        publicSubmissionId: segment,
        active: true,
      },
    });

    if (!tenant) {
      return next(Boom.notFound("Not found"));
    }

    runWithTenant(tenant, () => next());
  } catch (e) {
    log.error({ err: e }, "Tenant middleware error");
    next(Boom.internal("Tenant resolution failed"));
  }
}
