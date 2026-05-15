import prisma from "@pin/database";
import { z } from "zod";

export interface PaginationParams {
  limit: number;
  offset: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { totalCount: number };
}

export const paginationSchema = {
  limit: z.coerce.number().min(0).default(20),
  offset: z.coerce.number().min(0).default(0),
};

interface PaginatedQueryArgs {
  where: Record<string, unknown>;
  include?: Record<string, unknown>;
  select?: Record<string, unknown>;
  orderBy?: Record<string, unknown> | Record<string, unknown>[];
  take: number;
  skip: number;
}

export async function paginatedQuery<T>(
  model: { findMany: (...args: any[]) => any; count: (...args: any[]) => any },
  args: PaginatedQueryArgs,
): Promise<PaginatedResponse<T>> {
  const { where, ...rest } = args;
  const [data, totalCount] = await prisma.$transaction([
    model.findMany({ where, ...rest }),
    model.count({ where }),
  ]);
  return { data: data as T[], meta: { totalCount } };
}
