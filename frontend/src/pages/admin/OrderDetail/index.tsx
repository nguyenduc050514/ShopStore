import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

interface OrderItem {
   product_slug: string;
   variant_sku: string;
   quantity: number;
   price: number;
   total: number;
}

interface TimelineEvent {
   status: string;
   timestamp: string;
   note?: string;
}

interface BillingInfo {
   recipient_name: string;
   recipient_phone: string;
   address_line: string;
   ward?: string;
   district?: string;
   city: string;
   postal_code: string;
   country: string;
}

interface OrderDetail {
   _id: string;
   order_number: string;
   customer_name: string;
   customer_phone: string;
   items: OrderItem[];
   subtotal: number;
   discount: number;
   shipping_fee: number;
   total: number;
   status: string;
   payment_method: string;
   payment_status: string;
   notes?: string;
   billingInfo: BillingInfo;
   timeline: TimelineEvent[];
   created_date: string;
   updated_date?: string;
}

const OrderDetail: React.FC = () => {
   const { id } = useParams<{ id: string }>();
   const navigate = useNavigate();
   const [order, setOrder] = useState<OrderDetail | null>(null);
   const [loading, setLoading] = useState<boolean>(true);
   const [error, setError] = useState<string>("");

   useEffect(() => {
      const fetchOrderDetail = async () => {
         try {
            setLoading(true);
            const response = await fetch(
               `http://localhost:5000/api/v1/orders/${id}`
            );
            const data = await response.json();

            if (data.success) {
               setOrder(data.order);
            } else {
               setError(data.error || "Không thể lấy thông tin đơn hàng");
            }
         } catch (err) {
            setError("Lỗi khi tải thông tin đơn hàng");
            console.error(err);
         } finally {
            setLoading(false);
         }
      };

      if (id) {
         fetchOrderDetail();
      }
   }, [id]);

   const getStatusColor = (status: string): string => {
      switch (status.toLowerCase()) {
         case "pending":
            return "bg-yellow-100 text-yellow-700 border-yellow-300";
         case "processing":
            return "bg-blue-100 text-blue-700 border-blue-300";
         case "shipped":
            return "bg-orange-100 text-orange-700 border-orange-300";
         case "delivered":
            return "bg-green-100 text-green-700 border-green-300";
         case "cancelled":
            return "bg-red-100 text-red-700 border-red-300";
         default:
            return "bg-gray-100 text-gray-700 border-gray-300";
      }
   };

   const getStatusIcon = (status: string): string => {
      switch (status.toLowerCase()) {
         case "pending":
            return "⏳";
         case "processing":
            return "⚙️";
         case "shipped":
            return "📦";
         case "delivered":
            return "✅";
         case "cancelled":
            return "❌";
         default:
            return "📋";
      }
   };

   const formatDate = (dateString: string): string => {
      return new Date(dateString).toLocaleDateString("vi-VN", {
         year: "numeric",
         month: "2-digit",
         day: "2-digit",
         hour: "2-digit",
         minute: "2-digit",
      });
   };

   const formatCurrency = (amount: number | undefined | null): string => {
      if (amount === undefined || amount === null) {
         return "-";
      }
      return `$${Number(amount).toFixed(2)}`;
   };

   if (loading) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center">
            <div className="text-center">
               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
               <p className="text-gray-600">Đang tải thông tin đơn hàng...</p>
            </div>
         </div>
      );
   }

   if (error || !order) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
               <div className="text-4xl mb-4">❌</div>
               <h1 className="text-2xl font-bold text-gray-900 mb-2">Lỗi</h1>
               <p className="text-gray-600 mb-6">
                  {error || "Không tìm thấy đơn hàng"}
               </p>
               <button
                  onClick={() => navigate("/orders")}
                  className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition"
               >
                  Quay lại
               </button>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
         <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-3">
                  <button
                     onClick={() => navigate("/admin/orders")}
                     className="px-4 py-2 text-gray-600 hover:bg-white rounded-lg transition border border-gray-300"
                  >
                     ← Quay lại
                  </button>
                  <div>
                     <h1 className="text-3xl font-bold text-gray-900">
                        Đơn hàng {order.order_number}
                     </h1>
                     <p className="text-gray-500 text-sm mt-1">
                        {formatDate(order.created_date)}
                     </p>
                  </div>
               </div>
               <div
                  className={`px-4 py-2 rounded-lg border font-semibold ${getStatusColor(
                     order.status
                  )}`}
               >
                  <span className="mr-2">{getStatusIcon(order.status)}</span>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
               {/* Main Content */}
               <div className="lg:col-span-2 space-y-6">
                  {/* Order Items */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                     <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">
                           Chi tiết sản phẩm
                        </h2>
                     </div>
                     <div className="divide-y divide-gray-200">
                        {order.items.map((item, index) => (
                           <div
                              key={index}
                              className="px-6 py-4 hover:bg-gray-50 transition"
                           >
                              <div className="flex items-center justify-between">
                                 <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                       <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-lg flex items-center justify-center text-white font-semibold">
                                          {index + 1}
                                       </div>
                                       <div>
                                          <p className="font-semibold text-gray-900">
                                             {item.product_slug}
                                          </p>
                                          <p className="text-sm text-gray-500">
                                             SKU: {item.variant_sku}
                                          </p>
                                       </div>
                                    </div>
                                 </div>
                                 <div className="text-right">
                                    <p className="text-sm text-gray-600 mb-1">
                                       {item.quantity} ×{" "}
                                       {formatCurrency(item.price)}
                                    </p>
                                    <p className="font-semibold text-gray-900">
                                       {formatCurrency(item.total)}
                                    </p>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Order Summary */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                     <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Tóm tắt đơn hàng
                     </h2>
                     <div className="space-y-3">
                        <div className="flex justify-between text-gray-600">
                           <span>Tạm tính:</span>
                           <span>{formatCurrency(order.subtotal)}</span>
                        </div>
                        {order.discount > 0 && (
                           <div className="flex justify-between text-green-600">
                              <span>Giảm giá:</span>
                              <span>-{formatCurrency(order.discount)}</span>
                           </div>
                        )}
                        <div className="flex justify-between text-gray-600">
                           <span>Phí vận chuyển:</span>
                           <span>{formatCurrency(order.shipping_fee)}</span>
                        </div>
                        <div className="border-t border-gray-200 pt-3 flex justify-between font-semibold text-lg text-gray-900">
                           <span>Tổng cộng:</span>
                           <span className="text-indigo-600">
                              {formatCurrency(order.total)}
                           </span>
                        </div>
                     </div>
                  </div>

                  {/* Timeline */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                     <h2 className="text-lg font-semibold text-gray-900 mb-6">
                        Lịch sử đơn hàng
                     </h2>
                     <div className="relative">
                        {order.timeline.map((event, index) => (
                           <div
                              key={index}
                              className="flex gap-4 pb-8 last:pb-0"
                           >
                              <div className="flex flex-col items-center">
                                 <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                                       event.status === order.status
                                          ? "bg-indigo-600 text-white"
                                          : "bg-gray-200 text-gray-600"
                                    }`}
                                 >
                                    {getStatusIcon(event.status)}
                                 </div>
                                 {index !== order.timeline.length - 1 && (
                                    <div className="w-1 h-12 bg-gray-300 mt-2"></div>
                                 )}
                              </div>
                              <div className="pt-1">
                                 <p className="font-semibold text-gray-900 capitalize">
                                    {event.status}
                                 </p>
                                 <p className="text-sm text-gray-500">
                                    {formatDate(event.timestamp)}
                                 </p>
                                 {event.note && (
                                    <p className="text-sm text-gray-600 mt-1">
                                       {event.note}
                                    </p>
                                 )}
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>

               {/* Sidebar */}
               <div className="space-y-6">
                  {/* Customer Info */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                     <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Thông tin khách hàng
                     </h2>
                     <div className="space-y-3">
                        <div>
                           <p className="text-sm text-gray-500">
                              Tên khách hàng
                           </p>
                           <p className="font-semibold text-gray-900">
                              {order.billingInfo.recipient_name}
                           </p>
                        </div>
                        <div>
                           <p className="text-sm text-gray-500">
                              Số điện thoại
                           </p>
                           <p className="font-semibold text-gray-900">
                              {order.billingInfo.recipient_phone}
                           </p>
                        </div>
                     </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                     <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Địa chỉ giao hàng
                     </h2>
                     <div className="space-y-2 text-sm">
                        <p className="text-gray-900 font-semibold">
                           {order.billingInfo.recipient_name}
                        </p>
                        <p className="text-gray-600">
                           {order.billingInfo.address_line}
                        </p>
                        {order.billingInfo.ward && (
                           <p className="text-gray-600">
                              {order.billingInfo.ward}
                           </p>
                        )}
                        {order.billingInfo.district && (
                           <p className="text-gray-600">
                              {order.billingInfo.district}
                           </p>
                        )}
                        <p className="text-gray-600">
                           {order.billingInfo.city},{" "}
                           {order.billingInfo.postal_code}
                        </p>
                        <p className="text-gray-600">
                           {order.billingInfo.country}
                        </p>
                     </div>
                  </div>

                  {/* Payment Info */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                     <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Thông tin thanh toán
                     </h2>
                     <div className="space-y-3">
                        <div>
                           <p className="text-sm text-gray-500">
                              Phương thức thanh toán
                           </p>
                           <p className="font-semibold text-gray-900">
                              {order.payment_method}
                           </p>
                        </div>
                        <div>
                           <p className="text-sm text-gray-500">
                              Trạng thái thanh toán
                           </p>
                           <div
                              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-1 ${
                                 order.payment_status === "paid"
                                    ? "bg-green-100 text-green-700"
                                    : order.payment_status === "failed"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-yellow-100 text-yellow-700"
                              }`}
                           >
                              {order.payment_status === "paid"
                                 ? "✓ Đã thanh toán"
                                 : order.payment_status === "failed"
                                 ? "✗ Thanh toán thất bại"
                                 : "⏳ Chờ thanh toán"}
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Notes */}
                  {order.notes && (
                     <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-3">
                           Ghi chú
                        </h2>
                        <p className="text-gray-600 text-sm">{order.notes}</p>
                     </div>
                  )}
               </div>
            </div>
         </div>
      </div>
   );
};

export default OrderDetail;
