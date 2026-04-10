import path from "node:path";
import { config as loadEnv } from "dotenv";

loadEnv();

const portRaw = process.env.PORT ?? "3000";
const port = Number.parseInt(portRaw, 10);
if (Number.isNaN(port) || port < 1) {
  throw new Error(`Invalid PORT: ${portRaw}`);
}

const maxImageBytesRaw = process.env.MAX_IMAGE_BYTES ?? String(25 * 1024 * 1024);
const maxImageBytes = Number.parseInt(maxImageBytesRaw, 10);
if (Number.isNaN(maxImageBytes) || maxImageBytes < 1) {
  throw new Error(`Invalid MAX_IMAGE_BYTES: ${maxImageBytesRaw}`);
}

const outputDir = path.resolve(process.cwd(), process.env.OUTPUT_DIR ?? "./output");

const defaultDownloadUserAgent =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port,
  publicBaseUrl: (process.env.PUBLIC_BASE_URL ?? `http://localhost:${port}`).replace(/\/$/, ""),
  outputDir,
  maxImageBytes,
  downloadUserAgent: process.env.DOWNLOAD_USER_AGENT?.trim() || defaultDownloadUserAgent,
  downloadReferer: process.env.DOWNLOAD_REFERER?.trim() || undefined,
  awsRegion: process.env.AWS_REGION,
} as const;
