"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const MONGOOSE_URL = process.env.MONGOOSE_URL;
const connect = async () => {
    try {
        await mongoose_1.default.connect(MONGOOSE_URL);
        console.log("Connect success ✅");
    }
    catch (error) {
        console.log("Connect error ❌");
    }
};
exports.default = connect;
