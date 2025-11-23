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
const mongoose_1 = __importStar(require("mongoose")); // Import Types for ObjectId
// Sub-schema for Address (unchanged)
const addressSchema = new mongoose_1.Schema({
    type: { type: String, default: "home" },
    recipient_name: { type: String, required: true },
    recipient_phone: { type: String, required: true },
    address_line: { type: String, required: true },
    ward: { type: String },
    district: { type: String },
    city: { type: String, required: true },
    postal_code: { type: String, required: true },
    country: { type: String, default: "Vietnam" },
    is_default: { type: Boolean, default: false },
}, {
    _id: true, // Mongoose generates ObjectId for _id
});
// Main User schema (unchanged)
const userSchema = new mongoose_1.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: { type: String, required: true },
    full_name: { type: String },
    phone: { type: String },
    avatar_url: { type: String },
    date_of_birth: { type: Date },
    gender: { type: String, enum: ["male", "female", "other"] },
    role: {
        type: String,
        enum: ["customer", "admin", "seller"],
        default: "customer",
    },
    addresses: [addressSchema],
    created_date: { type: Date, default: Date.now },
    updated_date: { type: Date },
    last_login: { type: Date },
    is_active: { type: Boolean, default: true },
}, {
    timestamps: false, // Manual dates
});
// Pre-save for updated_date
userSchema.pre("save", function (next) {
    this.updated_date = new Date();
    next();
});
const User = mongoose_1.default.model("User", userSchema, "users");
exports.default = User;
