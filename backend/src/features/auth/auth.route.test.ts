import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import app from "../../app.js";
import { signAccessToken } from "../../common/utils/jwt.util.js";
import { hashPassword } from "../../common/utils/password.util.js";

// Create mock functions before importing the mocked module.
const { createMock, findByEmailMock, findByIdMock } = vi.hoisted(() => ({
  createMock: vi.fn(),
  findByEmailMock: vi.fn(),
  findByIdMock: vi.fn(),
}));

vi.mock("./auth.repository.js", () => ({
  authRepository: {
    create: createMock,
    findByEmail: findByEmailMock,
    findById: findByIdMock,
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
    });

    it("should reject login when email does not exist", async () => {
      findByEmailMock.mockResolvedValue(null);

      const response = await request(app).post("/api/v1/auth/login").send({
        email: "unknown@example.com",
        password: "Password123!",
      });

      expect(response.status).toBe(401);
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
    const user = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "John Doe",
      email: "john@example.com",
      role: "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("should reject requests without an access token", async () => {
      const response = await request(app).post("/api/v1/auth/logout");

      expect(response.status).toBe(401);
    });

    it("should logout successfully with a valid access token", async () => {
      findByIdMock.mockResolvedValue(user);

      const accessToken = signAccessToken({
        id: user.id,
        role: user.role as "USER",
      });

      const response = await request(app)
        .post("/api/v1/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(200);

      expect(response.body).toMatchObject({
        success: true,
        message: "Logout successful",
        data: null,
      });
    });
  });
});
