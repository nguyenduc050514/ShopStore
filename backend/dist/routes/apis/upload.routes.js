"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const uploadRouter = express_1.default.Router();
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path_1.default.resolve(__dirname, "../../../../frontend/public/uploads/images");
        console.log("Upload dir path:", uploadDir); // Debug: In ra console để kiểm tra đường dẫn
        if (!fs_1.default.existsSync(uploadDir)) {
            fs_1.default.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path_1.default.extname(file.originalname));
    },
});
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path_1.default.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
        cb(null, true);
    }
    else {
        cb(new Error("Chỉ chấp nhận file ảnh!"));
    }
};
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter,
});
uploadRouter.post("/", upload.array("images", 10), (req, res) => {
    try {
        const files = req.files;
        if (!files || files.length === 0) {
            return res.status(400).json({
                status: "error",
                message: "Không có file nào được upload",
            });
        }
        // Trả về relative URL để frontend resolve tự động
        const urls = files.map((file) => `/uploads/images/${file.filename}` // Relative path: /uploads/images/filename
        );
        if (files.length === 1) {
            res.json({
                status: "success",
                url: urls[0],
                data: {
                    url: urls[0],
                    filename: files[0].filename,
                    size: files[0].size,
                },
            });
        }
        else {
            res.json({
                status: "success",
                urls,
                data: files.map((file, index) => ({
                    url: urls[index],
                    filename: file.filename,
                    size: file.size,
                })),
            });
        }
    }
    catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message,
        });
    }
});
exports.default = uploadRouter;
