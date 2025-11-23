"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_controller_1 = require("../../controllers/user.controller");
const router = express_1.default.Router();
// [GET] /api/v1/users - Lấy danh sách users (admin)
router.get("/", user_controller_1.userController);
// [POST] /api/v1/users - Tạo user mới
router.post("/", user_controller_1.createNewUser);
// [GET] /api/v1/users/:id - Lấy chi tiết user theo ID
router.get("/:id", user_controller_1.getUserById);
// [PATCH] /api/v1/users/:id/address - Cập nhật địa chỉ user
router.patch("/:id/address", user_controller_1.updateUserAddress);
// [PATCH] /api/v1/users/:id/role - Đổi role user (admin only)
router.patch("/:id/role", user_controller_1.updateUserRole);
// [PATCH] /api/v1/users/:id/deactivate - Vô hiệu hóa user (admin only)
router.patch("/:id/deactivate", user_controller_1.deactivateUser);
exports.default = router;
