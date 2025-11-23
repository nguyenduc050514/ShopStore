"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Variant = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const variantSchema = new mongoose_1.default.Schema({
    product_id: { type: String, required: true, ref: "Product" },
    sku: { type: String, required: true },
    current_price: { type: Number, required: true },
    original_price: { type: Number, required: true },
    currency: { type: String, required: true, default: "USD" },
    discount_percentage: { type: Number, default: 0 },
    image: { type: String },
    stock: { type: Number, required: true },
});
exports.Variant = mongoose_1.default.model("Variant", variantSchema, "variants");
