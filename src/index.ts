import { mkdir } from "node:fs/promises";
import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./utils/logger";

async function main() {
  await mkdir(env.outputDir, { recursive: true });

  const app = createApp();
  app.listen(env.port, () => {
    logger.info(
      { port: env.port, outputDir: env.outputDir, publicBaseUrl: env.publicBaseUrl },
      "Image conversion service listening"
    );
  });
}

main().catch((err) => {
  logger.error({ err }, "Fatal startup error");
  process.exit(1);
});
