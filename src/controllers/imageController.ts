import type { Request, Response, NextFunction } from "express";
import { convertRemoteImageToJpeg } from "../services/imageConversionService";
import { ErrorCodes } from "../utils/errorCodes";
import { logger } from "../utils/logger";

type ConvertBody = {
  imageUrl?: unknown;
};

export async function postConvertImage(
  req: Request<object, object, ConvertBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const imageUrl = req.body?.imageUrl;
    if (typeof imageUrl !== "string" || imageUrl.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Field imageUrl is required and must be a non-empty string",
        errorCode: ErrorCodes.INVALID_REQUEST,
      });
      return;
    }

    const result = await convertRemoteImageToJpeg(imageUrl.trim());
    logger.info(
      { originalUrl: result.originalUrl, size: result.size },
      "Image converted and saved locally"
    );

    res.status(200).json({
      success: true,
      originalUrl: result.originalUrl,
      convertedUrl: result.convertedUrl,
      contentType: result.contentType,
      width: result.width,
      height: result.height,
      size: result.size,
      message: "Image successfully converted to JPEG",
    });
  } catch (err) {
    next(err);
  }
}
