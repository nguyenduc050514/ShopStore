"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const category_controller_1 = require("../../controllers/category.controller");
const authMiddleware_1 = require("../../middlewares/authMiddleware");
const router = express_1.default.Router();
// Configure multer for image upload
const storage = multer_1.default.memoryStorage();
const upload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
    fileFilter: (req, file, cb) => {
        const allowedMimes = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
        ];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error("Định dạng file không hợp lệ. Chỉ chấp nhận: JPEG, PNG, GIF, WebP"));
        }
    },
});
// ==========================================
// PUBLIC ENDPOINTS (No authentication required)
// ==========================================
/**
 * GET /api/v1/categories/check-slug - Kiểm tra slug
 * Query params:
 *   - slug: string (required)
 *   - excludeId: string (optional)
 */
router.get("/check-slug", category_controller_1.checkSlug);
/**
 * GET /api/v1/categories - Lấy danh sách danh mục
 * Query params:
 *   - page: number (default: 1)
 *   - limit: number (default: 10)
 *   - search: string
 *   - sortBy: "name" | "createdAt" | "updatedAt"
 *   - sortOrder: "asc" | "desc"
 */
router.get("/", category_controller_1.index);
/**
 * GET /api/v1/categories/:id - Lấy chi tiết danh mục
 */
router.get("/:id", category_controller_1.show);
// ==========================================
// ADMIN ENDPOINTS (Require admin authentication)
// ==========================================
/**
 * DELETE /api/v1/categories/bulk-delete - Xóa nhiều danh mục
 * Body: JSON
 *   - ids: string[] (required)
 * Authorization: Bearer <token> (Admin only)
 */
router.delete("/bulk-delete", authMiddleware_1.requireAdmin, category_controller_1.bulkDelete);
/**
 * POST /api/v1/categories - Tạo danh mục mới
 * Body: FormData
 *   - name: string (required)
 *   - slug: string (required)
 *   - image: File (required)
 * Authorization: Bearer <token> (Admin only)
 */
router.post("/", authMiddleware_1.requireAdmin, upload.single("image"), category_controller_1.store);
/**
 * PATCH /api/v1/categories/:id - Cập nhật danh mục
 * Body: FormData
 *   - name: string (optional)
 *   - slug: string (optional)
 *   - image: File (optional)
 * Authorization: Bearer <token> (Admin only)
 */
router.patch("/:id", authMiddleware_1.requireAdmin, upload.single("image"), category_controller_1.update);
/**
 * DELETE /api/v1/categories/:id - Xóa một danh mục
 * Authorization: Bearer <token> (Admin only)
 */
router.delete("/:id", authMiddleware_1.requireAdmin, category_controller_1.destroy);
exports.default = router;
