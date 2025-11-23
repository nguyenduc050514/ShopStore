"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductGallery = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const productGallerySchema = new mongoose_1.default.Schema({
    product_id: { type: String, required: true, ref: "Product" },
    image_url: { type: String, required: true },
    sort_order: { type: Number, required: true },
});
exports.ProductGallery = mongoose_1.default.model("ProductGallery", productGallerySchema, "product_gallery");
