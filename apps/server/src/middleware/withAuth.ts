import type { PermissionAction } from "@/lib/rbac/permissions";
import { runWithTenant } from "@/lib/tenantContext";
import type IUserToken from "@/types/IUserToken";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import { unscopedPrisma } from "@pin/database";
import type { Tenant } from "@pin/database/generated/client";
import * as Sentry from "@sentry/node";
import { isAccessTokenRevoked } from "@/lib/auth/token-revocation";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const { JWT_TOKEN_SECRET } = process.env;

interface ResolvedUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  scope: "OWN" | "TEAMS" | "ALL";
  permissions: string[];
  tenantId: string;
  departmentIds: string[];
  tenant: Tenant;
}

export interface RequestContext {
  userId: string;
  departmentIds: string[];
  scope: "OWN" | "TEAMS" | "ALL";
  hasIncidentAccess: boolean;
  permissions: string[];
}

async function resolveUser(userId: string): Promise<ResolvedUser | null> {
  const user = await unscopedPrisma.user.findFirst({
    where: { id: userId, deletedAt: null, tenant: { active: true } },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      roleId: true,
      tenantId: true,
      tenant: true,
      departments: { select: { id: true } },
      role: { select: { permissions: true, scope: true } },
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    roleId: user.roleId,
    scope: user.role.scope,
    permissions: (user.role.permissions as string[]) || [],
    tenantId: user.tenantId,
    departmentIds: user.departments.map((d) => d.id),
    tenant: user.tenant,
  };
}

function extractAndVerifyToken(req: Request): IUserToken {
  const authorizationHeader = req.headers.authorization;
  const token = authorizationHeader?.split(" ")[1];
  if (!token) {
    throw Boom.unauthorized("Access denied. Token missing.");
  }

  try {
    const decoded = jwt.verify(token, JWT_TOKEN_SECRET as string) as IUserToken &
      jwt.JwtPayload;

    if (decoded.type && decoded.type !== "access") {
      throw Boom.unauthorized("Invalid token type.");
    }

    return decoded;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw Boom.unauthorized("Token expired.");
    }
    if (Boom.isBoom(err)) throw err;
    throw Boom.unauthorized("Invalid token.");
  }
}

/**
 * Middleware: authenticates the request, sets req.user, req.ctx, req.permissions.
 * Use as standalone middleware followed by requirePermission() or handler.
 */
export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const token = extractAndVerifyToken(req);
    const userId = token.userId ?? token.id;

    if (!userId || !token.tenantId || !token.roleId) {
      throw Boom.unauthorized("Invalid token claims.");
    }

    const tokenJti = (token as IUserToken & jwt.JwtPayload).jti;
    if (tokenJti && (await isAccessTokenRevoked(tokenJti))) {
      throw Boom.unauthorized("Token revoked.");
    }

    const user = await resolveUser(userId);

    if (!user) {
      throw Boom.unauthorized("User not found");
    }

    if (token.tenantId !== user.tenantId || token.roleId !== user.roleId) {
      throw Boom.unauthorized("Token claims no longer match user access.");
    }

    req.user = {
      ...token,
      id: user.id,
      userId: user.id,
      tenantId: user.tenantId,
      roleId: user.roleId,
      scope: user.scope,
      permissions: user.permissions,
    };
    req.permissions = user.permissions as PermissionAction[];

    req.ctx = {
      userId: user.id,
      departmentIds: user.departmentIds,
      scope: user.scope,
      hasIncidentAccess: user.permissions.includes("incidents.read"),
      permissions: user.permissions,
    };

    req.audit = {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      ipAddress:
        (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
        req.ip,
      userAgent: req.headers["user-agent"],
    };

    Sentry.setUser({ id: user.id });

    runWithTenant(user.tenant, () => next());
  },
);

/**
 * Middleware factory: checks that the authenticated user has ALL of the specified permissions.
 * Must be used after `authenticate`.
 */
export function requirePermission(...permissions: PermissionAction[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const userPermissions = req.permissions || [];
    const missing = permissions.filter((p) => !userPermissions.includes(p));
    if (missing.length > 0) {
      throw Boom.forbidden("Insufficient permissions");
    }
    next();
  };
}

/**
 * Middleware factory: allows the request if the authenticated user is acting on themselves
 * (`req.params.id === req.user.id`) OR holds ALL of the specified permissions.
 * Must be used after `authenticate`, on a route with an `:id` param. Use for routes like
 * `PUT /users/:id` where a user should be able to edit their own record without needing
 * the admin permission.
 */
export function requireSelfOrPermission(...permissions: PermissionAction[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.user?.id && req.params.id === req.user.id) {
      return next();
    }

    const userPermissions = req.permissions || [];
    const missing = permissions.filter((p) => !userPermissions.includes(p));
    if (missing.length > 0) {
      throw Boom.forbidden("Insufficient permissions");
    }
    next();
  };
}
