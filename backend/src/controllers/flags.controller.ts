import { Request, Response } from "express";
import { Flag } from "../models/product.model";

export const index = async (req: Request, res: Response) => {
   try {
      const flags = await Flag.find();
      res.json(flags);
   } catch (error) {
      console.error("Error fetching flags:", error);
      res.status(500).json({
         message: "Lỗi khi lấy danh sách thuộc tính",
         error,
      });
   }
};
