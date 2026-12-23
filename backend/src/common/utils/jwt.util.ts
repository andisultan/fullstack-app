import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import type { UserRole } from "../../generated/prisma/client.js";

interface AccessTokenPayload {
  id: string;
  role: UserRole;
}

function isUserRole(value: unknown): value is UserRole {
  return value === "USER" || value === "ADMIN";
}

export function signAccessToken(user: AccessTokenPayload): string {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    algorithm: "HS256",
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
  });

  if (typeof decoded === "string" || typeof decoded.sub !== "string" || !isUserRole(decoded.role)) {
    throw new Error("Invalid access token payload");
  }

  return {
    id: decoded.sub,
    role: decoded.role,
  };
}
