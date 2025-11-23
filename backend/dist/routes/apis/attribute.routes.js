"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const attribute_controller_1 = require("../../controllers/attribute.controller");
const attributeRouter = express_1.default.Router();
attributeRouter.get("/", attribute_controller_1.index);
exports.default = attributeRouter;
