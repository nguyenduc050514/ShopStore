// models/CartItem.ts
import mongoose, { Schema, Document } from "mongoose";

export interface ICartItem extends Document {
   userId: mongoose.Types.ObjectId;
   productId: string;
   sku: string;
   name: string;
   image: string;
   variantName: string;
   price: number;
   originalPrice?: number;
   qty: number;
   attributes: Array<{
      name: string;
      value: string;
      slug: string;
      slug_value: string;
   }>;
   stock: number;
   variants?: any[]; // Mixed cho variants
   createdAt: Date;
   updatedAt: Date;
}

const cartItemSchema: Schema = new Schema(
   {
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      productId: { type: String, required: true },
      sku: { type: String, required: true },
      name: { type: String, required: true },
      image: { type: String },
      variantName: { type: String, required: true },
      price: { type: Number, required: true },
      originalPrice: { type: Number },
      qty: { type: Number, default: 1, min: 1 },
      attributes: [
         {
            name: { type: String },
            value: { type: String },
            slug: { type: String },
            slug_value: { type: String },
         },
      ],
      stock: { type: Number, default: 0 },
      variants: [Schema.Types.Mixed], // Optional
   },
   {
      timestamps: true,
   }
);

// Index cho query nhanh
cartItemSchema.index({ userId: 1, sku: 1 });

export default mongoose.model<ICartItem>(
   "CartItem",
   cartItemSchema,
   "cart_items"
);
