import type { PaginationMeta } from "../types/api-response.type.js";

interface PaginationOptions {
  page: number;
  limit: number;
  total: number;
}

export function createPaginationMeta({ page, limit, total }: PaginationOptions): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export function getPaginationOffset(page: number, limit: number) {
  return {
    skip: (page - 1) * limit,
    take: limit,
  };
}
