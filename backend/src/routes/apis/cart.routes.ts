// routes/cartRoutes.ts
import { Router } from "express";
import {
   addToCart,
   getCart,
   deleteCartItem,
   updateCartItem,
   updateVariant,
   clearCart, // ✅ THÊM controller này
} from "../../controllers/cart.controller";
import authMiddleware from "../../middlewares/authMiddleware";

const router = Router();

// Apply auth middleware to all cart routes
router.use(authMiddleware);

// POST /api/v1/carts - Add/merge item to cart
router.post("/", addToCart);

// GET /api/v1/carts - Get all cart items for user
router.get("/", getCart);

// ✅ DELETE /api/v1/carts - Clear entire cart (no params)
router.delete("/", clearCart);

// PUT /api/v1/carts/:sku - Update quantity of item
router.put("/:sku", updateCartItem);

// PUT /api/v1/carts/:oldSku/variant - Update variant (change SKU)
router.put("/:oldSku/variant", updateVariant);

// DELETE /api/v1/carts/:sku - Remove item from cart
router.delete("/:sku", deleteCartItem);

export default router;
