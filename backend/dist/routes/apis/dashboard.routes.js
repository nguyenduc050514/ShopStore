"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// routes/dashboard.routes.ts
const express_1 = __importDefault(require("express"));
const dashboard_controller_1 = require("../../controllers/dashboard.controller");
const router = express_1.default.Router();
// GET /api/v1/dashboard - Lấy tất cả stats
router.get("/", dashboard_controller_1.getDashboardStats);
// GET /api/v1/dashboard/charts - Lấy dữ liệu cho charts
router.get("/charts", dashboard_controller_1.getDashboardChartData);
exports.default = router;
