import { Request, Response } from "express";
import Order, { IOrder } from "../models/order.model";
import User, { IUser } from "../models/user.model";
import { IAddress } from "../models/user.model";

// Interface cho req.body
interface CreateOrderBody {
   items: Array<{
      product_slug: string;
      variant_sku: string;
      quantity: number;
      price: number;
      total: number;
   }>;
   subtotal: number;
   discount: number;
   shipping_fee: number;
   payment_method?: string;
   notes?: string;
   billingForm?: {
      fullName: string;
      phone: string;
      address: string;
      city: string;
      postalCode: string;
      country: string;
   };
}

interface GetOrdersQuery {
   page?: string;
   limit?: string;
   status?: string;
   sort?: string;
   search?: string;
}

export const createOrder = async (req: Request, res: Response) => {
   try {
      const {
         items,
         subtotal = 0, // Default nếu frontend thiếu
         discount = 0,
         shipping_fee = 0,
         payment_method,
         notes,
         billingForm,
      } = req.body as CreateOrderBody;

      // Validate body cơ bản
      if (!items || items.length === 0) {
         return res
            .status(400)
            .json({ error: "Giỏ hàng trống hoặc không hợp lệ" });
      }
      if (!billingForm || !billingForm.fullName || !billingForm.phone) {
         return res.status(400).json({ error: "Thông tin giao hàng bắt buộc" });
      }

      const user: IUser | undefined = req.user;

      let billingInfo: Partial<IAddress>;
      if (user) {
         // Đăng nhập: Ưu tiên form, fallback default address
         if (billingForm) {
            billingInfo = {
               recipient_name: billingForm.fullName,
               recipient_phone: billingForm.phone,
               address_line: billingForm.address,
               city: billingForm.city,
               postal_code: billingForm.postalCode,
               country: billingForm.country,
            };
         } else if (user.addresses && user.addresses.length > 0) {
            const defaultAddr = user.addresses.find((addr) => addr.is_default);
            billingInfo = defaultAddr || user.addresses[0];
         } else {
            return res.status(400).json({ error: "Cần địa chỉ giao hàng" });
         }
      } else {
         // Guest: Bắt buộc form
         billingInfo = {
            recipient_name: billingForm.fullName,
            recipient_phone: billingForm.phone,
            address_line: billingForm.address,
            city: billingForm.city,
            postal_code: billingForm.postalCode,
            country: billingForm.country,
         };
      }

      // Tạo order instance
      const order = new Order({
         user_id: user ? user._id : undefined,
         billingInfo,
         items,
         subtotal,
         discount,
         shipping_fee,
         payment_method: payment_method || "COD",
         notes,
         // Không set total/order_number ở đây, để hook hoặc manual dưới
      });

      // Manual tính total và generate order_number (an toàn, tránh hook fail)
      order.total = subtotal - discount + shipping_fee;
      if (!order.order_number) {
         const dateStr = new Date()
            .toISOString()
            .slice(0, 10)
            .replace(/-/g, "");
         const randomStr = Math.random()
            .toString(36)
            .substr(2, 6)
            .toUpperCase();
         order.order_number = `ORD-${dateStr}-${randomStr}`;
      }

      // Init timeline nếu cần (từ hook)
      if (order.timeline.length === 0) {
         order.timeline.push({ status: "pending", timestamp: new Date() });
      }

      // Save
      const savedOrder = await order.save();

      res.status(201).json({
         success: true,
         order: {
            id: savedOrder._id,
            order_number: savedOrder.order_number,
            total: savedOrder.total,
         },
      });
   } catch (error: any) {
      console.error("Lỗi tạo order:", error);
      res.status(500).json({
         error: error.message || "Lỗi server khi tạo đơn hàng",
      });
   }
};

export const getAllOrders = async (req: Request, res: Response) => {
   try {
      const {
         page = "1",
         limit = "10",
         status,
         sort = "-created_at",
         search,
      } = req.query as GetOrdersQuery;

      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
      const skip = (pageNum - 1) * limitNum;

      // Build filter
      const filter: any = {};

      // Filter by status
      if (status && status !== "all") {
         filter["timeline.status"] = status;
      }

      // Search by order_number hoặc customer name/phone
      if (search) {
         filter.$or = [
            { order_number: { $regex: search, $options: "i" } },
            { "billingInfo.recipient_name": { $regex: search, $options: "i" } },
            {
               "billingInfo.recipient_phone": { $regex: search, $options: "i" },
            },
         ];
      }

      // Execute query
      const orders = await Order.find(filter)
         .sort(sort)
         .skip(skip)
         .limit(limitNum)
         .lean()
         .exec();

      // Count total
      const total = await Order.countDocuments(filter);

      // Format response
      const formattedOrders = orders.map((order: IOrder) => {
         return {
            id: order._id,
            order_number: order.order_number,
            customer_name: order.billingInfo?.recipient_name,
            customer_phone: order.billingInfo?.recipient_phone,
            total: order.total,
            subtotal: order.subtotal,
            discount: order.discount,
            shipping_fee: order.shipping_fee,
            status: order.status,
            payment_method: order.payment_method,
            payment_status: order.payment_status,
            created_date: order.created_date,
            items_count: order.items?.length || 0,
         };
      });

      res.status(200).json({
         success: true,
         data: formattedOrders,
         pagination: {
            current_page: pageNum,
            limit: limitNum,
            total,
            total_pages: Math.ceil(total / limitNum),
         },
      });
   } catch (error: any) {
      console.error("Lỗi lấy orders:", error);
      res.status(500).json({
         error: error.message || "Lỗi server khi lấy danh sách đơn hàng",
      });
   }
};

export const getOrderById = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;

      const order = await Order.findById(id).exec();

      if (!order) {
         return res.status(404).json({ error: "Không tìm thấy đơn hàng" });
      }

      res.status(200).json({
         success: true,
         order,
      });
   } catch (error: any) {
      console.error("Lỗi lấy order:", error);
      res.status(500).json({
         error: error.message || "Lỗi server khi lấy thông tin đơn hàng",
      });
   }
};

export const getUserOrders = async (req: Request, res: Response) => {
   try {
      const user = req.user as IUser;

      if (!user) {
         return res.status(401).json({ error: "Cần đăng nhập" });
      }

      const { page = "1", limit = "10", status } = req.query as GetOrdersQuery;

      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
      const skip = (pageNum - 1) * limitNum;

      const filter: any = { user_id: user._id };

      if (status && status !== "all") {
         filter["timeline.status"] = status;
      }

      const orders = await Order.find(filter)
         .sort("-created_date")
         .skip(skip)
         .limit(limitNum)
         .lean()
         .exec();

      const total = await Order.countDocuments(filter);

      const formattedOrders = orders.map((order: IOrder) => {
         return {
            id: order._id,
            order_number: order.order_number,
            total: order.total,
            status: order.status,
            payment_status: order.payment_status,
            created_date: order.created_date,
            items_count: order.items?.length || 0,
         };
      });

      res.status(200).json({
         success: true,
         data: formattedOrders,
         pagination: {
            current_page: pageNum,
            limit: limitNum,
            total,
            total_pages: Math.ceil(total / limitNum),
         },
      });
   } catch (error: any) {
      console.error("Lỗi lấy orders của user:", error);
      res.status(500).json({
         error: error.message || "Lỗi server khi lấy danh sách đơn hàng",
      });
   }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
         return res.status(400).json({ error: "Status là bắt buộc" });
      }

      const validStatuses = [
         "pending",
         "processing",
         "shipped",
         "delivered",
         "cancelled",
      ];
      if (!validStatuses.includes(status)) {
         return res.status(400).json({ error: "Status không hợp lệ" });
      }

      const order = await Order.findByIdAndUpdate(
         id,
         {
            status,
            $push: {
               timeline: {
                  status,
                  timestamp: new Date(),
               },
            },
         },
         { new: true }
      ).exec();

      if (!order) {
         return res.status(404).json({ error: "Không tìm thấy đơn hàng" });
      }

      res.status(200).json({
         success: true,
         message: "Cập nhật status thành công",
         order: {
            id: order._id,
            status: order.status,
         },
      });
   } catch (error: any) {
      console.error("Lỗi cập nhật status:", error);
      res.status(500).json({
         error: error.message || "Lỗi server khi cập nhật status",
      });
   }
};

export const deleteOrder = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;

      const order = await Order.findById(id);

      if (!order) {
         return res.status(404).json({ error: "Không tìm thấy đơn hàng" });
      }

      // Chỉ cho xóa ở trạng thái pending hoặc cancelled
      const allowedStatuses = ["pending", "cancelled"];
      if (!allowedStatuses.includes(order.status)) {
         return res.status(400).json({
            error: `Không thể xóa đơn hàng ở trạng thái ${order.status}. Chỉ có thể xóa đơn hàng pending hoặc cancelled.`,
         });
      }

      await Order.findByIdAndDelete(id).exec();

      res.status(200).json({
         success: true,
         message: "Xóa đơn hàng thành công",
      });
   } catch (error: any) {
      console.error("Lỗi xóa order:", error);
      res.status(500).json({
         error: error.message || "Lỗi server khi xóa đơn hàng",
      });
   }
};
