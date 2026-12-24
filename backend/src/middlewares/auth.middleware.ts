import type { RequestHandler } from "express";
import { AppError } from "../common/errors/app-error.js";
import { verifyAccessToken } from "../common/utils/jwt.util.js";
import { authRepository } from "../features/auth/auth.repository.js";

export const authenticate: RequestHandler = async (req, _res, next) => {
  const authorization = req.get("authorization");

  if (!authorization) {
    return next(new AppError("Authentication required", 401, "UNAUTHORIZED"));
  }

  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  const token = match?.[1];

  if (!token) {
    return next(new AppError("Invalid authorization format", 401, "UNAUTHORIZED"));
  }

  // Step 1: Verify access token
  try {
    const payload = verifyAccessToken(token);

    // Step 2: Verify user from database
    try {
      const user = await authRepository.findById(payload.id);

      if (!user) {
        return next(new AppError("User no longer exists", 401, "INVALID_TOKEN"));
      }

      req.user = {
        id: user.id,
        role: user.role,
      };

      return next();
    } catch (error) {
      // Database or unexpected errors should be handled by global error handler.
      return next(error);
    }
  } catch {
    return next(new AppError("Invalid or expired access token", 401, "INVALID_TOKEN"));
  }
};
