import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";

type ValidationSchema = {
  body?: ZodSchema<any>;
  params?: ZodSchema<any>;
  query?: ZodSchema<any>;
};

export const validate = (schema: ValidationSchema) => {
  const { body, params, query } = schema;

  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (body && req.body) {
        const validatedBody = body.parse(req.body);
        req.body = validatedBody;
      }
      if (params && req.params) {
        const validatedParams = params.parse(req.params);
        req.params = validatedParams;
      }
      if (query && req.query) {
        const validatedQuery = query.parse(req.query);
        req.query = validatedQuery;
      }
      next();
    } catch (error) {
      // Pass the error to the next middleware (errorHandler)
      next(error);
    }
  };
};
