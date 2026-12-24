import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import app from "../../app.js";
import { signAccessToken } from "../../common/utils/jwt.util.js";
import { hashPassword } from "../../common/utils/password.util.js";
import { generateRefreshToken, hashRefreshToken } from "../../common/utils/refresh-token.util.js";

// Create mock functions before importing the mocked module.
const {
  createMock,
  findByEmailMock,
  findByIdMock,
  createSessionMock,
  findSessionByTokenHashMock,
  rotateSessionMock,
  revokeSessionMock,
} = vi.hoisted(() => ({
  createMock: vi.fn(),
  findByEmailMock: vi.fn(),
  findByIdMock: vi.fn(),
  createSessionMock: vi.fn(),
  findSessionByTokenHashMock: vi.fn(),
  rotateSessionMock: vi.fn(),
  revokeSessionMock: vi.fn(),
}));

vi.mock("./auth.repository.js", () => ({
  authRepository: {
    create: createMock,
    findByEmail: findByEmailMock,
    findById: findByIdMock,
    createSession: createSessionMock,
    findSessionByTokenHash: findSessionByTokenHashMock,
    rotateSession: rotateSessionMock,
    revokeSession: revokeSessionMock,
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Authentication API", () => {
  describe("POST /api/v1/auth/register", () => {
    it("should register a new user successfully", async () => {
      const user = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "John Doe",
        email: "john@example.com",
        role: "USER",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      createMock.mockResolvedValue(user);

      const response = await request(app).post("/api/v1/auth/register").send({
        name: "John Doe",
        email: "john@example.com",
        password: "Password123!",
      });

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        success: true,
        message: "User registered successfully",
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });

      expect(createMock).toHaveBeenCalledOnce();
    });

    it("should reject invalid registration data", async () => {
      const response = await request(app).post("/api/v1/auth/register").send({
        name: "Jo",
        email: "invalid-email",
        password: "123",
      });

      expect(response.status).toBe(400);
      expect(createMock).not.toHaveBeenCalled();
    });
  });

  describe("POST /api/v1/auth/login", () => {
    it("should login successfully and return an access token", async () => {
      const password = "Password123!";
      const passwordHash = await hashPassword(password);

      findByEmailMock.mockResolvedValue({
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "John Doe",
        email: "john@example.com",
        passwordHash,
        role: "USER",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      createSessionMock.mockResolvedValue({});

      const response = await request(app).post("/api/v1/auth/login").send({
        email: "john@example.com",
        password,
      });

      expect(response.status).toBe(200);

      expect(response.body).toMatchObject({
        success: true,
        message: "Login successful",
        data: {
          user: {
            name: "John Doe",
            email: "john@example.com",
            role: "USER",
          },
          tokenType: "Bearer",
        },
      });

      expect(response.body.data.accessToken).toBeTypeOf("string");
      expect(response.body.data.accessToken.length).toBeGreaterThan(0);

      // Password hash must never be returned to the client.
      expect(response.body.data.user).not.toHaveProperty("passwordHash");

      // Refresh token must not be exposed in the response body.
      expect(response.body.data).not.toHaveProperty("refreshToken");

      // Refresh token must be stored as an HTTP-only cookie.
      expect(response.headers["set-cookie"]).toEqual(
        expect.arrayContaining([
          expect.stringContaining("refresh_token="),
          expect.stringContaining("HttpOnly"),
        ]),
      );

      // Verify that the refresh-token session is persisted.
      expect(createSessionMock).toHaveBeenCalledOnce();

      expect(createSessionMock).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "550e8400-e29b-41d4-a716-446655440000",
          tokenHash: expect.any(String),
          expiresAt: expect.any(Date),
        }),
      );

      expect(findByEmailMock).toHaveBeenCalledOnce();
    });

    it("should reject incorrect credentials", async () => {
      const passwordHash = await hashPassword("Password123!");

      findByEmailMock.mockResolvedValue({
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "John Doe",
        email: "john@example.com",
        passwordHash,
        role: "USER",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const response = await request(app).post("/api/v1/auth/login").send({
        email: "john@example.com",
        password: "WrongPassword123!",
      });

      expect(response.status).toBe(401);
      expect(createSessionMock).not.toHaveBeenCalled();
    });

    it("should reject login when email does not exist", async () => {
      findByEmailMock.mockResolvedValue(null);

      const response = await request(app).post("/api/v1/auth/login").send({
        email: "unknown@example.com",
        password: "Password123!",
      });

      expect(response.status).toBe(401);
      expect(createSessionMock).not.toHaveBeenCalled();
    });
  });

  describe("POST /api/v1/auth/refresh", () => {
    const user = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "John Doe",
      email: "john@example.com",
      role: "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("should refresh successfully and rotate the refresh token", async () => {
      const refreshToken = generateRefreshToken();

      const session = {
        id: "650e8400-e29b-41d4-a716-446655440000",
        userId: user.id,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        revokedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      findSessionByTokenHashMock.mockResolvedValue(session);
      findByIdMock.mockResolvedValue(user);
      rotateSessionMock.mockResolvedValue(true);

      const response = await request(app)
        .post("/api/v1/auth/refresh")
        .set("Cookie", `refresh_token=${refreshToken}`);

      expect(response.status).toBe(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
          },
          tokenType: "Bearer",
        },
      });

      expect(response.body.data.accessToken).toBeTypeOf("string");
      expect(response.body.data.accessToken.length).toBeGreaterThan(0);

      // Refresh token must not be exposed in the response body.
      expect(response.body.data).not.toHaveProperty("refreshToken");

      // A new refresh token must be issued as an HTTP-only cookie.
      expect(response.headers["set-cookie"]).toEqual(
        expect.arrayContaining([
          expect.stringContaining("refresh_token="),
          expect.stringContaining("HttpOnly"),
        ]),
      );

      expect(findSessionByTokenHashMock).toHaveBeenCalledWith(hashRefreshToken(refreshToken));

      expect(findByIdMock).toHaveBeenCalledWith(user.id);

      expect(rotateSessionMock).toHaveBeenCalledWith(
        expect.objectContaining({
          sessionId: session.id,
          userId: user.id,
          tokenHash: expect.any(String),
          expiresAt: expect.any(Date),
        }),
      );
    });

    it("should reject an invalid refresh token", async () => {
      findSessionByTokenHashMock.mockResolvedValue(null);

      const response = await request(app)
        .post("/api/v1/auth/refresh")
        .set("Cookie", "refresh_token=invalid-token");

      expect(response.status).toBe(401);

      expect(rotateSessionMock).not.toHaveBeenCalled();
    });

    it("should reject an expired refresh token", async () => {
      const refreshToken = generateRefreshToken();

      findSessionByTokenHashMock.mockResolvedValue({
        id: "650e8400-e29b-41d4-a716-446655440000",
        userId: user.id,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(Date.now() - 60 * 1000),
        revokedAt: null,
      });

      const response = await request(app)
        .post("/api/v1/auth/refresh")
        .set("Cookie", `refresh_token=${refreshToken}`);

      expect(response.status).toBe(401);
      expect(findByIdMock).not.toHaveBeenCalled();
      expect(rotateSessionMock).not.toHaveBeenCalled();
    });

    it("should reject a revoked refresh token", async () => {
      const refreshToken = generateRefreshToken();

      findSessionByTokenHashMock.mockResolvedValue({
        id: "650e8400-e29b-41d4-a716-446655440000",
        userId: user.id,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        revokedAt: new Date(),
      });

      const response = await request(app)
        .post("/api/v1/auth/refresh")
        .set("Cookie", `refresh_token=${refreshToken}`);

      expect(response.status).toBe(401);
      expect(findByIdMock).not.toHaveBeenCalled();
      expect(rotateSessionMock).not.toHaveBeenCalled();
    });

    it("should reject one of two concurrent refresh requests", async () => {
      const refreshToken = generateRefreshToken();

      const session = {
        id: "650e8400-e29b-41d4-a716-446655440000",
        userId: user.id,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        revokedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      findSessionByTokenHashMock.mockResolvedValue(session);
      findByIdMock.mockResolvedValue(user);

      // Simulate the database allowing only one rotation.
      rotateSessionMock.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

      const [response1, response2] = await Promise.all([
        request(app).post("/api/v1/auth/refresh").set("Cookie", `refresh_token=${refreshToken}`),

        request(app).post("/api/v1/auth/refresh").set("Cookie", `refresh_token=${refreshToken}`),
      ]);

      const statuses = [response1.status, response2.status].sort();

      expect(statuses).toEqual([200, 401]);

      expect(rotateSessionMock).toHaveBeenCalledTimes(2);
    });

    it("should reject refresh requests without a refresh-token cookie", async () => {
      const response = await request(app).post("/api/v1/auth/refresh");

      expect(response.status).toBe(401);

      expect(findSessionByTokenHashMock).not.toHaveBeenCalled();
      expect(findByIdMock).not.toHaveBeenCalled();
      expect(rotateSessionMock).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/v1/auth/me", () => {
    const user = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "John Doe",
      email: "john@example.com",
      role: "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("should reject requests without an access token", async () => {
      const response = await request(app).get("/api/v1/auth/me");

      expect(response.status).toBe(401);
      expect(findByIdMock).not.toHaveBeenCalled();
    });

    it("should reject requests with an invalid access token", async () => {
      const response = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
      expect(findByIdMock).not.toHaveBeenCalled();
    });

    it("should retrieve the authenticated user's profile", async () => {
      findByIdMock.mockResolvedValue(user);

      const accessToken = signAccessToken({
        id: user.id,
        role: user.role as "USER",
      });

      const response = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(200);

      expect(response.body).toMatchObject({
        success: true,
        message: "User profile retrieved successfully",
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });

      expect(response.body.data).not.toHaveProperty("passwordHash");
      expect(findByIdMock).toHaveBeenCalledWith(user.id);
    });

    it("should reject requests when the user no longer exists", async () => {
      findByIdMock.mockResolvedValue(null);

      const accessToken = signAccessToken({
        id: user.id,
        role: user.role as "USER",
      });

      const response = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(401);
    });
  });

  describe("POST /api/v1/auth/logout", () => {
    it("should logout successfully without a refresh-token cookie", async () => {
      const response = await request(app).post("/api/v1/auth/logout");

      expect(response.status).toBe(200);

      expect(response.body).toMatchObject({
        success: true,
        message: "Logout successful",
        data: null,
      });
    });

    it("should logout successfully and revoke the refresh-token session", async () => {
      const refreshToken = generateRefreshToken();

      const session = {
        id: "650e8400-e29b-41d4-a716-446655440000",
        userId: "550e8400-e29b-41d4-a716-446655440000",
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        revokedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      findSessionByTokenHashMock.mockResolvedValue(session);
      revokeSessionMock.mockResolvedValue({ count: 1 });

      const response = await request(app)
        .post("/api/v1/auth/logout")
        .set("Cookie", `refresh_token=${refreshToken}`);

      expect(response.status).toBe(200);

      expect(response.body).toMatchObject({
        success: true,
        message: "Logout successful",
        data: null,
      });

      expect(findSessionByTokenHashMock).toHaveBeenCalledWith(hashRefreshToken(refreshToken));

      expect(revokeSessionMock).toHaveBeenCalledWith(session.id);

      // The refresh-token cookie should be cleared.
      expect(response.headers["set-cookie"]).toEqual(
        expect.arrayContaining([
          expect.stringContaining("refresh_token="),
          expect.stringContaining("Expires=Thu, 01 Jan 1970"),
        ]),
      );
    });
  });
});
