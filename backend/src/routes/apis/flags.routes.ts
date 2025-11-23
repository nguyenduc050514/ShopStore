import express from "express";
import { index } from "../../controllers/flags.controller";
const flagsRouter = express.Router();
flagsRouter.get("/", index);
export default flagsRouter;
