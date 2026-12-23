import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../common/errors/app-error.js";

type RequestSource = "body" | "params" | "query";

export const validate = (
  schema: ZodType,
  source: RequestSource,
  target = "validated",
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      next(new AppError("Validation failed", 400, "VALIDATION_ERROR", details));

      return;
    }

    res.locals[target] = result.data;

    next();
  };
};
