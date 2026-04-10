import { writeFile } from "node:fs/promises";
import path from "node:path";
import axios, { AxiosError } from "axios";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import { ErrorCodes } from "../utils/errorCodes";
import { logger } from "../utils/logger";

export type ConvertResult = {
  originalUrl: string;
  convertedUrl: string;
  contentType: "image/jpeg";
  width: number;
  height: number;
  size: number;
};

function assertValidImageUrl(urlString: string): URL {
  let u: URL;
  try {
    u = new URL(urlString);
  } catch {
    throw new AppError("Invalid image URL", 400, ErrorCodes.INVALID_REQUEST);
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    throw new AppError("Invalid image URL", 400, ErrorCodes.INVALID_REQUEST);
  }
  return u;
}

function downloadErrorMessage(err: unknown): string {
  if (err instanceof AxiosError && err.response) {
    const status = err.response.status;
    if (status === 403) {
      return (
        "Failed to download image: access denied (403). " +
        "If the file is in a private S3 bucket, use a presigned URL. " +
        "Otherwise the host may block non-browser clients — try DOWNLOAD_USER_AGENT / DOWNLOAD_REFERER in .env."
      );
    }
    if (status === 404) {
      return "Failed to download image: not found (404).";
    }
    return `Failed to download image: HTTP ${status}`;
  }
  if (err instanceof AxiosError) {
    return `Failed to download image: ${err.message}`;
  }
  return "Failed to download image";
}

async function downloadImage(url: string): Promise<Buffer> {
  const headers: Record<string, string> = {
    "User-Agent": env.downloadUserAgent,
    Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
  };
  if (env.downloadReferer) {
    headers.Referer = env.downloadReferer;
  }

  try {
    const response = await axios.get<ArrayBuffer>(url, {
      responseType: "arraybuffer",
      maxContentLength: env.maxImageBytes,
      maxBodyLength: env.maxImageBytes,
      timeout: 120_000,
      maxRedirects: 10,
      validateStatus: (status) => status >= 200 && status < 300,
      headers,
    });
    return Buffer.from(response.data);
  } catch (err) {
    const msg = downloadErrorMessage(err);
    logger.warn(
      { err, status: err instanceof AxiosError ? err.response?.status : undefined },
      msg
    );
    throw new AppError(msg, 502, ErrorCodes.DOWNLOAD_FAILED, { cause: err });
  }
}

export async function convertRemoteImageToJpeg(imageUrl: string): Promise<ConvertResult> {
  assertValidImageUrl(imageUrl);
  const raw = await downloadImage(imageUrl);

  let jpegBuffer: Buffer;
  let width: number;
  let height: number;

  try {
    const result = await sharp(raw, {
      failOn: "error",
      limitInputPixels: 268_402_689,
    })
      .jpeg({ quality: 100, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });

    jpegBuffer = result.data;
    width = result.info.width;
    height = result.info.height;
    if (!width || !height) {
      throw new AppError(
        "Image is corrupt or unsupported",
        422,
        ErrorCodes.IMAGE_PROCESSING_ERROR
      );
    }
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    logger.warn({ err }, "Sharp processing failed");
    throw new AppError(
      "Image is corrupt or unsupported",
      422,
      ErrorCodes.IMAGE_PROCESSING_ERROR,
      { cause: err }
    );
  }

  const id = uuidv4();
  const filename = `${id}.jpg`;
  const filePath = path.join(env.outputDir, filename);
  await writeFile(filePath, jpegBuffer);

  const convertedUrl = `${env.publicBaseUrl}/files/${filename}`;

  return {
    originalUrl: imageUrl,
    convertedUrl,
    contentType: "image/jpeg",
    width,
    height,
    size: jpegBuffer.length,
  };
}
