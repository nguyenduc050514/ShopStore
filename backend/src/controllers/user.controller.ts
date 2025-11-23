import { Request, Response } from "express";
import User, { IAddress, IUser } from "../models/user.model";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

type ApiResponse = {
   type: "Error" | "Success";
   message: string;
   data?: any;
};

// [GET] /api/v1/users - Lấy danh sách users với pagination, search, sort
const userController = async (req: Request, res: Response): Promise<void> => {
   try {
      const {
         page = "1",
         limit = "10",
         search = "",
         sort = "-created_date",
      } = req.query;

      const pageNum = Math.max(1, parseInt(page as string) || 1);
      const limitNum = Math.max(
         1,
         Math.min(100, parseInt(limit as string) || 10)
      );
      const skip = (pageNum - 1) * limitNum;

      const filter: any = {};

      if (search) {
         filter.$or = [
            { username: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { full_name: { $regex: search, $options: "i" } },
         ];
      }

      const users = await User.find(filter)
         .select("-password")
         .sort(sort as string)
         .skip(skip)
         .limit(limitNum)
         .lean()
         .exec();

      const total = await User.countDocuments(filter);

      res.status(200).json({
         success: true,
         data: users,
         pagination: {
            current_page: pageNum,
            limit: limitNum,
            total,
            total_pages: Math.ceil(total / limitNum),
         },
      });
   } catch (error) {
      res.status(500).json({
         type: "Error",
         message: (error as Error).message,
      } as ApiResponse);
   }
};

// [POST] /api/v1/users - Tạo user mới
const createNewUser = async (req: Request, res: Response): Promise<void> => {
   try {
      const exitsEmail = await User.findOne({
         email: req.body.email,
         is_active: true,
      });

      const exitsUser = await User.findOne({
         username: req.body.username,
         is_active: true,
      });

      if (exitsEmail || exitsUser) {
         res.status(400).json({
            status: "Error",
            message: "User với email hoặc username này đã tồn tại",
         });
         return;
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(req.body.password, salt);

      const user = new User({
         email: req.body.email,
         username: req.body.username,
         password: hashedPassword,
      });

      await user.save();

      res.status(201).json({
         status: "Success",
         message: "Đăng ký user thành công",
      });
   } catch (error) {
      res.status(500).json({
         type: "Error",
         message: (error as Error).message,
      } as ApiResponse);
   }
};

// [GET] /api/v1/users/:id - Lấy chi tiết user theo ID
const getUserById = async (req: Request, res: Response): Promise<void> => {
   try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
         res.status(400).json({
            type: "Error",
            message: "User ID không hợp lệ",
         });
         return;
      }

      const user = await User.findById(id).select("-password");

      if (!user) {
         res.status(404).json({
            type: "Error",
            message: "User không tìm thấy",
         });
         return;
      }

      res.status(200).json({
         success: true,
         user,
      });
   } catch (error) {
      res.status(500).json({
         type: "Error",
         message: (error as Error).message,
      } as ApiResponse);
   }
};

// [PATCH] /api/v1/users/:id/address - Cập nhật hoặc thêm địa chỉ user
const updateUserAddress = async (
   req: Request,
   res: Response
): Promise<void> => {
   try {
      const userId = req.params.id;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
         res.status(400).json({ error: "User ID không hợp lệ" });
         return;
      }

      const { address } = req.body as { address: Partial<IAddress> };

      if (
         !address ||
         !address.recipient_name ||
         !address.address_line ||
         !address.city ||
         !address.postal_code
      ) {
         res.status(400).json({
            error: "Thông tin địa chỉ bắt buộc (recipient_name, address_line, city, postal_code)",
         });
         return;
      }

      const userIdObj = new mongoose.Types.ObjectId(userId);
      const user = await User.findById(userIdObj);

      if (!user) {
         res.status(404).json({ error: "User không tồn tại" });
         return;
      }

      // Cập nhật địa chỉ có sẵn
      if (address._id) {
         const result = await User.updateOne(
            { _id: userIdObj, "addresses._id": address._id },
            { $set: { "addresses.$": address as IAddress } }
         );

         if (result.matchedCount === 0) {
            res.status(404).json({ error: "Địa chỉ không tồn tại" });
            return;
         }
      } else {
         // Thêm địa chỉ mới
         const newAddress: IAddress = {
            ...address,
            _id: new mongoose.Types.ObjectId(),
            is_default: address.is_default || false,
         };

         const result = await User.updateOne(
            { _id: userIdObj },
            { $push: { addresses: newAddress } }
         );

         if (result.matchedCount === 0) {
            res.status(404).json({ error: "Lỗi thêm địa chỉ" });
            return;
         }
      }

      const updatedUser = await User.findById(userIdObj).select(
         "addresses full_name phone email"
      );

      res.json({
         success: true,
         message: "Địa chỉ đã được thêm/cập nhật",
         user: {
            id: updatedUser?._id,
            full_name: updatedUser?.full_name,
            phone: updatedUser?.phone,
            email: updatedUser?.email,
            addresses: updatedUser?.addresses,
         },
      });
   } catch (error: any) {
      res.status(500).json({ error: error.message || "Lỗi server" });
   }
};

// [PATCH] /api/v1/users/:id/role - Đổi role user
const updateUserRole = async (req: Request, res: Response): Promise<void> => {
   try {
      const { id } = req.params;
      const { role } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
         res.status(400).json({
            type: "Error",
            message: "User ID không hợp lệ",
         });
         return;
      }

      if (!["admin", "customer"].includes(role)) {
         res.status(400).json({
            type: "Error",
            message: "Role không hợp lệ. Chỉ có 'admin' hoặc 'customer'",
         });
         return;
      }

      const user = await User.findByIdAndUpdate(
         id,
         { role },
         { new: true }
      ).select("-password");

      if (!user) {
         res.status(404).json({
            type: "Error",
            message: "User không tìm thấy",
         });
         return;
      }

      res.status(200).json({
         success: true,
         message: "Cập nhật role thành công",
         user,
      });
   } catch (error) {
      res.status(500).json({
         type: "Error",
         message: (error as Error).message,
      } as ApiResponse);
   }
};

// [PATCH] /api/v1/users/:id/deactivate - Vô hiệu hóa user
const deactivateUser = async (req: Request, res: Response): Promise<void> => {
   try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
         res.status(400).json({
            type: "Error",
            message: "User ID không hợp lệ",
         });
         return;
      }

      const user = await User.findByIdAndUpdate(
         id,
         { is_active: false },
         { new: true }
      ).select("-password");

      if (!user) {
         res.status(404).json({
            type: "Error",
            message: "User không tìm thấy",
         });
         return;
      }

      res.status(200).json({
         success: true,
         message: "Vô hiệu hóa user thành công",
         user,
      });
   } catch (error) {
      res.status(500).json({
         type: "Error",
         message: (error as Error).message,
      } as ApiResponse);
   }
};

export {
   userController,
   createNewUser,
   updateUserAddress,
   getUserById,
   updateUserRole,
   deactivateUser,
};
