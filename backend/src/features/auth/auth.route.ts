import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authLimiter } from "../../middlewares/rate-limit.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { authController } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

const router = Router();

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Register a new user
 *     description: Creates a new user account. The role defaults to USER and cannot be assigned through public registration.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       "201":
 *         description: User registered successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RegisterResponse'
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "409":
 *         $ref: '#/components/responses/Conflict'
 *       "429":
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.post("/register", authLimiter, validate(registerSchema, "body"), authController.register);

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Login user
 *     description: Authenticates a user and returns a JWT access token.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       "200":
 *         description: Login successful.
 *         headers:
 *           Set-Cookie:
 *             description: HTTP-only refresh token cookie.
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "429":
 *         $ref: '#/components/responses/TooManyRequests'
 */
router.post("/login", authLimiter, validate(loginSchema, "body"), authController.login);

/**
 * @openapi
 * /api/v1/auth/me:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Get authenticated user
 *     description: Returns the profile of the user associated with the bearer access token.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: User profile retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MeResponse'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
router.get("/me", authenticate, authController.getMe);

/**
 * @openapi
 * /api/v1/auth/refresh:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Refresh authentication tokens
 *     description: Rotates the refresh-token session using the HTTP-only refresh_token cookie.
 *     security:
 *       - refreshTokenCookie: []
 *     responses:
 *       "200":
 *         description: Token refreshed successfully.
 *         headers:
 *           Set-Cookie:
 *             description: HTTP-only rotated refresh token cookie.
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RefreshResponse'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post("/refresh", authController.refresh);

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Logout user
 *     description: Revokes the refresh-token session and clears the refresh_token cookie.
 *     security:
 *       - refreshTokenCookie: []
 *     responses:
 *       "200":
 *         description: Logout successful.
 *         headers:
 *           Set-Cookie:
 *             description: Refresh token cookie cleared.
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LogoutResponse'
 */
router.post("/logout", authController.logout);

export default router;
