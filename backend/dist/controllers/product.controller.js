"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBestSellers = exports.getNewArrivals = exports.getProductBySlug = exports.getProductById = exports.getProductFeatured = exports.productController = exports.removeFlags = exports.addFlags = exports.deleteVariant = exports.updateVariant = exports.addVariant = exports.updateProductStatus = exports.deleteMultipleProducts = exports.hardDeleteProduct = exports.deleteProduct = exports.updateProduct = exports.createProduct = void 0;
require("../models/product.model");
const product_model_1 = require("../models/product.model");
const mongoose_1 = __importDefault(require("mongoose"));
const productController = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const search = req.query.search;
        const status = req.query.status;
        const category = req.query.category;
        const sortBy = req.query.sortBy || "newest";
        const showDeleted = req.query.showDeleted === "true";
        const filter = {};
        if (!showDeleted) {
            filter.deleted = false;
        }
        if (status && status !== "all") {
            filter.status = status;
        }
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { slug: { $regex: search, $options: "i" } },
            ];
        }
        if (category && category !== "all") {
            filter.category_id = category;
        }
        let sortOption = {};
        switch (sortBy) {
            case "newest":
                sortOption = { createdAt: -1 };
                break;
            case "oldest":
                sortOption = { createdAt: 1 };
                break;
            case "name-asc":
                sortOption = { name: 1 };
                break;
            case "name-desc":
                sortOption = { name: -1 };
                break;
            case "sales":
                sortOption = { "metrics.sold_count": -1 };
                break;
            case "views":
                sortOption = { "metrics.views": -1 };
                break;
            default:
                sortOption = { createdAt: -1 };
        }
        const skip = (page - 1) * limit;
        const total = await product_model_1.Product.countDocuments(filter);
        const products = await product_model_1.Product.find(filter)
            .populate("category_id", "name slug description image")
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags._id",
            select: "name label slug icon is_active color",
            model: "Flag",
        })
            .sort(sortOption)
            .skip(skip)
            .limit(limit);
        if (products.length === 0) {
            res.status(200).json({
                data: [],
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
                status: "success",
            });
            return;
        }
        res.status(200).json({
            data: products,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
            status: "success",
        });
    }
    catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({
            status: "error",
            message: "Internal server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.productController = productController;
// Fix: Đổi tên thành getProductBySlug vì code dùng slug, thêm getProductById thật
const getProductBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        if (!slug) {
            res.status(404).json({
                message: "Slug not found",
                status: "Error",
            });
            return;
        }
        const product = await product_model_1.Product.findOne({ slug })
            .populate("category_id", "name slug description image")
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags._id",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        if (!product) {
            res.status(404).json({
                status: "Error",
                message: "Product not found",
            });
            return;
        }
        res.status(200).json(product);
    }
    catch (error) {
        console.error("Error fetching product by slug:", error);
        res.status(500).json({ type: "error", message: "Internal server error" });
    }
};
exports.getProductBySlug = getProductBySlug;
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            res.status(404).json({
                message: "ID not found",
                status: "Error",
            });
            return;
        }
        const product = await product_model_1.Product.findById(id)
            .populate("category_id", "name slug description image")
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags._id",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        if (!product) {
            res.status(404).json({
                status: "Error",
                message: "Product not found",
            });
            return;
        }
        res.status(200).json(product);
    }
    catch (error) {
        console.error("Error fetching product by ID:", error);
        res.status(500).json({ type: "error", message: "Internal server error" });
    }
};
exports.getProductById = getProductById;
const getProductFeatured = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 6;
        const page = parseInt(req.query.page) || 1;
        const skip = (page - 1) * limit;
        const total = await product_model_1.Product.countDocuments({
            is_featured: true,
            deleted: false,
        });
        const productFeatured = await product_model_1.Product.find({
            is_featured: true,
            deleted: false,
        })
            .populate("category_id", "name slug description image")
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags._id",
            select: "name label slug icon is_active color",
            model: "Flag",
        })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        if (!productFeatured || productFeatured.length === 0) {
            res.status(404).json({
                message: "No featured products found",
                status: "Error",
            });
            return;
        }
        res.status(200).json({
            title: "Sản phẩm nổi bật",
            description: "Đừng bỏ lỡ các ưu đãi hiện tại cho đến cuối tháng",
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
            products: productFeatured,
            status: "success",
        });
    }
    catch (error) {
        console.error("Error fetching featured products:", error);
        res.status(500).json({
            status: "error",
            message: "Internal server error",
        });
    }
};
exports.getProductFeatured = getProductFeatured;
const getNewArrivals = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 6;
        const products = await product_model_1.Product.find({ deleted: false })
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate("category_id", "name slug")
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags._id",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        res.status(200).json({
            status: "success",
            title: "Hàng mới về",
            data: products,
        });
    }
    catch (error) {
        console.error("Error fetching new arrivals:", error);
        res.status(500).json({
            status: "error",
            message: "Internal server error",
        });
    }
};
exports.getNewArrivals = getNewArrivals;
const getBestSellers = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 6;
        const products = await product_model_1.Product.find({ deleted: false })
            .sort({ "metrics.sold_count": -1 }) // Fix: Dùng metrics.sold_count thay vì sold (dựa trên schema mẫu)
            .limit(limit)
            .populate("category_id", "name slug")
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags._id",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        res.status(200).json({
            status: "success",
            title: "Bán chạy nhất",
            data: products,
        });
    }
    catch (error) {
        console.error("Error fetching best sellers:", error);
        res.status(500).json({
            status: "error",
            message: "Internal server error",
        });
    }
};
exports.getBestSellers = getBestSellers;
// ===== ADMIN CRUD ENDPOINTS =====
// CREATE
const createProduct = async (req, res) => {
    try {
        if (req.body.flags && Array.isArray(req.body.flags)) {
            req.body.flags = req.body.flags.map((id) => ({
                _id: new mongoose_1.default.Types.ObjectId(id),
            }));
        }
        const productData = req.body;
        if (!productData.name ||
            !productData.slug ||
            !productData.category_id ||
            productData.variants.length === 0) {
            res.status(400).json({
                status: "error",
                message: "Missing required fields: name, slug, category_id, and at least one variant",
            });
            return;
        }
        const newProduct = new product_model_1.Product(productData);
        await newProduct.save();
        const populatedProduct = await product_model_1.Product.findById(newProduct._id)
            .populate("category_id", "name slug description image")
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        res.status(201).json({
            status: "success",
            data: populatedProduct,
        });
    }
    catch (error) {
        console.error("Error creating product:", error);
        res.status(400).json({
            status: "error",
            message: error.message || "Validation error",
        });
    }
};
exports.createProduct = createProduct;
// UPDATE
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };
        // Validate product ID
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                status: "error",
                message: "Invalid product ID format",
            });
            return;
        }
        // Transform and validate flags array if present
        if (updateData.flags && Array.isArray(updateData.flags)) {
            // Filter out invalid IDs and log warnings
            const validFlags = updateData.flags.filter((flagId) => {
                const isValid = mongoose_1.default.Types.ObjectId.isValid(flagId);
                if (!isValid) {
                    console.warn(`Invalid flag ID skipped: ${flagId}`);
                }
                return isValid;
            });
            updateData.flags = validFlags.map((flagId) => ({
                _id: new mongoose_1.default.Types.ObjectId(flagId),
            }));
        }
        // Validate category_id if present
        if (updateData.category_id &&
            !mongoose_1.default.Types.ObjectId.isValid(updateData.category_id)) {
            res.status(400).json({
                status: "error",
                message: "Invalid category ID format",
            });
            return;
        }
        const updatedProduct = await product_model_1.Product.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        })
            .populate("category_id", "name slug description image")
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags._id",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        if (!updatedProduct) {
            res.status(404).json({
                status: "error",
                message: "Product not found",
            });
            return;
        }
        res.status(200).json({
            status: "success",
            data: updatedProduct,
        });
    }
    catch (error) {
        console.error("Error updating product:", error);
        res.status(400).json({
            status: "error",
            message: error.message || "Update failed",
        });
    }
};
exports.updateProduct = updateProduct;
const order_model_1 = __importDefault(require("../models/order.model"));
// DELETE - Soft Delete
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        // Kiểm tra product có tồn tại không
        const product = await product_model_1.Product.findById(id);
        if (!product) {
            res.status(404).json({
                status: "error",
                message: "Product not found",
            });
            return;
        }
        const ordersWithProduct = await order_model_1.default.findOne({
            "items.product_slug": id,
        });
        if (ordersWithProduct) {
            res.status(400).json({
                status: "error",
                message: "Không thể xóa sản phẩm này vì đã có đơn hàng liên quan",
                details: "Sản phẩm này đã được mua và có trong các đơn hàng. Vui lòng chuyển sang trạng thái 'draft' thay vì xóa.",
            });
            return;
        }
        // Nếu không có trong orders, cho phép soft delete
        const updatedProduct = await product_model_1.Product.findByIdAndUpdate(id, { deleted: true }, { new: true });
        res.status(200).json({
            status: "success",
            message: "Product soft deleted successfully",
            data: updatedProduct,
        });
    }
    catch (error) {
        console.error("Error soft deleting product:", error);
        res.status(500).json({
            status: "error",
            message: error.message || "Delete failed",
        });
    }
};
exports.deleteProduct = deleteProduct;
// DELETE - Hard Delete (Permanent)
const hardDeleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        await product_model_1.Product.findByIdAndDelete(id);
        res.status(200).json({
            status: "success",
            message: "Product permanently deleted",
        });
    }
    catch (error) {
        console.error("Error hard deleting product:", error);
        res.status(500).json({
            status: "error",
            message: error.message || "Permanent delete failed",
        });
    }
};
exports.hardDeleteProduct = hardDeleteProduct;
// ===== BATCH OPERATIONS =====
// Batch Delete (Soft)
const deleteMultipleProducts = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            res.status(400).json({
                status: "error",
                message: "IDs array is required",
            });
            return;
        }
        const result = await product_model_1.Product.updateMany({ _id: { $in: ids } }, { deleted: true });
        res.status(200).json({
            status: "success",
            message: `${result.modifiedCount} products soft deleted`,
        });
    }
    catch (error) {
        console.error("Error batch deleting products:", error);
        res.status(500).json({
            status: "error",
            message: error.message || "Batch delete failed",
        });
    }
};
exports.deleteMultipleProducts = deleteMultipleProducts;
// Batch Update Status
const updateProductStatus = async (req, res) => {
    try {
        const { ids, status } = req.body;
        if (!ids || !Array.isArray(ids) || ids.length === 0 || !status) {
            res.status(400).json({
                status: "error",
                message: "IDs array and status are required",
            });
            return;
        }
        const result = await product_model_1.Product.updateMany({ _id: { $in: ids } }, { status });
        res.status(200).json({
            status: "success",
            message: `${result.modifiedCount} products updated to status: ${status}`,
        });
    }
    catch (error) {
        console.error("Error batch updating status:", error);
        res.status(500).json({
            status: "error",
            message: error.message || "Batch update failed",
        });
    }
};
exports.updateProductStatus = updateProductStatus;
// ===== VARIANT MANAGEMENT =====
// Add Variant
const addVariant = async (req, res) => {
    try {
        const { productId } = req.params;
        const variantData = req.body;
        const product = await product_model_1.Product.findById(productId);
        if (!product) {
            res.status(404).json({
                status: "error",
                message: "Product not found",
            });
            return;
        }
        product.variants.push(variantData);
        await product.save();
        const updatedProduct = await product_model_1.Product.findById(productId)
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        res.status(200).json({
            status: "success",
            data: updatedProduct,
        });
    }
    catch (error) {
        console.error("Error adding variant:", error);
        res.status(400).json({
            status: "error",
            message: error.message || "Add variant failed",
        });
    }
};
exports.addVariant = addVariant;
// Update Variant
const updateVariant = async (req, res) => {
    try {
        const { productId, variantIndex } = req.params;
        const index = parseInt(variantIndex, 10); // 👈 ép kiểu sang number
        const updateData = req.body;
        const product = await product_model_1.Product.findById(productId);
        if (!product || !product.variants[index]) {
            res.status(404).json({
                status: "error",
                message: "Product or variant not found",
            });
            return;
        }
        product.variants[index] = {
            ...product.variants[index],
            ...updateData,
        };
        await product.save();
        const updatedProduct = await product_model_1.Product.findById(productId)
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        res.status(200).json({
            status: "success",
            data: updatedProduct,
        });
    }
    catch (error) {
        console.error("Error updating variant:", error);
        res.status(400).json({
            status: "error",
            message: error.message || "Update variant failed",
        });
    }
};
exports.updateVariant = updateVariant;
// Delete Variant
const deleteVariant = async (req, res) => {
    try {
        const { productId, variantIndex } = req.params;
        const index = parseInt(variantIndex, 10); // 👈 ép kiểu sang number
        const product = await product_model_1.Product.findById(productId);
        if (!product || !product.variants[index]) {
            res.status(404).json({
                status: "error",
                message: "Product or variant not found",
            });
            return;
        }
        product.variants.splice(index, 1);
        await product.save();
        const updatedProduct = await product_model_1.Product.findById(productId)
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        res.status(200).json({
            status: "success",
            data: updatedProduct,
        });
    }
    catch (error) {
        console.error("Error deleting variant:", error);
        res.status(500).json({
            status: "error",
            message: error.message || "Delete variant failed",
        });
    }
};
exports.deleteVariant = deleteVariant;
// ===== FLAGS MANAGEMENT =====
// Add Flags
const addFlags = async (req, res) => {
    try {
        const { productId } = req.params;
        const { flagIds } = req.body;
        if (!flagIds || !Array.isArray(flagIds)) {
            res.status(400).json({
                status: "error",
                message: "flagIds array is required",
            });
            return;
        }
        const product = await product_model_1.Product.findById(productId);
        if (!product) {
            res.status(404).json({
                status: "error",
                message: "Product not found",
            });
            return;
        }
        // Append new flags (tránh duplicate)
        flagIds.forEach((flagId) => {
            if (!product.flags.some((f) => f._id.toString() === flagId)) {
                product.flags.push({
                    _id: new mongoose_1.default.Types.ObjectId(flagId),
                });
            }
        });
        await product.save();
        const updatedProduct = await product_model_1.Product.findById(productId)
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        res.status(200).json({
            status: "success",
            data: updatedProduct,
        });
    }
    catch (error) {
        console.error("Error adding flags:", error);
        res.status(400).json({
            status: "error",
            message: error.message || "Add flags failed",
        });
    }
};
exports.addFlags = addFlags;
// Remove Flags
const removeFlags = async (req, res) => {
    try {
        const { productId } = req.params;
        const { flagIds } = req.body;
        if (!flagIds || !Array.isArray(flagIds)) {
            res.status(400).json({
                status: "error",
                message: "flagIds array is required",
            });
            return;
        }
        const product = await product_model_1.Product.findById(productId);
        if (!product) {
            res.status(404).json({
                status: "error",
                message: "Product not found",
            });
            return;
        }
        product.flags = product.flags.filter((f) => !flagIds.includes(f._id.toString()));
        await product.save();
        const updatedProduct = await product_model_1.Product.findById(productId)
            .populate({
            path: "variants.attributes.attribute_id",
            select: "name slug",
            model: "Attribute",
        })
            .populate({
            path: "variants.attributes.value_id",
            select: "value slug",
            model: "AttributeValue",
        })
            .populate({
            path: "flags",
            select: "name label slug icon is_active color",
            model: "Flag",
        });
        res.status(200).json({
            status: "success",
            data: updatedProduct,
        });
    }
    catch (error) {
        console.error("Error removing flags:", error);
        res.status(400).json({
            status: "error",
            message: error.message || "Remove flags failed",
        });
    }
};
exports.removeFlags = removeFlags;
