import type { RequestHandler } from "express";
import { REFRESH_TOKEN_TTL_MS } from "../../common/utils/refresh-token.util.js";
import { sendSuccess } from "../../common/utils/response.util.js";
import { env } from "../../config/env.js";
import { authService } from "./auth.service.js";
import type { LoginDTO, RegisterDTO } from "./auth.validation.js";

export const authController = {
  register: (async (_req, res) => {
    const body = res.locals.validated as RegisterDTO;
    const user = await authService.register(body);

    sendSuccess(res, {
      message: "User registered successfully",
      statusCode: 201,
      data: user,
    });
  }) satisfies RequestHandler,

  login: (async (_req, res) => {
    const body = res.locals.validated as LoginDTO;
    const result = await authService.login(body);

    const { refreshToken, ...responseData } = result;

    res.cookie("refresh_token", refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: REFRESH_TOKEN_TTL_MS,
    });

    sendSuccess(res, {
      message: "Login successful",
      data: responseData,
    });
  }) satisfies RequestHandler,

  refresh: (async (req, res) => {
    const refreshToken = req.cookies?.refresh_token;
    const result = await authService.refresh(refreshToken);
    const { refreshToken: newRefreshToken, ...responseData } = result;

    res.cookie("refresh_token", newRefreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: REFRESH_TOKEN_TTL_MS,
    });

    sendSuccess(res, {
      message: "Token refreshed successfully",
      data: responseData,
    });
  }) satisfies RequestHandler,

  getMe: (async (req, res) => {
    const userId = req.user?.id;
    if (userId == null) {
      res.sendStatus(401);
      return;
    }

    const user = await authService.getMe(userId);

    sendSuccess(res, {
      message: "User profile retrieved successfully",
      data: user,
    });
  }) satisfies RequestHandler,

  logout: (async (req, res) => {
    const refreshToken = req.cookies?.refresh_token;

    await authService.logout(refreshToken);

    res.clearCookie("refresh_token", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    sendSuccess(res, {
      message: "Logout successful",
      data: null,
    });
  }) satisfies RequestHandler,
};
