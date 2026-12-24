import swaggerJsdoc from "swagger-jsdoc";
import { env } from "../config/env.js";

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Express Services API",
      version: "1.0.0",
      description: "REST API documentation for Express Services.",
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: "Local development server",
      },
    ],
    security: [
      {
        bearerAuth: [],
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT access token.",
        },
        refreshTokenCookie: {
          type: "apiKey",
          in: "cookie",
          name: "refresh_token",
          description: "HTTP-only refresh token cookie.",
        },
      },
      responses: {
        BadRequest: {
          description: "Invalid request parameters or body.",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },

        Unauthorized: {
          description: "Authentication is required or the access token is invalid.",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },

        Forbidden: {
          description: "The authenticated user does not have permission.",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },

        NotFound: {
          description: "The requested resource was not found.",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },

        Conflict: {
          description: "The request conflicts with the current resource state.",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },

        TooManyRequests: {
          description: "Too many requests. Please try again later.",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
            },
          },
        },
      },
      schemas: {
        ErrorDetail: {
          type: "object",
          properties: {
            field: {
              type: "string",
              example: "email",
            },
            message: {
              type: "string",
              example: "Invalid email address",
            },
          },
        },

        ErrorResponse: {
          type: "object",
          required: ["success", "message", "error"],
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Validation failed",
            },
            error: {
              type: "object",
              required: ["code"],
              properties: {
                code: {
                  type: "string",
                  example: "VALIDATION_ERROR",
                },
                details: {
                  type: "array",
                  items: {
                    $ref: "#/components/schemas/ErrorDetail",
                  },
                },
              },
            },
            meta: {
              type: "object",
              properties: {
                requestId: {
                  type: "string",
                  format: "uuid",
                },
              },
            },
          },
        },

        HealthLiveResponse: {
          type: "object",
          required: ["success", "message"],
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            message: {
              type: "string",
              example: "Application is alive",
            },
          },
        },

        HealthReadyResponse: {
          type: "object",
          required: ["success", "message", "checks"],
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            message: {
              type: "string",
              example: "Application is ready",
            },
            checks: {
              type: "object",
              required: ["database"],
              properties: {
                database: {
                  type: "string",
                  enum: ["connected", "unavailable"],
                  example: "connected",
                },
              },
            },
          },
        },

        PublicUser: {
          type: "object",
          required: ["id", "name", "email", "role", "createdAt", "updatedAt"],
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string", example: "John Doe" },
            email: { type: "string", format: "email", example: "john@example.com" },
            role: { type: "string", enum: ["USER", "ADMIN"], example: "USER" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },

        RegisterRequest: {
          type: "object",
          required: ["name", "email", "password"],
          additionalProperties: false,
          properties: {
            name: {
              type: "string",
              minLength: 3,
              maxLength: 100,
              example: "John Doe",
            },
            email: {
              type: "string",
              format: "email",
              maxLength: 255,
              example: "john@example.com",
            },
            password: {
              type: "string",
              minLength: 8,
              maxLength: 72,
              format: "password",
              example: "StrongPassword123",
            },
          },
        },

        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          additionalProperties: false,
          properties: {
            email: {
              type: "string",
              format: "email",
              maxLength: 255,
              example: "john@example.com",
            },
            password: {
              type: "string",
              format: "password",
              minLength: 1,
              maxLength: 72,
              example: "StrongPassword123",
            },
          },
        },

        RegisterResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "User registered successfully" },
            data: {
              $ref: "#/components/schemas/PublicUser",
            },
          },
        },

        LoginResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Login successful" },
            data: {
              $ref: "#/components/schemas/AuthResult",
            },
          },
        },

        AuthResult: {
          type: "object",
          required: ["user", "accessToken", "tokenType"],
          properties: {
            user: {
              $ref: "#/components/schemas/PublicUser",
            },
            accessToken: {
              type: "string",
              example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            },
            tokenType: {
              type: "string",
              enum: ["Bearer"],
              example: "Bearer",
            },
          },
        },

        MeResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "User profile retrieved successfully" },
            data: {
              $ref: "#/components/schemas/PublicUser",
            },
          },
        },

        RefreshResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Token refreshed successfully" },
            data: {
              $ref: "#/components/schemas/AuthResult",
            },
          },
        },

        LogoutResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Logout successful" },
            data: {
              type: "object",
              nullable: true,
              example: null,
            },
          },
        },
      },
    },
    tags: [
      { name: "Health", description: "API health checks" },
      { name: "Authentication", description: "Authentication endpoints" },
    ],
  },
  apis: [env.NODE_ENV === "production" ? "./dist/features/**/*.js" : "./src/features/**/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
