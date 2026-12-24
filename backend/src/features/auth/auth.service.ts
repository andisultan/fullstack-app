import { AppError } from "../../common/errors/app-error.js";
import { signAccessToken } from "../../common/utils/jwt.util.js";
import { comparePassword, hashPassword } from "../../common/utils/password.util.js";
import {
  generateRefreshToken,
  hashRefreshToken,
  REFRESH_TOKEN_TTL_MS,
} from "../../common/utils/refresh-token.util.js";
import { Prisma } from "../../generated/prisma/client.js";
import { authRepository } from "./auth.repository.js";
import type { LoginInput, RegisterInput } from "./auth.types.js";

export const authService = {
  async register(input: RegisterInput) {
    const normalizedEmail = input.email.toLowerCase();
    const passwordHash = await hashPassword(input.password);

    try {
      return await authRepository.create({
        name: input.name,
        email: normalizedEmail,
        password: passwordHash,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new AppError("Email is already registered", 409, "EMAIL_ALREADY_EXISTS");
      }

      throw error;
    }
  },

  async login(input: LoginInput) {
    const normalizedEmail = input.email.toLowerCase();
    const user = await authRepository.findByEmail(normalizedEmail);
    if (!user) {
      throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }

    const isPasswordValid = await comparePassword(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }

    const accessToken = signAccessToken({
      id: user.id,
      role: user.role,
    });

    const refreshToken = generateRefreshToken();
    const tokenHash = hashRefreshToken(refreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    await authRepository.createSession({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const { passwordHash: _passwordHash, ...publicUser } = user;

    return {
      user: publicUser,
      accessToken,
      refreshToken,
      tokenType: "Bearer" as const,
    };
  },

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new AppError("Refresh token is required", 401, "INVALID_REFRESH_TOKEN");
    }

    const tokenHash = hashRefreshToken(refreshToken);

    const session = await authRepository.findSessionByTokenHash(tokenHash);
    if (!session || session.revokedAt !== null || session.expiresAt <= new Date()) {
      throw new AppError("Invalid or expired refresh token", 401, "INVALID_REFRESH_TOKEN");
    }

    const user = await authRepository.findById(session.userId);
    if (!user) {
      throw new AppError("User no longer exists", 401, "INVALID_REFRESH_TOKEN");
    }

    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashRefreshToken(newRefreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    const rotated = await authRepository.rotateSession({
      sessionId: session.id,
      userId: user.id,
      tokenHash: newTokenHash,
      expiresAt,
    });

    if (!rotated) {
      throw new AppError(
        "Refresh token has already been used or expired",
        401,
        "INVALID_REFRESH_TOKEN",
      );
    }

    const accessToken = signAccessToken({
      id: user.id,
      role: user.role,
    });

    return {
      user,
      accessToken,
      refreshToken: newRefreshToken,
      tokenType: "Bearer" as const,
    };
  },

  async getMe(userId: string) {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    return user;
  },

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) {
      return;
    }

    const tokenHash = hashRefreshToken(refreshToken);
    const session = await authRepository.findSessionByTokenHash(tokenHash);
    if (!session || session.revokedAt !== null) {
      return;
    }

    await authRepository.revokeSession(session.id);
  },
};
