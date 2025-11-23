import express from "express";
import { index } from "../../controllers/attributeValue.controller";
const attributeValueRouter = express.Router();
attributeValueRouter.get("/", index);
export default attributeValueRouter;
