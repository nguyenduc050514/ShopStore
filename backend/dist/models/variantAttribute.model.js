"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VariantAttribute = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const variantAttributeSchema = new mongoose_1.default.Schema({
    attribute_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: true,
        ref: "Attribute",
    },
    value: { type: String, required: true },
    variant_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: true,
        ref: "Variant",
    },
});
exports.VariantAttribute = mongoose_1.default.model("VariantAttribute", variantAttributeSchema, "variant_attribute");
