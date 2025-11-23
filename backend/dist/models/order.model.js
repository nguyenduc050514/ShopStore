"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
// Sub-schema cho BillingInfo (tương tự addressSchema trong User)
const billingInfoSchema = new mongoose_1.default.Schema({
    recipient_name: { type: String, required: true },
    recipient_phone: {
        type: String,
        required: true,
        match: [/^\d{10,11}$/, "Số điện thoại phải là 10-11 chữ số"],
    },
    address_line: { type: String, required: true },
    ward: { type: String }, // Optional
    district: { type: String }, // Optional
    city: { type: String, required: true },
    postal_code: {
        type: String,
        required: true,
        match: [/^\d{5,6}$/, "Mã bưu điện phải là 5-6 chữ số"],
    },
    country: { type: String, required: true, default: "Vietnam" },
}, { _id: false } // Không tạo _id cho sub-object
);
// Sub-schema cho TimelineEvent
const timelineSchema = new mongoose_1.default.Schema({
    status: {
        type: String,
        required: true,
        enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
    },
    timestamp: { type: Date, default: Date.now },
    note: { type: String },
}, { _id: false });
// Sub-schema cho OrderItem
const orderItemSchema = new mongoose_1.default.Schema({
    product_slug: { type: String, required: true },
    variant_sku: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
}, { _id: false });
// Main Order schema (tương tự userSchema)
const orderSchema = new mongoose_1.default.Schema({
    user_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User", // Ref đến model User
        index: true,
        sparse: true, // Cho phép null
    },
    billingInfo: {
        type: billingInfoSchema,
        required: [true, "Thông tin giao hàng là bắt buộc"],
    },
    order_number: {
        type: String,
        unique: true,
        required: true,
        index: true,
    },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, default: 0, min: 0 },
    shipping_fee: { type: Number, required: true, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
        type: String,
        required: true,
        default: "pending",
        enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
        index: true,
    },
    timeline: [timelineSchema],
    payment_method: {
        type: String,
        enum: ["COD", "VNPAY", "MOMO", "CARD"],
        default: "COD",
    },
    payment_status: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending",
    },
    notes: { type: String },
}, {
    timestamps: { createdAt: "created_date", updatedAt: "updated_date" }, // Tương thích với User (nhưng dùng timestamps chuẩn)
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
orderSchema.pre("save", function (next) {
    // Tính total
    this.total = this.subtotal - this.discount + this.shipping_fee;
    // Generate order_number nếu chưa có
    if (!this.order_number) {
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        const randomStr = Math.random().toString(36).substr(2, 6).toUpperCase();
        this.order_number = `ORD-${dateStr}-${randomStr}`;
    }
    // Init timeline nếu rỗng
    if (this.timeline.length === 0) {
        this.timeline.push({ status: this.status, timestamp: new Date() });
    }
    // Validate guest: Phải có billingInfo đầy đủ
    if (!this.user_id &&
        (!this.billingInfo || !this.billingInfo.recipient_phone)) {
        return next(new Error("Guest phải cung cấp thông tin giao hàng"));
    }
    next();
});
// Indexes
orderSchema.index({ user_id: 1, status: 1 });
orderSchema.index({ "billingInfo.recipient_phone": 1 });
orderSchema.index({ "billingInfo.recipient_name": 1 }); // Hoặc email nếu thêm
orderSchema.index({ created_date: -1 });
// Model export (tương tự User)
const Order = mongoose_1.default.model("Order", orderSchema, "orders");
exports.default = Order;
