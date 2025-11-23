// middleware/auth.middleware.ts
import { Request, Response, NextFunction } from "express";
import User, { IUser } from "../models/user.model";
import { verify } from "../utils/jwt";

// Extend Express Request type
declare module "express-serve-static-core" {
   interface Request {
      user?: IUser;
   }
}

/**
 * Authentication Middleware (Optional)
 * Allows both authenticated and guest users
 * Sets req.user if token is valid, otherwise leaves it undefined
 */
export const authMiddleware = async (
   req: Request,
   res: Response,
   next: NextFunction
): Promise<void> => {
   try {
      const authHeader = req.headers.authorization;

      // If no token, continue as guest
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
         return next();
      }

      const token = authHeader.split(" ")[1];

      // Verify token
      const payload = verify(
         token,
         process.env.JWT_SECRET || "your-jwt-secret"
      );

      // Fetch user without password
      const user = await User.findById(payload.id).select("-password");

      if (!user) {
         // Invalid token but continue as guest
         console.warn("Token valid but user not found:", payload.id);
         return next();
      }
      req.user = user;
      next();
   } catch (error: any) {
      // Log error but continue as guest (don't block request)
      console.error("Auth error:", error.message);
      next();
   }
};

/**
 * Require Authentication Middleware
 * BLOCKS request if user is not authenticated
 */
export const requireAuth = async (
   req: Request,
   res: Response,
   next: NextFunction
): Promise<void> => {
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
      const payload = verify(
         token,
         process.env.JWT_SECRET || "your-jwt-secret"
      );

      // Fetch user
      const user = await User.findById(payload.id).select("-password");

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
   } catch (error: any) {
      console.error("Auth error:", error.message);
      res.status(401).json({
         status: "error",
         message: "Xác thực thất bại - Token không hợp lệ hoặc đã hết hạn",
      });
   }
};

/**
 * Admin Authorization Middleware
 * Must be used AFTER requireAuth
 * Checks if authenticated user has admin role
 */
export const isAdmin = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   const authHeader = req.headers.authorization;

   // If no token, continue as guest
   if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
   }

   const token = authHeader.split(" ")[1];

   // Verify token
   const payload = verify(token, process.env.JWT_SECRET || "your-jwt-secret");

   // Fetch user without password
   const user = await User.findById(payload.id).select("-password");

   if (!user) {
      // Invalid token but continue as guest
      console.warn("Token valid but user not found:", payload.id);
      return next();
   }

   if (user.role !== "admin") {
      res.status(403).json({
         status: "error",
         message:
            "Bạn không có quyền truy cập. Chỉ admin mới có thể thực hiện thao tác này.",
      });
      return;
   }

   next();
};

/**
 * Combined middleware: Require Auth + Admin
 * Shorthand for using both requireAuth and isAdmin
 */
export const requireAdmin = [requireAuth, isAdmin];
export default authMiddleware;
