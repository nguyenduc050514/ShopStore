import mongoose, { Document, Schema, Model } from "mongoose";

// Interface cho Item trong Orders
export interface IOrderItem {
   product_slug: string;
   variant_sku: string;
   quantity: number;
   price: number;
   total: number;
}

// Interface cho Timeline event
export interface ITimelineEvent {
   status: string;
   timestamp: Date;
   note?: string;
}

// Interface cho BillingInfo (dựa trên CheckoutForm, tương thích với IAddress từ User)
export interface IBillingInfo {
   recipient_name: string; // fullName từ form
   recipient_phone: string; // phone từ form
   address_line: string; // address từ form
   ward?: string; // Optional, nếu có từ form
   district?: string; // Optional
   city: string; // city từ form
   postal_code: string; // postalCode từ form
   country: string; // country từ form
}

// Main Order interface
export interface IOrder extends Document {
   user_id?: mongoose.Types.ObjectId; // Optional: Chỉ lưu nếu đăng nhập (ref User)
   billingInfo: IBillingInfo; // Required: Info từ form hoặc user.addresses
   order_number: string;
   items: IOrderItem[];
   subtotal: number;
   discount: number;
   shipping_fee: number;
   total: number;
   status: string;
   created_date: Date;
   timeline: ITimelineEvent[];
   payment_method?: string;
   payment_status?: string;
   notes?: string;
}

// Sub-schema cho BillingInfo (tương tự addressSchema trong User)
const billingInfoSchema = new mongoose.Schema<IBillingInfo>(
   {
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
   },
   { _id: false } // Không tạo _id cho sub-object
);

// Sub-schema cho TimelineEvent
const timelineSchema = new mongoose.Schema<ITimelineEvent>(
   {
      status: {
         type: String,
         required: true,
         enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      },
      timestamp: { type: Date, default: Date.now },
      note: { type: String },
   },
   { _id: false }
);

// Sub-schema cho OrderItem
const orderItemSchema = new mongoose.Schema<IOrderItem>(
   {
      product_slug: { type: String, required: true },
      variant_sku: { type: String, required: true },
      quantity: { type: Number, required: true, min: 1 },
      price: { type: Number, required: true, min: 0 },
      total: { type: Number, required: true, min: 0 },
   },
   { _id: false }
);

// Main Order schema (tương tự userSchema)
const orderSchema = new mongoose.Schema<IOrder>(
   {
      user_id: {
         type: mongoose.Schema.Types.ObjectId,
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
   },
   {
      timestamps: { createdAt: "created_date", updatedAt: "updated_date" }, // Tương thích với User (nhưng dùng timestamps chuẩn)
      toJSON: { virtuals: true },
      toObject: { virtuals: true },
   }
);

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
   if (
      !this.user_id &&
      (!this.billingInfo || !this.billingInfo.recipient_phone)
   ) {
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
const Order: Model<IOrder> = mongoose.model<IOrder>(
   "Order",
   orderSchema,
   "orders"
);
export default Order;
