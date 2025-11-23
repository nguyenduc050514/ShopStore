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
exports.AttributeSchema = exports.AttributeValue = exports.Attribute = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const AttributeValueSchema = new mongoose_1.Schema({
    value: { type: String, required: true },
    slug: { type: String, required: true },
}, { collection: "attribute_values" });
const AttributeSchema = new mongoose_1.Schema({
    attribute_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Attribute",
        required: true,
    },
    value_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "AttributeValue",
        required: true,
    },
}, {
    _id: false,
    toJSON: {
        transform: (_, ret) => {
            if (ret.attribute_id && ret.value_id) {
                return {
                    name: ret.attribute_id.name,
                    slug: ret.attribute_id.slug,
                    value: ret.value_id.value,
                    slug_value: ret.value_id.slug,
                };
            }
            return ret;
        },
    },
});
exports.AttributeSchema = AttributeSchema;
const AttributeValue = mongoose_1.default.model("AttributeValue", AttributeValueSchema);
exports.AttributeValue = AttributeValue;
const Attribute = mongoose_1.default.model("Attribute", AttributeSchema, "attributes");
exports.Attribute = Attribute;
