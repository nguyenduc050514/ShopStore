import { Request, Response } from "express";
import { AttributeValue } from "../models/attribute.model";

export const index = async (req: Request, res: Response) => {
   try {
      const attributes = await AttributeValue.find();
      res.json(attributes);
   } catch (error) {
      console.error("Error fetching attributes:", error);
      res.status(500).json({
         message: "Lỗi khi lấy danh sách thuộc tính",
         error,
      });
   }
};
