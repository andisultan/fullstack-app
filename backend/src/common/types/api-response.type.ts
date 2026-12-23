export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ResponseMeta {
  pagination?: PaginationMeta;
  requestId?: string;
}

export interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: ResponseMeta;
}

export interface ErrorDetail {
  field: string;
  message: string;
}

export interface ErrorResponse {
  success: false;
  message: string;
  error: {
    code: string;
    details?: ErrorDetail[];
  };
  meta?: {
    requestId?: string;
  };
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;
