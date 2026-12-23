import type { Server } from "node:http";
import { prisma } from "./prisma.js";
import { logger } from "./logger.js";

const SHUTDOWN_TIMEOUT = 10_000;

let isShuttingDown = false;

export function gracefulShutdown(server: Server, signal: NodeJS.Signals): void {
  if (isShuttingDown) {
    logger.warn({ signal }, "Shutdown already in progress");
    return;
  }

  isShuttingDown = true;

  logger.info({ signal }, "Graceful shutdown started");

  const forceExitTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT);

  forceExitTimer.unref();

  server.close(async (error) => {
    if (error) {
      logger.error({ err: error }, "HTTP server shutdown failed");
      process.exitCode = 1;
    }

    try {
      await prisma.$disconnect();
      logger.info("Prisma disconnected successfully");
    } catch (disconnectError) {
      logger.error({ err: disconnectError }, "Failed to disconnect Prisma");

      process.exitCode = 1;
    } finally {
      clearTimeout(forceExitTimer);
      logger.info("Graceful shutdown completed");
    }
  });
}
