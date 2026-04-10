import { Router } from "express";
import { postConvertImage } from "../controllers/imageController";

export const imageRouter = Router();

imageRouter.post("/convert", postConvertImage);
