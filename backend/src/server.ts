import { env } from "./config/env.js";
import app from "./app.js";
import { logger } from "./lib/logger.js";
import { gracefulShutdown } from "./lib/shutdown.js";

const server = app.listen(env.PORT, () => {
  logger.info(`Server running on port ${env.PORT}`);
});

process.on("SIGTERM", () => {
  gracefulShutdown(server, "SIGTERM");
});

process.on("SIGINT", () => {
  gracefulShutdown(server, "SIGINT");
});

server.on("error", (error) => {
  logger.fatal({ err: error }, "HTTP server error");
  process.exit(1);
});
