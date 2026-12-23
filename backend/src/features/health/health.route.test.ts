import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const { queryRawMock } = vi.hoisted(() => ({
  queryRawMock: vi.fn(),
}));

vi.mock("../../lib/prisma.js", () => ({
  prisma: {
    $queryRaw: queryRawMock,
  },
}));

import app from "../../app.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Health routes", () => {
  describe("GET /health/live", () => {
    it("should return 200 when application is alive", async () => {
      const response = await request(app).get("/health/live");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe("GET /health/ready", () => {
    it("should return 200 when database is connected", async () => {
      queryRawMock.mockResolvedValue(1);

      const response = await request(app).get("/health/ready");

      expect(response.status).toBe(200);
      expect(response.body.checks.database).toBe("connected");
    });

    it("should return 503 when database is unavailable", async () => {
      queryRawMock.mockRejectedValue(new Error("Database unavailable"));

      const response = await request(app).get("/health/ready");

      expect(response.status).toBe(503);
      expect(response.body.checks.database).toBe("unavailable");
    });
  });
});
