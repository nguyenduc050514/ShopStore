import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { sign, verify, jwtSecret } from "../utils/jwt";
import User from "../models/user.model";
import bcrypt from "bcrypt";
export const googleCallback = (req: Request, res: Response) => {
   const user = req.user as any;
   const token = jwt.sign(
      {
         id: user.id,
         email: user.emails?.[0]?.value,
         name: user.displayName,
         photo: user.photos?.[0]?.value,
      },
      process.env.JWT_SECRET || "your-jwt-secret",
      { expiresIn: "7d" }
   );
   res.redirect(`http://localhost:5173/#token=${token}`);
};

export const facebookCallback = (req: Request, res: Response) => {
   const user = req.user as any;

   const token = jwt.sign(
      {
         id: user.id,
         email: user.emails?.[0]?.value,
         name: user.displayName,
         photo: user.photos?.[0]?.value,
      },
      process.env.JWT_SECRET || "your-jwt-secret",
      { expiresIn: "7d" }
   );

   // Dùng # giống Google để token không bị log
   res.redirect(`http://localhost:5173/#token=${token}`);
};

export const getCurrentUser = (req: Request, res: Response) => {
   const authHeader = req.headers.authorization;

   if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
         .status(401)
         .json({ success: false, message: "Chưa đăng nhập" });
   }
   const token = authHeader.split(" ")[1];
   try {
      const decoded = jwt.verify(
         token,
         process.env.JWT_SECRET || "your-jwt-secret"
      );
      res.json({ success: true, user: decoded });
   } catch (error) {
      res.status(401).json({ success: false, message: "Token không hợp lệ" });
   }
};

export const logout = (req: Request, res: Response) => {
   req.logout(() => {
      res.json({ success: true, message: "Đã đăng xuất" });
   });
};

// [POST] /api/v1/login
const loginUser = async (req: Request, res: Response): Promise<void> => {
   if (!jwtSecret) {
      throw new Error("JWT_SECRET is not defined in environment variables!");
   }
   if (!req.body.userLogin || !req.body.password) {
      res.status(400).json({
         status: "error",
         message: "Username or password không được để trống !",
      });
      return;
   }

   const user = await User.findOne({
      $or: [{ username: req.body.userLogin }, { email: req.body.userLogin }],
   }).lean();
   if (!user) {
      res.status(404).json({
         status: "error",
         message: "không tìm thấy thông tin người dùng!",
      });
      return;
   }

   const isMatchPassword = await bcrypt.compare(
      req.body.password,
      user.password
   );

   if (!isMatchPassword) {
      res.status(401).json({
         status: "error",
         message: "Mật khẩu hoặc tài khoản không đúng vui lòng nhập lại!",
      });
      return;
   }

   // generate token
   const token = sign(
      { id: user._id.toString(), email: user.email },
      jwtSecret
   );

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

// [GET] api/v1/auth/me
const loginAuthMe = async (req: Request, res: Response): Promise<void> => {
   const token = req.headers.authorization?.slice(7);
   if (!token) {
      res.status(401).json({
         message: "Unauthorized",
      });
      return;
   }
   const payload = verify(token, jwtSecret);
   const user = await User.findOne({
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

export { loginUser, loginAuthMe };
