"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// routes/cartRoutes.ts
const express_1 = require("express");
const cart_controller_1 = require("../../controllers/cart.controller");
const authMiddleware_1 = __importDefault(require("../../middlewares/authMiddleware"));
const router = (0, express_1.Router)();
// Apply auth middleware to all cart routes
router.use(authMiddleware_1.default);
// POST /api/v1/carts - Add/merge item to cart
router.post("/", cart_controller_1.addToCart);
// GET /api/v1/carts - Get all cart items for user
router.get("/", cart_controller_1.getCart);
// ✅ DELETE /api/v1/carts - Clear entire cart (no params)
router.delete("/", cart_controller_1.clearCart);
// PUT /api/v1/carts/:sku - Update quantity of item
router.put("/:sku", cart_controller_1.updateCartItem);
// PUT /api/v1/carts/:oldSku/variant - Update variant (change SKU)
router.put("/:oldSku/variant", cart_controller_1.updateVariant);
// DELETE /api/v1/carts/:sku - Remove item from cart
router.delete("/:sku", cart_controller_1.deleteCartItem);
exports.default = router;
