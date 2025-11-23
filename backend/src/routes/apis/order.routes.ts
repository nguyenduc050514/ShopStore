import express from "express";
import authMiddleware from "../../middlewares/authMiddleware";
import {
   createOrder,
   getAllOrders,
   getOrderById,
   getUserOrders,
   updateOrderStatus,
   deleteOrder,
} from "../../controllers/order.controller";

const orderRouter = express.Router();

// Admin routes
orderRouter.get("/", getAllOrders); // Lấy tất cả orders (admin)
orderRouter.get("/:id", getOrderById); // Lấy chi tiết 1 order

// User routes (cần đăng nhập)
orderRouter.post("/", authMiddleware, createOrder); // Tạo order
orderRouter.get("/user/orders", authMiddleware, getUserOrders); // Lấy orders của user

// Update & Delete routes
orderRouter.patch("/:id", updateOrderStatus); // Cập nhật status order
orderRouter.delete("/:id", deleteOrder); // Xóa order

export default orderRouter;
