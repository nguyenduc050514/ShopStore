import { Document, Types } from "mongoose";

// Interface cho Item trong Orders (dựa trên cart items)
export interface IOrderItem {
   product_slug: string; // Slug sản phẩm
   variant_sku: string; // SKU biến thể
   quantity: number; // Số lượng
   price: number; // Giá đơn vị (sale price)
   total: number; // quantity * price
}

// Interface cho Timeline event (lịch sử trạng thái)
export interface ITimelineEvent {
   status: string; // 'pending', 'processing', 'shipped', 'delivered', 'cancelled'
   timestamp: Date;
   note?: string; // Ghi chú optional
}

// Interface cho BillingInfo (từ CheckoutForm)
export interface IBillingInfo {
   fullName: string;
   phone: string;
   email: string;
   address: string;
   city: string;
   postalCode: string;
   country: string;
}

// Main Order interface
export interface IOrder extends Document {
   user_id?: Types.ObjectId; // Optional: Chỉ lưu nếu đăng nhập
   billingInfo: IBillingInfo; // Required: Luôn lưu info người mua (từ form hoặc user profile)
   order_number: string; // Mã đơn hàng unique (e.g., ORD-20251019-ABC123)
   items: IOrderItem[];
   subtotal: number;
   discount: number;
   shipping_fee: number;
   total: number;
   status: string; // Trạng thái hiện tại
   timeline: ITimelineEvent[];
   payment_method?: string; // Optional: 'COD', 'VNPAY', etc.
   payment_status?: string; // Optional: 'pending', 'paid', 'failed'
   notes?: string; // Ghi chú từ user (optional)
}
