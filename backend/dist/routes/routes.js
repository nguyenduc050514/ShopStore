"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_routes_1 = __importDefault(require("./apis/index.routes"));
const auth_routes_1 = __importDefault(require("./auth.routes"));
const router = (app) => {
    app.use("/api/v1/auth", auth_routes_1.default);
    app.use("/api/v1", index_routes_1.default);
};
exports.default = router;
