import express, { Request, Response } from "express";
import {
   productController,
   getProductFeatured,
   getProductById,
   getNewArrivals,
   getBestSellers,
   createProduct,
   updateProduct,
   deleteProduct,
   hardDeleteProduct,
   deleteMultipleProducts,
   updateProductStatus,
   addVariant,
   updateVariant,
   deleteVariant,
   addFlags,
   removeFlags,
   getProductBySlug,
} from "../../controllers/product.controller";
import { requireAdmin } from "../../middlewares/authMiddleware";

const router = express.Router();

// ==========================================
// PUBLIC ENDPOINTS (No authentication required)
// ==========================================

// IMPORTANT: Specific routes MUST come BEFORE generic /:id route
// to avoid route conflicts

// Get featured products
router.get("/featured", getProductFeatured);

router.get("/best-sellers", getBestSellers);
// Get new arrivals
router.get("/arrivals", getNewArrivals);

// Get best sellers

// Get product by slug
router.get("/slug/:slug", getProductBySlug);

// Get all products with filters (search, pagination, etc.)
router.get("/", productController);

// Get product by ID (must be after specific routes)
router.get("/:id", getProductById);

// ==========================================
// ADMIN ENDPOINTS (Require admin authentication)
// ==========================================

// --- BATCH OPERATIONS (Must come before /:id routes) ---
router.delete("/batch/delete", requireAdmin, deleteMultipleProducts);
router.patch("/batch/status", requireAdmin, updateProductStatus);

// --- PRODUCT CRUD ---
router.post("/", requireAdmin, createProduct); // Create new product
router.put("/:id", requireAdmin, updateProduct); // Update product
router.delete("/:id", requireAdmin, deleteProduct); // Soft delete
router.delete("/:id/permanent", requireAdmin, hardDeleteProduct); // Hard delete

// --- VARIANT MANAGEMENT ---
router.post("/:productId/variants", requireAdmin, addVariant);
router.put("/:productId/variants/:variantIndex", requireAdmin, updateVariant);
router.delete(
   "/:productId/variants/:variantIndex",
   requireAdmin,
   deleteVariant
);
// --- FLAGS MANAGEMENT ---
router.post("/:productId/flags", requireAdmin, addFlags);
router.delete("/:productId/flags", requireAdmin, removeFlags);

export default router;
