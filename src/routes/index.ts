import { Router } from "express";
import { imageRouter } from "./imageRoutes";

export const apiV1Router = Router();

apiV1Router.use("/images", imageRouter);
