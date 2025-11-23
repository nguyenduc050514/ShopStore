"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = __importDefault(require("../../middlewares/authMiddleware"));
const order_controller_1 = require("../../controllers/order.controller");
const orderRouter = express_1.default.Router();
// Admin routes
orderRouter.get("/", order_controller_1.getAllOrders); // Lấy tất cả orders (admin)
orderRouter.get("/:id", order_controller_1.getOrderById); // Lấy chi tiết 1 order
// User routes (cần đăng nhập)
orderRouter.post("/", authMiddleware_1.default, order_controller_1.createOrder); // Tạo order
orderRouter.get("/user/orders", authMiddleware_1.default, order_controller_1.getUserOrders); // Lấy orders của user
// Update & Delete routes
orderRouter.patch("/:id", order_controller_1.updateOrderStatus); // Cập nhật status order
orderRouter.delete("/:id", order_controller_1.deleteOrder); // Xóa order
exports.default = orderRouter;
