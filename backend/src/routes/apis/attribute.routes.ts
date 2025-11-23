import express from "express";
import { index } from "../../controllers/attribute.controller";
const attributeRouter = express.Router();
attributeRouter.get("/", index);
export default attributeRouter;
