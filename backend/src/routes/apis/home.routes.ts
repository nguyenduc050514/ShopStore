import express from "express";
import { getHomeData } from "../../controllers/home.controller";
const homeRouter = express.Router();
homeRouter.get("/", getHomeData);
export default homeRouter;
