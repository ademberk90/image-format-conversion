export const ErrorCodes = {
  INVALID_REQUEST: "INVALID_REQUEST",
  DOWNLOAD_FAILED: "DOWNLOAD_FAILED",
  IMAGE_PROCESSING_ERROR: "IMAGE_PROCESSING_ERROR",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  NOT_FOUND: "NOT_FOUND",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
