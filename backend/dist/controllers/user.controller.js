"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivateUser = exports.updateUserRole = exports.getUserById = exports.updateUserAddress = exports.createNewUser = exports.userController = void 0;
const user_model_1 = __importDefault(require("../models/user.model"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const mongoose_1 = __importDefault(require("mongoose"));
// [GET] /api/v1/users - Lấy danh sách users với pagination, search, sort
const userController = async (req, res) => {
    try {
        const { page = "1", limit = "10", search = "", sort = "-created_date", } = req.query;
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
        const skip = (pageNum - 1) * limitNum;
        const filter = {};
        if (search) {
            filter.$or = [
                { username: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { full_name: { $regex: search, $options: "i" } },
            ];
        }
        const users = await user_model_1.default.find(filter)
            .select("-password")
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .lean()
            .exec();
        const total = await user_model_1.default.countDocuments(filter);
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
    }
    catch (error) {
        res.status(500).json({
            type: "Error",
            message: error.message,
        });
    }
};
exports.userController = userController;
// [POST] /api/v1/users - Tạo user mới
const createNewUser = async (req, res) => {
    try {
        const exitsEmail = await user_model_1.default.findOne({
            email: req.body.email,
            is_active: true,
        });
        const exitsUser = await user_model_1.default.findOne({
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
        const salt = await bcrypt_1.default.genSalt(10);
        const hashedPassword = await bcrypt_1.default.hash(req.body.password, salt);
        const user = new user_model_1.default({
            email: req.body.email,
            username: req.body.username,
            password: hashedPassword,
        });
        await user.save();
        res.status(201).json({
            status: "Success",
            message: "Đăng ký user thành công",
        });
    }
    catch (error) {
        res.status(500).json({
            type: "Error",
            message: error.message,
        });
    }
};
exports.createNewUser = createNewUser;
// [GET] /api/v1/users/:id - Lấy chi tiết user theo ID
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                type: "Error",
                message: "User ID không hợp lệ",
            });
            return;
        }
        const user = await user_model_1.default.findById(id).select("-password");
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
    }
    catch (error) {
        res.status(500).json({
            type: "Error",
            message: error.message,
        });
    }
};
exports.getUserById = getUserById;
// [PATCH] /api/v1/users/:id/address - Cập nhật hoặc thêm địa chỉ user
const updateUserAddress = async (req, res) => {
    try {
        const userId = req.params.id;
        if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
            res.status(400).json({ error: "User ID không hợp lệ" });
            return;
        }
        const { address } = req.body;
        if (!address ||
            !address.recipient_name ||
            !address.address_line ||
            !address.city ||
            !address.postal_code) {
            res.status(400).json({
                error: "Thông tin địa chỉ bắt buộc (recipient_name, address_line, city, postal_code)",
            });
            return;
        }
        const userIdObj = new mongoose_1.default.Types.ObjectId(userId);
        const user = await user_model_1.default.findById(userIdObj);
        if (!user) {
            res.status(404).json({ error: "User không tồn tại" });
            return;
        }
        // Cập nhật địa chỉ có sẵn
        if (address._id) {
            const result = await user_model_1.default.updateOne({ _id: userIdObj, "addresses._id": address._id }, { $set: { "addresses.$": address } });
            if (result.matchedCount === 0) {
                res.status(404).json({ error: "Địa chỉ không tồn tại" });
                return;
            }
        }
        else {
            // Thêm địa chỉ mới
            const newAddress = {
                ...address,
                _id: new mongoose_1.default.Types.ObjectId(),
                is_default: address.is_default || false,
            };
            const result = await user_model_1.default.updateOne({ _id: userIdObj }, { $push: { addresses: newAddress } });
            if (result.matchedCount === 0) {
                res.status(404).json({ error: "Lỗi thêm địa chỉ" });
                return;
            }
        }
        const updatedUser = await user_model_1.default.findById(userIdObj).select("addresses full_name phone email");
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
    }
    catch (error) {
        res.status(500).json({ error: error.message || "Lỗi server" });
    }
};
exports.updateUserAddress = updateUserAddress;
// [PATCH] /api/v1/users/:id/role - Đổi role user
const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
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
        const user = await user_model_1.default.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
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
    }
    catch (error) {
        res.status(500).json({
            type: "Error",
            message: error.message,
        });
    }
};
exports.updateUserRole = updateUserRole;
// [PATCH] /api/v1/users/:id/deactivate - Vô hiệu hóa user
const deactivateUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                type: "Error",
                message: "User ID không hợp lệ",
            });
            return;
        }
        const user = await user_model_1.default.findByIdAndUpdate(id, { is_active: false }, { new: true }).select("-password");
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
    }
    catch (error) {
        res.status(500).json({
            type: "Error",
            message: error.message,
        });
    }
};
exports.deactivateUser = deactivateUser;
