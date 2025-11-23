"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const attributeValue_controller_1 = require("../../controllers/attributeValue.controller");
const attributeValueRouter = express_1.default.Router();
attributeValueRouter.get("/", attributeValue_controller_1.index);
exports.default = attributeValueRouter;
