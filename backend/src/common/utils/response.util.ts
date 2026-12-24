import type { Response } from "express";
import type {
  ErrorDetail,
  ErrorResponse,
  PaginationMeta,
  SuccessResponse,
} from "../types/api-response.type.js";

interface SuccessOptions<T> {
  message: string;
  data: T;
  statusCode?: number;
  pagination?: PaginationMeta;
}

interface ErrorOptions {
  message: string;
  code: string;
  statusCode: number;
  details?: ErrorDetail[];
  requestId?: string;
}

export function sendSuccess<T>(res: Response, options: SuccessOptions<T>) {
  const response: SuccessResponse<T> = {
    success: true,
    message: options.message,
    data: options.data,
    ...(options.pagination && {
      meta: {
        pagination: options.pagination,
      },
    }),
  };

  return res.status(options.statusCode ?? 200).json(response);
}

export function sendError(res: Response, options: ErrorOptions) {
  const response: ErrorResponse = {
    success: false,
    message: options.message,
    error: {
      code: options.code,
      ...(options.details && {
        details: options.details,
      }),
    },
    ...(options.requestId && {
      meta: {
        requestId: options.requestId,
      },
    }),
  };

  return res.status(options.statusCode).json(response);
}
