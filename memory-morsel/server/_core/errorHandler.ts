/**
 * Global error handling utilities
 * Provides consistent error handling and reporting across the application
 */

import { TRPCError } from "@trpc/server";
import { logger } from "./logger";

export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = 500,
    public context?: Record<string, any>
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const errorHandler = {
  /**
   * Convert application errors to tRPC errors
   */
  toTRPCError(error: unknown): TRPCError {
    if (error instanceof TRPCError) {
      return error;
    }

    if (error instanceof AppError) {
      logger.error(`Application Error: ${error.code}`, error, error.context);
      
      const codeMap: Record<string, any> = {
        "NOT_FOUND": "NOT_FOUND",
        "UNAUTHORIZED": "UNAUTHORIZED",
        "FORBIDDEN": "FORBIDDEN",
        "BAD_REQUEST": "BAD_INPUT",
        "CONFLICT": "CONFLICT",
        "INTERNAL_ERROR": "INTERNAL_SERVER_ERROR",
      };

      return new TRPCError({
        code: codeMap[error.code] || "INTERNAL_SERVER_ERROR",
        message: error.message,
      });
    }

    if (error instanceof Error) {
      logger.error(`Unexpected Error: ${error.message}`, error);
      return new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred",
      });
    }

    logger.error("Unknown error occurred", new Error(String(error)));
    return new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    });
  },

  /**
   * Validate access to a resource
   */
  validateAccess(resourceUserId: number, currentUserId: number, resourceName: string) {
    if (resourceUserId !== currentUserId) {
      throw new AppError(
        "FORBIDDEN",
        `Access denied to ${resourceName}`,
        403,
        { resourceUserId, currentUserId }
      );
    }
  },

  /**
   * Validate resource exists
   */
  validateExists(resource: any, resourceName: string) {
    if (!resource) {
      throw new AppError(
        "NOT_FOUND",
        `${resourceName} not found`,
        404
      );
    }
  },

  /**
   * Validate operation result
   */
  validateResult(result: any, operationName: string) {
    if (!result || (typeof result === "object" && !result.insertId && !result.id)) {
      throw new AppError(
        "INTERNAL_ERROR",
        `Failed to ${operationName}`,
        500,
        { result }
      );
    }
  },
};
