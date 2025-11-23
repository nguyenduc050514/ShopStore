import { Request, Response } from "express";
import { Category } from "../models/category.model";
import * as fs from "fs";
import * as path from "path";

const UPLOAD_DIR = path.join(
   process.cwd(),
   "..",
   "frontend",
   "public",
   "images"
);
const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
   fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

interface PaginationQuery {
   page?: string | number;
   limit?: string | number;
   search?: string;
   sortBy?: "name" | "createdAt" | "updatedAt";
   sortOrder?: "asc" | "desc";
}

/**
 * Validate and save uploaded image
 */
const saveUploadedImage = async (
   file: Express.Multer.File
): Promise<string> => {
   if (!file) {
      throw new Error("Vui lòng chọn hình ảnh");
   }

   if (!ALLOWED_MIMES.includes(file.mimetype)) {
      throw new Error(
         "Định dạng file không hợp lệ. Chỉ chấp nhận: JPEG, PNG, GIF, WebP"
      );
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
         if (err) reject(err);
         else resolve(filename);
      });
   });

   return filename;
};

/**
 * Delete image file
 */
const deleteImageFile = async (filename: string): Promise<void> => {
   if (!filename) return;

   const filepath = path.join(UPLOAD_DIR, filename);

   return new Promise((resolve) => {
      fs.unlink(filepath, (err) => {
         if (err) console.error(`Error deleting file: ${filename}`, err);
         resolve();
      });
   });
};

/**
 * GET /categories - Lấy danh sách danh mục với search, sort, pagination
 */
export const index = async (req: Request, res: Response) => {
   try {
      const {
         page = 1,
         limit = 10,
         search = "",
         sortBy = "createdAt",
         sortOrder = "desc",
      } = req.query as PaginationQuery;

      const pageNum = Math.max(1, parseInt(page as string) || 1);
      const limitNum = Math.max(
         1,
         Math.min(100, parseInt(limit as string) || 10)
      );
      const skip = (pageNum - 1) * limitNum;

      let query: any = {};
      if (search && typeof search === "string") {
         const searchRegex = new RegExp(search.trim(), "i");
         query.$or = [{ name: searchRegex }, { slug: searchRegex }];
      }

      const total = await Category.countDocuments(query);

      const sortObj: any = {};
      const validSortBy = ["name", "createdAt", "updatedAt"].includes(sortBy)
         ? sortBy
         : "createdAt";
      const validSortOrder = sortOrder === "asc" ? 1 : -1;
      sortObj[validSortBy] = validSortOrder;

      const categories = await Category.find(query)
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
   } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({
         message: "Lỗi khi lấy danh sách danh mục",
         error,
      });
   }
};

/**
 * GET /categories/:id - Lấy chi tiết một danh mục
 */
export const show = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;

      if (!id?.trim()) {
         return res.status(400).json({ message: "ID danh mục không hợp lệ" });
      }

      const category = await Category.findById(id)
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
   } catch (error) {
      console.error("Error fetching category:", error);
      res.status(500).json({ message: "Lỗi khi lấy chi tiết danh mục", error });
   }
};

/**
 * POST /categories - Tạo danh mục mới
 */
export const store = async (req: Request, res: Response) => {
   try {
      const { name, slug } = req.body;
      const file = (req as any).file;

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

      const existingSlug = await Category.findOne({ slug: slug.trim() });
      if (existingSlug) {
         return res.status(400).json({ message: "Slug này đã tồn tại" });
      }

      let imageName = "";
      if (file) {
         imageName = await saveUploadedImage(file);
      }

      const category = new Category({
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
   } catch (error) {
      const errorMsg =
         error instanceof Error ? error.message : "Lỗi khi tạo danh mục";
      console.error("Error creating category:", error);
      res.status(500).json({ message: errorMsg, error });
   }
};

/**
 * PATCH /categories/:id - Cập nhật danh mục
 */
export const update = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;
      const { name, slug } = req.body;
      const file = (req as any).file;

      if (!id?.trim()) {
         return res.status(400).json({ message: "ID danh mục không hợp lệ" });
      }

      const updateData: any = {};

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

         const existingSlug = await Category.findOne({
            slug: slug.trim(),
            _id: { $ne: id },
         });
         if (existingSlug) {
            return res.status(400).json({ message: "Slug này đã tồn tại" });
         }

         updateData.slug = slug.trim();
      }

      if (file) {
         const oldCategory = await Category.findById(id);
         if (oldCategory?.image) {
            await deleteImageFile(oldCategory.image);
         }
         const imageName = await saveUploadedImage(file);
         updateData.image = imageName;
      }

      const category = await Category.findByIdAndUpdate(id, updateData, {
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
   } catch (error) {
      const errorMsg =
         error instanceof Error ? error.message : "Lỗi khi cập nhật danh mục";
      console.error("Error updating category:", error);
      res.status(500).json({ message: errorMsg, error });
   }
};

/**
 * DELETE /categories/:id - Xóa một danh mục
 */
export const destroy = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;

      if (!id?.trim()) {
         return res.status(400).json({ message: "ID danh mục không hợp lệ" });
      }

      const category = await Category.findByIdAndDelete(id);
      if (!category) {
         return res.status(404).json({ message: "Danh mục không tồn tại" });
      }

      if (category.image) {
         await deleteImageFile(category.image);
      }

      res.json({ message: "Xóa danh mục thành công" });
   } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ message: "Lỗi khi xóa danh mục", error });
   }
};

/**
 * DELETE /categories/bulk-delete - Xóa nhiều danh mục
 */
export const bulkDelete = async (req: Request, res: Response) => {
   try {
      const { ids } = req.body;

      if (!Array.isArray(ids) || ids.length === 0) {
         return res.status(400).json({ message: "Danh sách ID không hợp lệ" });
      }

      if (!ids.every((id) => typeof id === "string" && id.trim())) {
         return res.status(400).json({ message: "Một số ID không hợp lệ" });
      }

      // Get categories before deleting to get image filenames
      const categories = await Category.find({ _id: { $in: ids } });
      const result = await Category.deleteMany({ _id: { $in: ids } });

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
   } catch (error) {
      console.error("Error bulk deleting categories:", error);
      res.status(500).json({ message: "Lỗi khi xóa danh mục", error });
   }
};
/**
 * GET /categories/check-slug - Kiểm tra slug có tồn tại không
 */
export const checkSlug = async (req: Request, res: Response) => {
   try {
      const { slug, excludeId } = req.query;

      if (!slug || typeof slug !== "string" || !slug.trim()) {
         return res.status(400).json({ message: "Slug không hợp lệ" });
      }

      let query: any = { slug: slug.trim() };

      if (excludeId && typeof excludeId === "string") {
         query._id = { $ne: excludeId };
      }

      const category = await Category.findOne(query);

      res.json({ exists: !!category });
   } catch (error) {
      console.error("Error checking slug:", error);
      res.status(500).json({ message: "Lỗi khi kiểm tra slug", error });
   }
};
