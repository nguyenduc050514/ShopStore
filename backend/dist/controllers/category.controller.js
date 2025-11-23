"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkSlug = exports.bulkDelete = exports.destroy = exports.update = exports.store = exports.show = exports.index = void 0;
const category_model_1 = require("../models/category.model");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const UPLOAD_DIR = path.join(process.cwd(), "..", "frontend", "public", "images");
const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
/**
 * Validate and save uploaded image
 */
const saveUploadedImage = async (file) => {
    if (!file) {
        throw new Error("Vui lòng chọn hình ảnh");
    }
    if (!ALLOWED_MIMES.includes(file.mimetype)) {
        throw new Error("Định dạng file không hợp lệ. Chỉ chấp nhận: JPEG, PNG, GIF, WebP");
    }
    if (file.size > MAX_FILE_SIZE) {
        throw new Error("Kích thước file không vượt quá 5MB");
    }
    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(7);
    const ext = path.extname(file.originalname);
    const filename = `${timestamp}-${randomStr}${ext}`;
    const filepath = path.join(UPLOAD_DIR, filename);
    // Write file
    await new Promise((resolve, reject) => {
        fs.writeFile(filepath, file.buffer, (err) => {
            if (err)
                reject(err);
            else
                resolve(filename);
        });
    });
    return filename;
};
/**
 * Delete image file
 */
const deleteImageFile = async (filename) => {
    if (!filename)
        return;
    const filepath = path.join(UPLOAD_DIR, filename);
    return new Promise((resolve) => {
        fs.unlink(filepath, (err) => {
            if (err)
                console.error(`Error deleting file: ${filename}`, err);
            resolve();
        });
    });
};
/**
 * GET /categories - Lấy danh sách danh mục với search, sort, pagination
 */
const index = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = "", sortBy = "createdAt", sortOrder = "desc", } = req.query;
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
        const skip = (pageNum - 1) * limitNum;
        let query = {};
        if (search && typeof search === "string") {
            const searchRegex = new RegExp(search.trim(), "i");
            query.$or = [{ name: searchRegex }, { slug: searchRegex }];
        }
        const total = await category_model_1.Category.countDocuments(query);
        const sortObj = {};
        const validSortBy = ["name", "createdAt", "updatedAt"].includes(sortBy)
            ? sortBy
            : "createdAt";
        const validSortOrder = sortOrder === "asc" ? 1 : -1;
        sortObj[validSortBy] = validSortOrder;
        const categories = await category_model_1.Category.find(query)
            .select("_id name slug image createdAt updatedAt")
            .skip(skip)
            .limit(limitNum)
            .sort(sortObj)
            .lean();
        const data = categories.map((cat) => ({
            id: cat._id,
            name: cat.name,
            slug: cat.slug,
            image: cat.image,
            createdAt: cat.createdAt,
            updatedAt: cat.updatedAt,
        }));
        const pages = Math.ceil(total / limitNum);
        res.json({
            data,
            pagination: {
                current: pageNum,
                limit: limitNum,
                total,
                pages,
            },
        });
    }
    catch (error) {
        console.error("Error fetching categories:", error);
        res.status(500).json({
            message: "Lỗi khi lấy danh sách danh mục",
            error,
        });
    }
};
exports.index = index;
/**
 * GET /categories/:id - Lấy chi tiết một danh mục
 */
const show = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id?.trim()) {
            return res.status(400).json({ message: "ID danh mục không hợp lệ" });
        }
        const category = await category_model_1.Category.findById(id)
            .select("_id name slug image createdAt updatedAt")
            .lean();
        if (!category) {
            return res.status(404).json({ message: "Danh mục không tồn tại" });
        }
        res.json({
            id: category._id,
            name: category.name,
            slug: category.slug,
            image: category.image,
            createdAt: category.createdAt,
            updatedAt: category.updatedAt,
        });
    }
    catch (error) {
        console.error("Error fetching category:", error);
        res.status(500).json({ message: "Lỗi khi lấy chi tiết danh mục", error });
    }
};
exports.show = show;
/**
 * POST /categories - Tạo danh mục mới
 */
const store = async (req, res) => {
    try {
        const { name, slug } = req.body;
        const file = req.file;
        if (!name?.trim()) {
            return res
                .status(400)
                .json({ message: "Tên danh mục không được để trống" });
        }
        if (!slug?.trim()) {
            return res.status(400).json({ message: "Slug không được để trống" });
        }
        if (name.trim().length < 2 || name.trim().length > 100) {
            return res
                .status(400)
                .json({ message: "Tên danh mục phải từ 2-100 ký tự" });
        }
        const slugRegex = /^[a-z0-9-]+$/;
        if (!slugRegex.test(slug.trim())) {
            return res.status(400).json({
                message: "Slug chỉ được chứa chữ cái, số và dấu gạch ngang",
            });
        }
        if (slug.trim().length < 2 || slug.trim().length > 50) {
            return res.status(400).json({ message: "Slug phải từ 2-50 ký tự" });
        }
        const existingSlug = await category_model_1.Category.findOne({ slug: slug.trim() });
        if (existingSlug) {
            return res.status(400).json({ message: "Slug này đã tồn tại" });
        }
        let imageName = "";
        if (file) {
            imageName = await saveUploadedImage(file);
        }
        const category = new category_model_1.Category({
            name: name.trim(),
            slug: slug.trim(),
            image: imageName,
        });
        await category.save();
        res.status(201).json({
            message: "Tạo danh mục thành công",
            data: {
                id: category._id,
                name: category.name,
                slug: category.slug,
                image: category.image,
                createdAt: category.createdAt,
                updatedAt: category.updatedAt,
            },
        });
    }
    catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Lỗi khi tạo danh mục";
        console.error("Error creating category:", error);
        res.status(500).json({ message: errorMsg, error });
    }
};
exports.store = store;
/**
 * PATCH /categories/:id - Cập nhật danh mục
 */
const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, slug } = req.body;
        const file = req.file;
        if (!id?.trim()) {
            return res.status(400).json({ message: "ID danh mục không hợp lệ" });
        }
        const updateData = {};
        if (name?.trim()) {
            if (name.trim().length < 2 || name.trim().length > 100) {
                return res
                    .status(400)
                    .json({ message: "Tên danh mục phải từ 2-100 ký tự" });
            }
            updateData.name = name.trim();
        }
        if (slug?.trim()) {
            const slugRegex = /^[a-z0-9-]+$/;
            if (!slugRegex.test(slug.trim())) {
                return res.status(400).json({
                    message: "Slug chỉ được chứa chữ cái, số và dấu gạch ngang",
                });
            }
            if (slug.trim().length < 2 || slug.trim().length > 50) {
                return res.status(400).json({ message: "Slug phải từ 2-50 ký tự" });
            }
            const existingSlug = await category_model_1.Category.findOne({
                slug: slug.trim(),
                _id: { $ne: id },
            });
            if (existingSlug) {
                return res.status(400).json({ message: "Slug này đã tồn tại" });
            }
            updateData.slug = slug.trim();
        }
        if (file) {
            const oldCategory = await category_model_1.Category.findById(id);
            if (oldCategory?.image) {
                await deleteImageFile(oldCategory.image);
            }
            const imageName = await saveUploadedImage(file);
            updateData.image = imageName;
        }
        const category = await category_model_1.Category.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        }).select("_id name slug image createdAt updatedAt");
        if (!category) {
            return res.status(404).json({ message: "Danh mục không tồn tại" });
        }
        res.json({
            message: "Cập nhật danh mục thành công",
            data: {
                id: category._id,
                name: category.name,
                slug: category.slug,
                image: category.image,
                createdAt: category.createdAt,
                updatedAt: category.updatedAt,
            },
        });
    }
    catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Lỗi khi cập nhật danh mục";
        console.error("Error updating category:", error);
        res.status(500).json({ message: errorMsg, error });
    }
};
exports.update = update;
/**
 * DELETE /categories/:id - Xóa một danh mục
 */
const destroy = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id?.trim()) {
            return res.status(400).json({ message: "ID danh mục không hợp lệ" });
        }
        const category = await category_model_1.Category.findByIdAndDelete(id);
        if (!category) {
            return res.status(404).json({ message: "Danh mục không tồn tại" });
        }
        if (category.image) {
            await deleteImageFile(category.image);
        }
        res.json({ message: "Xóa danh mục thành công" });
    }
    catch (error) {
        console.error("Error deleting category:", error);
        res.status(500).json({ message: "Lỗi khi xóa danh mục", error });
    }
};
exports.destroy = destroy;
/**
 * DELETE /categories/bulk-delete - Xóa nhiều danh mục
 */
const bulkDelete = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({ message: "Danh sách ID không hợp lệ" });
        }
        if (!ids.every((id) => typeof id === "string" && id.trim())) {
            return res.status(400).json({ message: "Một số ID không hợp lệ" });
        }
        // Get categories before deleting to get image filenames
        const categories = await category_model_1.Category.find({ _id: { $in: ids } });
        const result = await category_model_1.Category.deleteMany({ _id: { $in: ids } });
        // Delete image files
        for (const cat of categories) {
            if (cat.image) {
                await deleteImageFile(cat.image);
            }
        }
        if (result.deletedCount === 0) {
            return res
                .status(404)
                .json({ message: "Không tìm thấy danh mục để xóa" });
        }
        res.json({
            message: `Đã xóa ${result.deletedCount} danh mục thành công`,
            deleted: result.deletedCount,
        });
    }
    catch (error) {
        console.error("Error bulk deleting categories:", error);
        res.status(500).json({ message: "Lỗi khi xóa danh mục", error });
    }
};
exports.bulkDelete = bulkDelete;
/**
 * GET /categories/check-slug - Kiểm tra slug có tồn tại không
 */
const checkSlug = async (req, res) => {
    try {
        const { slug, excludeId } = req.query;
        if (!slug || typeof slug !== "string" || !slug.trim()) {
            return res.status(400).json({ message: "Slug không hợp lệ" });
        }
        let query = { slug: slug.trim() };
        if (excludeId && typeof excludeId === "string") {
            query._id = { $ne: excludeId };
        }
        const category = await category_model_1.Category.findOne(query);
        res.json({ exists: !!category });
    }
    catch (error) {
        console.error("Error checking slug:", error);
        res.status(500).json({ message: "Lỗi khi kiểm tra slug", error });
    }
};
exports.checkSlug = checkSlug;
