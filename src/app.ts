import express from "express";
import path from "node:path";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { apiV1Router } from "./routes/index";
import { ErrorCodes } from "./utils/errorCodes";
import { logger } from "./utils/logger";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url === "/health",
      },
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/files", express.static(path.resolve(env.outputDir), { fallthrough: false }));

  app.use("/api/v1", apiV1Router);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      message: "Not found",
      errorCode: ErrorCodes.NOT_FOUND,
    });
  });

  app.use(errorHandler);

  return app;
}
