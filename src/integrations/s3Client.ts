import { S3Client } from "@aws-sdk/client-s3";
import { env } from "../config/env";

/**
 * Shared S3 client for future upload / bucket operations.
 * Configure AWS_REGION (and credentials via default provider chain) when enabling S3 output.
 */
let client: S3Client | null = null;

export function getS3Client(): S3Client | null {
  if (!env.awsRegion) {
    return null;
  }
  if (!client) {
    client = new S3Client({ region: env.awsRegion });
  }
  return client;
}
