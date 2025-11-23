"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductFlags = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const productFlagsSchema = new mongoose_1.default.Schema({
    product_id: { type: String, required: true, ref: "Product" },
    is_organic: { type: Boolean, default: false },
    is_cold_sale: { type: Boolean, default: false },
    gluten_free: { type: Boolean, default: false },
});
exports.ProductFlags = mongoose_1.default.model("ProductFlags", productFlagsSchema, "product_flags");
