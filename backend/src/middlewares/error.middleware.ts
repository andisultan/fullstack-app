import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../common/errors/app-error.js";
import { sendError } from "../common/utils/response.util.js";

type BodyParserError = Error & { type: "entity.parse.failed" };

function isBodyParserError(err: unknown): err is BodyParserError {
  return err instanceof Error && "type" in err && err.type === "entity.parse.failed";
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const requestId = res.locals.requestId as string | undefined;

  // 1. Application errors
  if (err instanceof AppError) {
    sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      code: err.code,
      details: err.details,
      requestId,
    });
    return;
  }

  // 2. Zod validation errors
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    sendError(res, {
      statusCode: 400,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      details,
      requestId,
    });
    return;
  }

  // 3. Invalid JSON body
  if (isBodyParserError(err)) {
    sendError(res, {
      statusCode: 400,
      message: "Invalid JSON request body",
      code: "INVALID_JSON",
      requestId,
    });
    return;
  }

  // 4. Unexpected errors
  console.error("[UNHANDLED ERROR]", {
    requestId,
    error:
      err instanceof Error
        ? {
            name: err.name,
            message: err.message,
            stack: err.stack,
          }
        : err,
  });

  sendError(res, {
    statusCode: 500,
    message: "Internal server error",
    code: "INTERNAL_SERVER_ERROR",
    requestId,
  });
};
