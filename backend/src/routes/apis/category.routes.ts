import express from "express";
import multer from "multer";
import {
   index,
   show,
   store,
   update,
   destroy,
   bulkDelete,
   checkSlug,
} from "../../controllers/category.controller";
import { requireAdmin } from "../../middlewares/authMiddleware";

const router = express.Router();

// Configure multer for image upload
const storage = multer.memoryStorage();

const upload = multer({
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
      } else {
         cb(
            new Error(
               "Định dạng file không hợp lệ. Chỉ chấp nhận: JPEG, PNG, GIF, WebP"
            )
         );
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
router.get("/check-slug", checkSlug);

/**
 * GET /api/v1/categories - Lấy danh sách danh mục
 * Query params:
 *   - page: number (default: 1)
 *   - limit: number (default: 10)
 *   - search: string
 *   - sortBy: "name" | "createdAt" | "updatedAt"
 *   - sortOrder: "asc" | "desc"
 */
router.get("/", index);

/**
 * GET /api/v1/categories/:id - Lấy chi tiết danh mục
 */
router.get("/:id", show);

// ==========================================
// ADMIN ENDPOINTS (Require admin authentication)
// ==========================================

/**
 * DELETE /api/v1/categories/bulk-delete - Xóa nhiều danh mục
 * Body: JSON
 *   - ids: string[] (required)
 * Authorization: Bearer <token> (Admin only)
 */
router.delete("/bulk-delete", requireAdmin, bulkDelete);

/**
 * POST /api/v1/categories - Tạo danh mục mới
 * Body: FormData
 *   - name: string (required)
 *   - slug: string (required)
 *   - image: File (required)
 * Authorization: Bearer <token> (Admin only)
 */
router.post("/", requireAdmin, upload.single("image"), store);

/**
 * PATCH /api/v1/categories/:id - Cập nhật danh mục
 * Body: FormData
 *   - name: string (optional)
 *   - slug: string (optional)
 *   - image: File (optional)
 * Authorization: Bearer <token> (Admin only)
 */
router.patch("/:id", requireAdmin, upload.single("image"), update);

/**
 * DELETE /api/v1/categories/:id - Xóa một danh mục
 * Authorization: Bearer <token> (Admin only)
 */
router.delete("/:id", requireAdmin, destroy);
export default router;
