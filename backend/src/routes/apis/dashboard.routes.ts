// routes/dashboard.routes.ts
import express from "express";
import {
   getDashboardStats,
   getDashboardChartData,
} from "../../controllers/dashboard.controller";

const router = express.Router();

// GET /api/v1/dashboard - Lấy tất cả stats
router.get("/", getDashboardStats);

// GET /api/v1/dashboard/charts - Lấy dữ liệu cho charts
router.get("/charts", getDashboardChartData);

export default router;
