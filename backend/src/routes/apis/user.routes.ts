import express from "express";
import {
   createNewUser,
   updateUserAddress,
   userController,
   getUserById,
   updateUserRole,
   deactivateUser,
} from "../../controllers/user.controller";
import authMiddleware from "../../middlewares/authMiddleware";

const router = express.Router();

// [GET] /api/v1/users - Lấy danh sách users (admin)
router.get("/", userController);

// [POST] /api/v1/users - Tạo user mới
router.post("/", createNewUser);

// [GET] /api/v1/users/:id - Lấy chi tiết user theo ID
router.get("/:id", getUserById);

// [PATCH] /api/v1/users/:id/address - Cập nhật địa chỉ user
router.patch("/:id/address", updateUserAddress);

// [PATCH] /api/v1/users/:id/role - Đổi role user (admin only)
router.patch("/:id/role", updateUserRole);

// [PATCH] /api/v1/users/:id/deactivate - Vô hiệu hóa user (admin only)
router.patch("/:id/deactivate", deactivateUser);

export default router;
