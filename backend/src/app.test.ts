import { beforeEach, describe, it, expect, vi } from "vitest";
import request from "supertest";

const { queryRawMock } = vi.hoisted(() => ({
  queryRawMock: vi.fn(),
}));

vi.mock("./lib/prisma.js", () => ({
  prisma: {
    $queryRaw: queryRawMock,
  },
}));

import app from "./app.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Application", () => {
  describe("GET /health/live", () => {
    it("should return 200 when API is running", async () => {
      const response = await request(app).get("/health/live");

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        success: true,
        message: "Application is alive",
      });
    });
  });

  describe("GET /health/ready", () => {
    it("should return 200 when database is connected", async () => {
      queryRawMock.mockResolvedValue(1);

      const response = await request(app).get("/health/ready");

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        success: true,
        message: "Application is ready",
        checks: {
          database: "connected",
        },
      });
    });

    it("should return 503 when database is unavailable", async () => {
      queryRawMock.mockRejectedValue(new Error("Database unavailable"));

      const response = await request(app).get("/health/ready");

      expect(response.status).toBe(503);
      expect(response.body).toMatchObject({
        success: false,
        message: "Application is not ready",
        checks: {
          database: "unavailable",
        },
      });
    });
  });

  describe("Unknown routes", () => {
    it("should return 404 for an unknown endpoint", async () => {
      const response = await request(app).get("/unknown-route");

      expect(response.status).toBe(404);
    });
  });
});
