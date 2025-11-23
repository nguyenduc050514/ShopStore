"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Flag = exports.AttributeValue = exports.Attribute = exports.Product = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const attribute_model_1 = require("./attribute.model");
Object.defineProperty(exports, "Attribute", { enumerable: true, get: function () { return attribute_model_1.Attribute; } });
Object.defineProperty(exports, "AttributeValue", { enumerable: true, get: function () { return attribute_model_1.AttributeValue; } });
const gallerySchema = new mongoose_1.default.Schema({
    url: { type: String, required: true },
    sort_order: { type: Number, required: true },
    is_active: { type: Boolean, required: true },
}, { _id: false });
const variantSchema = new mongoose_1.default.Schema({
    name: { type: String, required: true },
    sku: { type: String, required: true },
    price: { type: Number, required: true },
    sale_price: { type: Number, required: true },
    currency: { type: String, required: true, default: "USD" },
    stock: { type: Number, required: true },
    attributes: [attribute_model_1.AttributeSchema],
    gallery: [gallerySchema],
}, { _id: false });
const metricSchema = new mongoose_1.default.Schema({
    views: { type: Number, default: 0 },
    sold_count: { type: Number, default: 0 },
    rating_avg: { type: Number, default: 0 },
    rating_count: { type: Number, default: 0 },
}, { _id: false });
const flagSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    slug: { type: String, required: true },
    icon: String,
    color: String,
    is_active: { type: Boolean, default: true },
}, { timestamps: true });
const Flag = mongoose_1.default.model("Flag", flagSchema, "flags");
exports.Flag = Flag;
const productFlagSchema = new mongoose_1.Schema({
    _id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Flag",
        required: true,
    },
}, {
    _id: false,
    toJSON: {
        transform: (_, ret) => {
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
});
const productSchema = new mongoose_1.default.Schema({
    name: { type: String, required: true },
    category_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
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
const Product = mongoose_1.default.model("Product", productSchema, "products");
exports.Product = Product;
