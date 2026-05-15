import Boom from "@hapi/boom";
import type { NextFunction, Request, Response } from "express";

const requireIncidentAccess = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (!req.permissions?.includes("incidents.read")) {
    return next(Boom.forbidden("Incidents team access required"));
  }
  next();
};

export default requireIncidentAccess;
