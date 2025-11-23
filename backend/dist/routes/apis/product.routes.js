"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const product_controller_1 = require("../../controllers/product.controller");
const authMiddleware_1 = require("../../middlewares/authMiddleware");
const router = express_1.default.Router();
// ==========================================
// PUBLIC ENDPOINTS (No authentication required)
// ==========================================
// IMPORTANT: Specific routes MUST come BEFORE generic /:id route
// to avoid route conflicts
// Get featured products
router.get("/featured", product_controller_1.getProductFeatured);
router.get("/best-sellers", product_controller_1.getBestSellers);
// Get new arrivals
router.get("/arrivals", product_controller_1.getNewArrivals);
// Get best sellers
// Get product by slug
router.get("/slug/:slug", product_controller_1.getProductBySlug);
// Get all products with filters (search, pagination, etc.)
router.get("/", product_controller_1.productController);
// Get product by ID (must be after specific routes)
router.get("/:id", product_controller_1.getProductById);
// ==========================================
// ADMIN ENDPOINTS (Require admin authentication)
// ==========================================
// --- BATCH OPERATIONS (Must come before /:id routes) ---
router.delete("/batch/delete", authMiddleware_1.requireAdmin, product_controller_1.deleteMultipleProducts);
router.patch("/batch/status", authMiddleware_1.requireAdmin, product_controller_1.updateProductStatus);
// --- PRODUCT CRUD ---
router.post("/", authMiddleware_1.requireAdmin, product_controller_1.createProduct); // Create new product
router.put("/:id", authMiddleware_1.requireAdmin, product_controller_1.updateProduct); // Update product
router.delete("/:id", authMiddleware_1.requireAdmin, product_controller_1.deleteProduct); // Soft delete
router.delete("/:id/permanent", authMiddleware_1.requireAdmin, product_controller_1.hardDeleteProduct); // Hard delete
// --- VARIANT MANAGEMENT ---
router.post("/:productId/variants", authMiddleware_1.requireAdmin, product_controller_1.addVariant);
router.put("/:productId/variants/:variantIndex", authMiddleware_1.requireAdmin, product_controller_1.updateVariant);
router.delete("/:productId/variants/:variantIndex", authMiddleware_1.requireAdmin, product_controller_1.deleteVariant);
// --- FLAGS MANAGEMENT ---
router.post("/:productId/flags", authMiddleware_1.requireAdmin, product_controller_1.addFlags);
router.delete("/:productId/flags", authMiddleware_1.requireAdmin, product_controller_1.removeFlags);
exports.default = router;
