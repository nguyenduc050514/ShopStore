"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginAuthMe = exports.loginUser = exports.logout = exports.getCurrentUser = exports.facebookCallback = exports.googleCallback = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const jwt_1 = require("../utils/jwt");
const user_model_1 = __importDefault(require("../models/user.model"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const googleCallback = (req, res) => {
    const user = req.user;
    const token = jsonwebtoken_1.default.sign({
        id: user.id,
        email: user.emails?.[0]?.value,
        name: user.displayName,
        photo: user.photos?.[0]?.value,
    }, process.env.JWT_SECRET || "your-jwt-secret", { expiresIn: "7d" });
    res.redirect(`http://localhost:5173/#token=${token}`);
};
exports.googleCallback = googleCallback;
const facebookCallback = (req, res) => {
    const user = req.user;
    const token = jsonwebtoken_1.default.sign({
        id: user.id,
        email: user.emails?.[0]?.value,
        name: user.displayName,
        photo: user.photos?.[0]?.value,
    }, process.env.JWT_SECRET || "your-jwt-secret", { expiresIn: "7d" });
    // Dùng # giống Google để token không bị log
    res.redirect(`http://localhost:5173/#token=${token}`);
};
exports.facebookCallback = facebookCallback;
const getCurrentUser = (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res
            .status(401)
            .json({ success: false, message: "Chưa đăng nhập" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "your-jwt-secret");
        res.json({ success: true, user: decoded });
    }
    catch (error) {
        res.status(401).json({ success: false, message: "Token không hợp lệ" });
    }
};
exports.getCurrentUser = getCurrentUser;
const logout = (req, res) => {
    req.logout(() => {
        res.json({ success: true, message: "Đã đăng xuất" });
    });
};
exports.logout = logout;
// [POST] /api/v1/login
const loginUser = async (req, res) => {
    if (!jwt_1.jwtSecret) {
        throw new Error("JWT_SECRET is not defined in environment variables!");
    }
    if (!req.body.userLogin || !req.body.password) {
        res.status(400).json({
            status: "error",
            message: "Username or password không được để trống !",
        });
        return;
    }
    const user = await user_model_1.default.findOne({
        $or: [{ username: req.body.userLogin }, { email: req.body.userLogin }],
    }).lean();
    if (!user) {
        res.status(404).json({
            status: "error",
            message: "không tìm thấy thông tin người dùng!",
        });
        return;
    }
    const isMatchPassword = await bcrypt_1.default.compare(req.body.password, user.password);
    if (!isMatchPassword) {
        res.status(401).json({
            status: "error",
            message: "Mật khẩu hoặc tài khoản không đúng vui lòng nhập lại!",
        });
        return;
    }
    // generate token
    const token = (0, jwt_1.sign)({ id: user._id.toString(), email: user.email }, jwt_1.jwtSecret);
    res.json({
        status: "success",
        message: "Đăng nhập thành công",
        token,
        user: {
            id: user._id,
            username: user.username,
            role: user.role,
        },
    });
};
exports.loginUser = loginUser;
// [GET] api/v1/auth/me
const loginAuthMe = async (req, res) => {
    const token = req.headers.authorization?.slice(7);
    if (!token) {
        res.status(401).json({
            message: "Unauthorized",
        });
        return;
    }
    const payload = (0, jwt_1.verify)(token, jwt_1.jwtSecret);
    const user = await user_model_1.default.findOne({
        $or: [{ username: payload?.username }, { email: payload?.email }],
    });
    if (!user) {
        res.status(404).json({
            status: "error",
            message: "Không tìm thấy username or email",
        });
        return;
    }
    res.json(user);
};
exports.loginAuthMe = loginAuthMe;
