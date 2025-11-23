import mongoose, { Document } from "mongoose";

export interface ICategory extends Document {
   name: string;
   slug: string;
   description?: string;
   image?: string;
   parent_id?: mongoose.Types.ObjectId;
   sort_order?: number;
   is_active: boolean;
   createdAt?: Date;
   updatedAt?: Date;
}

export interface ICategoryHome extends Document {
   _id: unknown;
   name: string;
   image: string;
   slug: string;
}

const categorySchema = new mongoose.Schema<ICategory>(
   {
      name: { type: String, required: true },
      slug: { type: String, required: true, unique: true },
      description: { type: String },
      image: { type: String },
      parent_id: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
      sort_order: { type: Number, default: 0 },
      is_active: { type: Boolean, default: true },
   },
   { timestamps: true }
);

export const Category = mongoose.model<ICategory>(
   "Category",
   categorySchema,
   "categories"
);
