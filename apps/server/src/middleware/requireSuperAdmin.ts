import { clerkClient, getAuth } from "@clerk/express";
import Boom from "@hapi/boom";
import type { NextFunction, Request, Response } from "express";

export async function requireSuperAdmin(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const auth = getAuth(req);
  if (!auth?.userId) {
    return next(Boom.unauthorized("Clerk authentication required."));
  }

  try {
    const user = await clerkClient.users.getUser(auth.userId);
    const email =
      user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
        ?.emailAddress || "";
    const name =
      `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || email;

    req.audit = {
      id: auth.userId,
      name,
      email,
      ipAddress:
        (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
        req.ip,
      userAgent: req.headers["user-agent"],
    };

    return next();
  } catch (error) {
    return next(error);
  }
}
