import type { RequestHandler } from "express";
import { sendSuccess } from "../../common/utils/response.util.js";
import { authService } from "./auth.service.js";
import type { RegisterDTO, LoginDTO } from "./auth.validation.js";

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

    sendSuccess(res, {
      message: "Login successful",
      data: result,
    });
  }) satisfies RequestHandler,
};
