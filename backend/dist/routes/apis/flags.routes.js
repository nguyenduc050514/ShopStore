"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const flags_controller_1 = require("../../controllers/flags.controller");
const flagsRouter = express_1.default.Router();
flagsRouter.get("/", flags_controller_1.index);
exports.default = flagsRouter;
