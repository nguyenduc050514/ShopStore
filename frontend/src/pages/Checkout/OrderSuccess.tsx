import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const OrderSuccess: React.FC = () => {
   const location = useLocation();
   const navigate = useNavigate();
   const { orderId } = location.state || {}; // Lấy order_number từ state

   const handleContinueShopping = () => {
      navigate("/");
   };

   const handleViewOrder = () => {
      navigate(`/order/${orderId}`);
   };

   return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50 flex items-center justify-center py-12">
         <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
            {/* Success Icon */}
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 mb-6">
               <svg
                  className="h-8 w-8 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
               >
                  <path
                     strokeLinecap="round"
                     strokeLinejoin="round"
                     strokeWidth={2}
                     d="M5 13l4 4L19 7"
                  />
               </svg>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 mb-2">
               Đặt hàng thành công!
            </h1>
            <p className="text-slate-600 mb-6">
               Cảm ơn bạn đã mua hàng. Chúng tôi sẽ xác nhận đơn hàng sớm nhất.
            </p>

            {orderId && (
               <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-slate-600 mb-1">Mã đơn hàng:</p>
                  <p className="font-semibold text-slate-900 text-base">
                     {orderId}
                  </p>
               </div>
            )}

            <div className="space-y-3">
               <button
                  onClick={handleViewOrder}
                  className="w-full py-3 px-4 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors"
               >
                  Xem chi tiết đơn hàng
               </button>
               <button
                  onClick={handleContinueShopping}
                  className="w-full py-3 px-4 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
               >
                  Tiếp tục mua sắm
               </button>
            </div>

            <p className="text-xs text-slate-500 mt-6">
               Bạn sẽ nhận được email xác nhận trong vài phút.
            </p>
         </div>
      </div>
   );
};

export default OrderSuccess;
