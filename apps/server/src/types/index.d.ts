import type { AuditActor } from "@/lib/auditLog";
import type { PermissionAction } from "@/lib/rbac/permissions";
import type { RequestContext } from "@/middleware/withAuth";
import IUserToken from "./IUserToken";

declare global {
  namespace Express {
    interface Request {
      rawBody?: string;
      requestId?: string;
      user?: IUserToken;
      permissions?: PermissionAction[];
      ctx?: RequestContext;
      audit?: AuditActor;
    }
  }
}

export {};
