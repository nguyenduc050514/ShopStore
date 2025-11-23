import express, { Request, Response } from "express";
import multer, { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";

const uploadRouter = express.Router();

const storage = multer.diskStorage({
   destination: (req, file, cb) => {
      const uploadDir = path.resolve(
         __dirname,
         "../../../../frontend/public/uploads/images"
      );
      console.log("Upload dir path:", uploadDir); // Debug: In ra console để kiểm tra đường dẫn
      if (!fs.existsSync(uploadDir)) {
         fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
   },
   filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
   },
});
const fileFilter = (
   req: Request,
   file: Express.Multer.File,
   cb: FileFilterCallback
) => {
   const allowedTypes = /jpeg|jpg|png|gif|webp/;
   const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
   );
   const mimetype = allowedTypes.test(file.mimetype);

   if (mimetype && extname) {
      cb(null, true);
   } else {
      cb(new Error("Chỉ chấp nhận file ảnh!"));
   }
};

const upload = multer({
   storage,
   limits: { fileSize: 5 * 1024 * 1024 },
   fileFilter,
});

uploadRouter.post(
   "/",
   upload.array("images", 10),
   (req: Request, res: Response) => {
      try {
         const files = req.files as Express.Multer.File[];

         if (!files || files.length === 0) {
            return res.status(400).json({
               status: "error",
               message: "Không có file nào được upload",
            });
         }

         // Trả về relative URL để frontend resolve tự động
         const urls = files.map(
            (file) => `/uploads/images/${file.filename}` // Relative path: /uploads/images/filename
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
         } else {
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
      } catch (error: any) {
         res.status(500).json({
            status: "error",
            message: error.message,
         });
      }
   }
);

export default uploadRouter;
