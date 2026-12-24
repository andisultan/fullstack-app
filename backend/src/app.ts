import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";

// Config
import { corsOptions } from "./config/cors.js";
import { swaggerSpec } from "./docs/swagger.js";
// Routes modules
import authRouter from "./features/auth/auth.route.js";
import healthRoutes from "./features/health/health.route.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { httpLogger } from "./middlewares/logger.middleware.js";
import { notFoundHandler } from "./middlewares/not-found.middleware.js";
import { apiLimiter } from "./middlewares/rate-limit.middleware.js";
// Middlewares
import { requestIdMiddleware } from "./middlewares/request-id.middleware.js";

const app = express();

// Request identification
app.use(requestIdMiddleware);

// Security headers
app.use(helmet());
app.use(cookieParser());
app.use(cors(corsOptions));
app.use(compression());
app.use(httpLogger);

// Health check
app.use("/health", healthRoutes);

// API rate limiting
app.use("/api/v1", apiLimiter);

// Request body limits
app.use(express.json({ limit: "100kb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "100kb",
  }),
);

// API routes
app.use("/api/v1/auth", authRouter);

// Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;
