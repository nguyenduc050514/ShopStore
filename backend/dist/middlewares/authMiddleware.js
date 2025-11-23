"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = exports.isAdmin = exports.requireAuth = exports.authMiddleware = void 0;
const user_model_1 = __importDefault(require("../models/user.model"));
const jwt_1 = require("../utils/jwt");
/**
 * Authentication Middleware (Optional)
 * Allows both authenticated and guest users
 * Sets req.user if token is valid, otherwise leaves it undefined
 */
const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        // If no token, continue as guest
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return next();
        }
        const token = authHeader.split(" ")[1];
        // Verify token
        const payload = (0, jwt_1.verify)(token, process.env.JWT_SECRET || "your-jwt-secret");
        // Fetch user without password
        const user = await user_model_1.default.findById(payload.id).select("-password");
        if (!user) {
            // Invalid token but continue as guest
            console.warn("Token valid but user not found:", payload.id);
            return next();
        }
        req.user = user;
        next();
    }
    catch (error) {
        // Log error but continue as guest (don't block request)
        console.error("Auth error:", error.message);
        next();
    }
};
exports.authMiddleware = authMiddleware;
/**
 * Require Authentication Middleware
 * BLOCKS request if user is not authenticated
 */
const requireAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                status: "error",
                message: "Vui lòng đăng nhập để tiếp tục",
            });
            return;
        }
        const token = authHeader.split(" ")[1];
        // Verify token
        const payload = (0, jwt_1.verify)(token, process.env.JWT_SECRET || "your-jwt-secret");
        // Fetch user
        const user = await user_model_1.default.findById(payload.id).select("-password");
        if (!user) {
            res.status(401).json({
                status: "error",
                message: "Token không hợp lệ - Người dùng không tồn tại",
            });
            return;
        }
        // Attach user to request
        req.user = user;
        next();
    }
    catch (error) {
        console.error("Auth error:", error.message);
        res.status(401).json({
            status: "error",
            message: "Xác thực thất bại - Token không hợp lệ hoặc đã hết hạn",
        });
    }
};
exports.requireAuth = requireAuth;
/**
 * Admin Authorization Middleware
 * Must be used AFTER requireAuth
 * Checks if authenticated user has admin role
 */
const isAdmin = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    // If no token, continue as guest
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next();
    }
    const token = authHeader.split(" ")[1];
    // Verify token
    const payload = (0, jwt_1.verify)(token, process.env.JWT_SECRET || "your-jwt-secret");
    // Fetch user without password
    const user = await user_model_1.default.findById(payload.id).select("-password");
    if (!user) {
        // Invalid token but continue as guest
        console.warn("Token valid but user not found:", payload.id);
        return next();
    }
    if (user.role !== "admin") {
        res.status(403).json({
            status: "error",
            message: "Bạn không có quyền truy cập. Chỉ admin mới có thể thực hiện thao tác này.",
        });
        return;
    }
    next();
};
exports.isAdmin = isAdmin;
/**
 * Combined middleware: Require Auth + Admin
 * Shorthand for using both requireAuth and isAdmin
 */
exports.requireAdmin = [exports.requireAuth, exports.isAdmin];
exports.default = exports.authMiddleware;
