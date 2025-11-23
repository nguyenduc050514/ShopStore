"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateVariant = exports.updateCartItem = exports.deleteCartItem = exports.getCart = exports.clearCart = exports.addToCart = void 0;
const cart_model_1 = __importDefault(require("../models/cart.model"));
const product_model_1 = require("../models/product.model");
// POST / - Add/merge item
const addToCart = async (req, res) => {
    try {
        const authReq = req;
        const { user } = authReq;
        const { userId: bodyUserId, sku, qty = 1, ...itemData } = req.body;
        const userId = bodyUserId || user?._id?.toString();
        if (!userId) {
            return res
                .status(400)
                .json({ success: false, message: "User ID required" });
        }
        let cartItem = await cart_model_1.default.findOne({ userId, sku });
        if (cartItem) {
            // Merge: tăng qty
            const newQty = cartItem.qty + qty;
            const product = await product_model_1.Product.findById(itemData.productId);
            if (product) {
                const variant = product.variants?.find((v) => v.sku === sku);
                if (variant && variant.stock < newQty) {
                    return res.status(400).json({
                        success: false,
                        message: "Số lượng vượt quá tồn kho!",
                    });
                }
                cartItem.stock = variant?.stock || 0;
            }
            cartItem.qty = newQty;
            cartItem.price = itemData.price;
            cartItem.updatedAt = new Date();
        }
        else {
            // New item
            const product = await product_model_1.Product.findById(itemData.productId);
            if (product) {
                const variant = product.variants?.find((v) => v.sku === sku);
                if (variant && variant.stock < qty) {
                    return res.status(400).json({
                        success: false,
                        message: "Sản phẩm hết hàng!",
                    });
                }
                itemData.stock = variant?.stock || 0;
            }
            cartItem = new cart_model_1.default({
                userId,
                sku,
                qty,
                ...itemData,
            });
        }
        await cartItem.save();
        res.json({
            success: true,
            message: `Đã thêm ${qty} x ${itemData.variantName} vào giỏ hàng`,
            cartItem,
        });
    }
    catch (error) {
        console.error("Add to cart error:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};
exports.addToCart = addToCart;
// ✅ DELETE / - Clear entire cart (xóa toàn bộ)
const clearCart = async (req, res) => {
    try {
        const authReq = req;
        const { user } = authReq;
        const userId = user?._id?.toString();
        if (!userId) {
            return res
                .status(401)
                .json({ success: false, message: "Unauthorized" });
        }
        // Xóa tất cả cart items của user
        const result = await cart_model_1.default.deleteMany({ userId });
        console.log(`Cleared cart for user ${userId}. Deleted ${result.deletedCount} items.`);
        res.json({
            success: true,
            message: "Cart cleared successfully",
            deletedCount: result.deletedCount,
        });
    }
    catch (error) {
        console.error("Error clearing cart:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};
exports.clearCart = clearCart;
// GET / - Lấy full cart
const getCart = async (req, res) => {
    try {
        const authReq = req;
        const { user } = authReq;
        const userId = user?._id?.toString();
        if (!userId) {
            return res
                .status(401)
                .json({ success: false, message: "Unauthorized" });
        }
        const cartItems = await cart_model_1.default.find({ userId }).sort({
            createdAt: -1,
        });
        const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
        res.json({ success: true, items: cartItems, totalItems });
    }
    catch (error) {
        console.error("Get cart error:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};
exports.getCart = getCart;
// DELETE /:sku - Xóa item
const deleteCartItem = async (req, res) => {
    try {
        const authReq = req;
        const { user } = authReq;
        const userId = user?._id?.toString();
        if (!userId) {
            return res
                .status(401)
                .json({ success: false, message: "Unauthorized" });
        }
        const { sku } = req.params;
        const deleted = await cart_model_1.default.findOneAndDelete({
            userId,
            sku,
        });
        if (!deleted) {
            return res
                .status(404)
                .json({ success: false, message: "Item không tồn tại" });
        }
        res.json({ success: true, message: "Đã xóa item" });
    }
    catch (error) {
        console.error("Delete cart item error:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};
exports.deleteCartItem = deleteCartItem;
// PUT /:sku - Update qty
const updateCartItem = async (req, res) => {
    try {
        const authReq = req;
        const { user } = authReq;
        const userId = user?._id?.toString();
        if (!userId) {
            return res
                .status(401)
                .json({ success: false, message: "Unauthorized" });
        }
        const { sku } = req.params;
        const { qty } = req.body;
        if (!qty || qty < 1) {
            return res
                .status(400)
                .json({ success: false, message: "Số lượng phải >= 1" });
        }
        const cartItem = await cart_model_1.default.findOneAndUpdate({ userId, sku }, { qty, updatedAt: new Date() }, { new: true });
        if (!cartItem) {
            return res
                .status(404)
                .json({ success: false, message: "Item không tồn tại" });
        }
        res.json({ success: true, message: "Đã cập nhật số lượng", cartItem });
    }
    catch (error) {
        console.error("Update cart item error:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};
exports.updateCartItem = updateCartItem;
// PUT /:oldSku/variant - Update variant (change SKU)
const updateVariant = async (req, res) => {
    try {
        const authReq = req;
        const { user } = authReq;
        const userId = user?._id?.toString();
        if (!userId) {
            return res
                .status(401)
                .json({ success: false, message: "Unauthorized" });
        }
        const { oldSku } = req.params;
        const { newSku, newVariantName, newPrice, newStock, qty } = req.body;
        if (!newSku) {
            return res
                .status(400)
                .json({ success: false, message: "New SKU required" });
        }
        if (!qty || qty < 1) {
            return res
                .status(400)
                .json({ success: false, message: "Qty required and must be >= 1" });
        }
        // Check stock của variant mới
        if (newStock < qty) {
            return res.status(400).json({
                success: false,
                message: "Số lượng vượt quá tồn kho của variant mới!",
            });
        }
        // Lấy item cũ để lấy thông tin khác
        const oldItem = await cart_model_1.default.findOne({ userId, sku: oldSku });
        if (!oldItem) {
            return res
                .status(404)
                .json({ success: false, message: "Item cũ không tồn tại" });
        }
        // Kiểm tra nếu variant mới đã tồn tại
        const existingNewVariant = await cart_model_1.default.findOne({
            userId,
            sku: newSku,
        });
        if (existingNewVariant) {
            // Variant mới đã có: xóa cái cũ, cộng qty vào cái mới
            await cart_model_1.default.findOneAndDelete({ userId, sku: oldSku });
            const mergedQty = existingNewVariant.qty + qty;
            existingNewVariant.qty = mergedQty;
            existingNewVariant.updatedAt = new Date();
            await existingNewVariant.save();
            return res.json({
                success: true,
                message: "Đã gộp với variant có sẵn",
                cartItem: existingNewVariant,
            });
        }
        // Variant mới chưa tồn tại: update SKU của item cũ
        const updatedItem = await cart_model_1.default.findOneAndUpdate({ userId, sku: oldSku }, {
            sku: newSku,
            variantName: newVariantName,
            price: newPrice,
            stock: newStock,
            qty, // ✅ Set qty từ request (không default)
            updatedAt: new Date(),
        }, { new: true });
        res.json({
            success: true,
            message: "Đã cập nhật variant",
            cartItem: updatedItem,
        });
    }
    catch (error) {
        console.error("Update variant error:", error);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};
exports.updateVariant = updateVariant;
