import mongoose, { Schema, Document, Types } from "mongoose";
import {
   Attribute,
   AttributeSchema,
   AttributeValue,
   type IAttribute,
} from "./attribute.model";
interface IGallery {
   url: string;
   sort_order: number;
   is_active: boolean;
}

const gallerySchema = new mongoose.Schema<IGallery>(
   {
      url: { type: String, required: true },
      sort_order: { type: Number, required: true },
      is_active: { type: Boolean, required: true },
   },
   { _id: false }
);

interface IVariants {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   currency: "USD" | "VND";
   stock: number;
   attributes: IAttribute[];
   gallery: IGallery[];
}

const variantSchema = new mongoose.Schema<IVariants>(
   {
      name: { type: String, required: true },
      sku: { type: String, required: true },
      price: { type: Number, required: true },
      sale_price: { type: Number, required: true },
      currency: { type: String, required: true, default: "USD" },
      stock: { type: Number, required: true },
      attributes: [AttributeSchema],
      gallery: [gallerySchema],
   },
   { _id: false }
);

interface IMetrics {
   views?: number;
   sold_count?: number;
   rating_avg?: number;
   rating_count?: number;
}

const metricSchema = new mongoose.Schema<IMetrics>(
   {
      views: { type: Number, default: 0 },
      sold_count: { type: Number, default: 0 },
      rating_avg: { type: Number, default: 0 },
      rating_count: { type: Number, default: 0 },
   },
   { _id: false }
);

export interface IFlag {
   _id: Types.ObjectId;
   name: string;
   slug: string;
   icon?: string;
   color?: string;
   is_active: boolean;
}

const flagSchema = new Schema<IFlag>(
   {
      name: { type: String, required: true },
      slug: { type: String, required: true },
      icon: String,
      color: String,
      is_active: { type: Boolean, default: true },
   },
   { timestamps: true }
);

const Flag = mongoose.model<IFlag>("Flag", flagSchema, "flags");

interface IProductFlag {
   _id: Types.ObjectId;
}

const productFlagSchema = new Schema<IProductFlag>(
   {
      _id: {
         type: Schema.Types.ObjectId,
         ref: "Flag",
         required: true,
      },
   },
   {
      _id: false,
      toJSON: {
         transform: (_, ret: any) => {
            if (ret._id && typeof ret._id === "object" && ret._id.name) {
               return {
                  name: ret._id.name,
                  slug: ret._id.slug,
                  icon: ret._id.icon,
                  color: ret._id.color,
                  is_active: ret._id.is_active,
               };
            }
            return ret;
         },
      },
   }
);

interface IProduct {
   name: string;
   category_id: mongoose.Types.ObjectId;
   slug: string;
   description: string;
   status: "published" | "draft";
   deleted: boolean;
   image: string;
   metrics: IMetrics;
   variants: IVariants[];
   flags: IProductFlag[];
}

const productSchema = new mongoose.Schema<IProduct>({
   name: { type: String, required: true },
   category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
   },
   slug: { type: String, required: true },
   description: { type: String, required: true },
   status: { type: String, required: true, default: "published" },
   deleted: { type: Boolean, required: true, default: false },
   image: { type: String, required: true },
   metrics: metricSchema,
   variants: [variantSchema],
   flags: [productFlagSchema],
});

const Product = mongoose.model<IProduct>("Product", productSchema, "products");
export { Product, Attribute, AttributeValue, Flag };
