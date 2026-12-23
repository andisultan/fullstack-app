import { Router } from "express";
import { prisma } from "../../lib/prisma.js";

const router = Router();

/**
 * @openapi
 * /health/live:
 *   get:
 *     tags:
 *       - Health
 *     summary: Check application liveness
 *     description: Checks whether the application process is running.
 *     security: []
 *     responses:
 *       "200":
 *         description: Application is alive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthLiveResponse'
 */
router.get("/live", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "Application is alive",
  });
});

/**
 * @openapi
 * /health/ready:
 *   get:
 *     tags:
 *       - Health
 *     summary: Check application readiness
 *     description: Checks whether the application can communicate with the database.
 *     security: []
 *     responses:
 *       "200":
 *         description: Application is ready.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthReadyResponse'
 *       "503":
 *         description: Application or database is unavailable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthReadyResponse'
 */
router.get("/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      success: true,
      message: "Application is ready",
      checks: {
        database: "connected",
      },
    });
  } catch {
    return res.status(503).json({
      success: false,
      message: "Application is not ready",
      checks: {
        database: "unavailable",
      },
    });
  }
});

export default router;
