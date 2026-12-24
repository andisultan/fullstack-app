import { AppError } from "../../common/errors/app-error.js";
import { signAccessToken } from "../../common/utils/jwt.util.js";
import { comparePassword, hashPassword } from "../../common/utils/password.util.js";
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

    const { passwordHash: _passwordHash, ...publicUser } = user;

    return {
      user: publicUser,
      accessToken,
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

  async logout() {
    return null;
  },
};
