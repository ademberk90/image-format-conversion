import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { ErrorCodes } from "../utils/errorCodes";
import { logger } from "../utils/logger";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof SyntaxError) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON body",
      errorCode: ErrorCodes.INVALID_REQUEST,
    });
    return;
  }

  if (err instanceof AppError) {
    logger.warn({ err, errorCode: err.errorCode }, err.message);
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errorCode: err.errorCode,
    });
    return;
  }

  logger.error({ err }, "Unhandled error");
  res.status(500).json({
    success: false,
    message: "Internal server error",
    errorCode: ErrorCodes.INTERNAL_ERROR,
  });
}
