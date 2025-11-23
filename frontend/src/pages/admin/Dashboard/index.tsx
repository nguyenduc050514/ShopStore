import { useState, useEffect } from "react";

// Types
interface DashboardStats {
   revenue: {
      total: number;
      today: number;
      thisMonth: number;
      growth: number;
   };
   orders: {
      total: number;
      pending: number;
      processing: number;
      shipped: number;
      delivered: number;
      cancelled: number;
      recentOrders: RecentOrder[];
   };
   products: {
      total: number;
      published: number;
      draft: number;
      lowStock: number;
      outOfStock: number;
      topSelling: TopProduct[];
   };
   users: {
      total: number;
      active: number;
      inactive: number;
      customers: number;
      admins: number;
      newThisMonth: number;
   };
}

interface RecentOrder {
   id: string;
   order_number: string;
   customer_name: string;
   customer_phone: string;
   status: string;
   total: number;
   items_count: number;
   payment_method: string;
   created_date: string;
}

interface TopProduct {
   id: string;
   name: string;
   slug: string;
   image: string;
   sold_count: number;
   views: number;
   rating: number;
   price: number;
   stock: number;
}

const Dashboard = () => {
   const [timeRange, setTimeRange] = useState<"7d" | "30d" | "all">("30d");
   const [stats, setStats] = useState<DashboardStats | null>(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   // Fetch dashboard data
   useEffect(() => {
      const fetchDashboardData = async () => {
         try {
            setLoading(true);
            setError(null);

            const response = await fetch(
               `http://localhost:5000/api/v1/dashboard?timeRange=${timeRange}`,
               {
                  method: "GET",
                  headers: {
                     "Content-Type": "application/json",
                     // Add auth token if needed
                     // 'Authorization': `Bearer ${localStorage.getItem('token')}`
                  },
               }
            );

            if (!response.ok) {
               throw new Error("Failed to fetch dashboard data");
            }

            const data = await response.json();

            if (data.success) {
               setStats(data.data);
            } else {
               throw new Error(data.message || "Failed to load data");
            }
         } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            console.error("Error fetching dashboard:", err);
         } finally {
            setLoading(false);
         }
      };

      fetchDashboardData();
   }, [timeRange]);

   // Loading state
   if (loading) {
      return (
         <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
               <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
               <p className="text-gray-600">Đang tải dữ liệu...</p>
            </div>
         </div>
      );
   }

   // Error state
   if (error) {
      return (
         <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-sm p-6 max-w-md w-full border border-red-200">
               <div className="text-red-600 text-center mb-4">
                  <svg
                     className="w-12 h-12 mx-auto mb-2"
                     fill="none"
                     stroke="currentColor"
                     viewBox="0 0 24 24"
                  >
                     <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                     />
                  </svg>
                  <h3 className="text-lg font-bold">Lỗi tải dữ liệu</h3>
               </div>
               <p className="text-gray-600 text-center mb-4">{error}</p>
               <button
                  onClick={() => window.location.reload()}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
               >
                  Thử lại
               </button>
            </div>
         </div>
      );
   }

   // No data state
   if (!stats) {
      return (
         <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <p className="text-gray-600">Không có dữ liệu</p>
         </div>
      );
   }

   const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat("vi-VN", {
         style: "currency",
         currency: "VND",
         minimumFractionDigits: 0,
      }).format(amount * 24000); // Convert USD to VND
   };

   const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString("vi-VN", {
         day: "2-digit",
         month: "2-digit",
         year: "numeric",
      });
   };

   const getStatusLabel = (status: string) => {
      const statusMap: Record<string, string> = {
         pending: "Chờ xác nhận",
         processing: "Đang xử lý",
         shipped: "Đang giao",
         delivered: "Đã giao",
         cancelled: "Đã hủy",
      };
      return statusMap[status] || status;
   };

   const getStatusColor = (status: string) => {
      const colorMap: Record<string, string> = {
         pending: "bg-yellow-100 text-yellow-800",
         processing: "bg-blue-100 text-blue-800",
         shipped: "bg-purple-100 text-purple-800",
         delivered: "bg-green-100 text-green-800",
         cancelled: "bg-red-100 text-red-800",
      };
      return colorMap[status] || "bg-gray-100 text-gray-800";
   };

   return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
         <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
               <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Dashboard
               </h1>
               <p className="text-gray-600">Tổng quan hoạt động kinh doanh</p>
            </div>

            {/* Time Range Filter */}
            <div className="mb-6 flex gap-2">
               <button
                  onClick={() => setTimeRange("7d")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                     timeRange === "7d"
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }`}
               >
                  7 ngày
               </button>
               <button
                  onClick={() => setTimeRange("30d")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                     timeRange === "30d"
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }`}
               >
                  30 ngày
               </button>
               <button
                  onClick={() => setTimeRange("all")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                     timeRange === "all"
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }`}
               >
                  Tất cả
               </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
               {/* Revenue Card */}
               <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                     <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <svg
                           className="w-6 h-6 text-green-600"
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24"
                        >
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                           />
                        </svg>
                     </div>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">
                     Tổng doanh thu
                  </h3>
                  <p className="text-3xl font-bold text-gray-900">
                     {formatCurrency(stats.revenue.total)}
                  </p>
                  <p
                     className={`text-sm mt-2 ${
                        stats.revenue.growth >= 0
                           ? "text-green-600"
                           : "text-red-600"
                     }`}
                  >
                     {stats.revenue.growth >= 0 ? "+" : ""}
                     {stats.revenue.growth.toFixed(1)}% so với tháng trước
                  </p>
               </div>

               {/* Orders Card */}
               <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                     <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg
                           className="w-6 h-6 text-blue-600"
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24"
                        >
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                           />
                        </svg>
                     </div>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">
                     Tổng đơn hàng
                  </h3>
                  <p className="text-3xl font-bold text-gray-900">
                     {stats.orders.total}
                  </p>
                  <div className="flex gap-3 mt-2 text-xs">
                     <span className="text-yellow-600">
                        Chờ: {stats.orders.pending}
                     </span>
                     <span className="text-blue-600">
                        Xử lý: {stats.orders.processing}
                     </span>
                     <span className="text-green-600">
                        Giao: {stats.orders.delivered}
                     </span>
                  </div>
               </div>

               {/* Products Card */}
               <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                     <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <svg
                           className="w-6 h-6 text-purple-600"
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24"
                        >
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                           />
                        </svg>
                     </div>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">
                     Sản phẩm
                  </h3>
                  <p className="text-3xl font-bold text-gray-900">
                     {stats.products.total}
                  </p>
                  <div className="flex gap-3 mt-2 text-xs">
                     <span className="text-orange-600">
                        Sắp hết: {stats.products.lowStock}
                     </span>
                     <span className="text-red-600">
                        Hết: {stats.products.outOfStock}
                     </span>
                  </div>
               </div>

               {/* Users Card */}
               <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                     <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <svg
                           className="w-6 h-6 text-orange-600"
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24"
                        >
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                           />
                        </svg>
                     </div>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">
                     Người dùng
                  </h3>
                  <p className="text-3xl font-bold text-gray-900">
                     {stats.users.total}
                  </p>
                  <div className="flex gap-3 mt-2 text-xs">
                     <span className="text-green-600">
                        Active: {stats.users.active}
                     </span>
                     <span className="text-blue-600">
                        Mới: {stats.users.newThisMonth}
                     </span>
                  </div>
               </div>
            </div>

            {/* Charts and Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
               {/* Order Status Chart */}
               <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">
                     Trạng thái đơn hàng
                  </h3>
                  <div className="space-y-4">
                     <div>
                        <div className="flex justify-between mb-2">
                           <span className="text-sm text-gray-600">
                              Đã giao ({stats.orders.delivered})
                           </span>
                           <span className="text-sm font-medium text-gray-900">
                              {stats.orders.total > 0
                                 ? (
                                      (stats.orders.delivered /
                                         stats.orders.total) *
                                      100
                                   ).toFixed(0)
                                 : 0}
                              %
                           </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                           <div
                              className="bg-green-500 h-3 rounded-full transition-all"
                              style={{
                                 width: `${
                                    stats.orders.total > 0
                                       ? (stats.orders.delivered /
                                            stats.orders.total) *
                                         100
                                       : 0
                                 }%`,
                              }}
                           />
                        </div>
                     </div>
                     <div>
                        <div className="flex justify-between mb-2">
                           <span className="text-sm text-gray-600">
                              Đang xử lý ({stats.orders.processing})
                           </span>
                           <span className="text-sm font-medium text-gray-900">
                              {stats.orders.total > 0
                                 ? (
                                      (stats.orders.processing /
                                         stats.orders.total) *
                                      100
                                   ).toFixed(0)
                                 : 0}
                              %
                           </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                           <div
                              className="bg-blue-500 h-3 rounded-full transition-all"
                              style={{
                                 width: `${
                                    stats.orders.total > 0
                                       ? (stats.orders.processing /
                                            stats.orders.total) *
                                         100
                                       : 0
                                 }%`,
                              }}
                           />
                        </div>
                     </div>
                     <div>
                        <div className="flex justify-between mb-2">
                           <span className="text-sm text-gray-600">
                              Chờ xác nhận ({stats.orders.pending})
                           </span>
                           <span className="text-sm font-medium text-gray-900">
                              {stats.orders.total > 0
                                 ? (
                                      (stats.orders.pending /
                                         stats.orders.total) *
                                      100
                                   ).toFixed(0)
                                 : 0}
                              %
                           </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                           <div
                              className="bg-yellow-500 h-3 rounded-full transition-all"
                              style={{
                                 width: `${
                                    stats.orders.total > 0
                                       ? (stats.orders.pending /
                                            stats.orders.total) *
                                         100
                                       : 0
                                 }%`,
                              }}
                           />
                        </div>
                     </div>
                     {stats.orders.shipped > 0 && (
                        <div>
                           <div className="flex justify-between mb-2">
                              <span className="text-sm text-gray-600">
                                 Đang giao ({stats.orders.shipped})
                              </span>
                              <span className="text-sm font-medium text-gray-900">
                                 {(
                                    (stats.orders.shipped /
                                       stats.orders.total) *
                                    100
                                 ).toFixed(0)}
                                 %
                              </span>
                           </div>
                           <div className="w-full bg-gray-200 rounded-full h-3">
                              <div
                                 className="bg-purple-500 h-3 rounded-full transition-all"
                                 style={{
                                    width: `${
                                       (stats.orders.shipped /
                                          stats.orders.total) *
                                       100
                                    }%`,
                                 }}
                              />
                           </div>
                        </div>
                     )}
                  </div>
               </div>

               {/* Top Products */}
               <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">
                     Sản phẩm bán chạy
                  </h3>
                  <div className="space-y-4">
                     {stats.products.topSelling.length > 0 ? (
                        stats.products.topSelling
                           .slice(0, 5)
                           .map((product, idx) => (
                              <div
                                 key={product.id}
                                 className="flex items-center justify-between"
                              >
                                 <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-sm">
                                       {idx + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                       <p className="font-medium text-gray-900 text-sm truncate">
                                          {product.name}
                                       </p>
                                       <p className="text-xs text-gray-500">
                                          Đã bán: {product.sold_count}
                                       </p>
                                    </div>
                                 </div>
                                 <div className="text-right ml-2">
                                    <p className="text-sm font-bold text-gray-900">
                                       {formatCurrency(product.price)}
                                    </p>
                                    <div className="flex items-center gap-1 text-xs text-yellow-600">
                                       <svg
                                          className="w-3 h-3"
                                          fill="currentColor"
                                          viewBox="0 0 20 20"
                                       >
                                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                       </svg>
                                       {product.rating.toFixed(1)}
                                    </div>
                                 </div>
                              </div>
                           ))
                     ) : (
                        <p className="text-gray-500 text-center py-4">
                           Chưa có dữ liệu
                        </p>
                     )}
                  </div>
               </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
               <div className="p-6 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900">
                     Đơn hàng gần đây
                  </h3>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full">
                     <thead className="bg-gray-50">
                        <tr>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Mã đơn
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Khách hàng
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Ngày tạo
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Trạng thái
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Sản phẩm
                           </th>
                           <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Tổng tiền
                           </th>
                        </tr>
                     </thead>
                     <tbody className="bg-white divide-y divide-gray-200">
                        {stats.orders.recentOrders.length > 0 ? (
                           stats.orders.recentOrders.map((order) => (
                              <tr
                                 key={order.id}
                                 className="hover:bg-gray-50 transition-colors"
                              >
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="text-sm font-medium text-gray-900">
                                       {order.order_number}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                       {order.customer_name}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                       {order.customer_phone}
                                    </div>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="text-sm text-gray-600">
                                       {formatDate(order.created_date)}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    <span
                                       className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                                          order.status
                                       )}`}
                                    >
                                       {getStatusLabel(order.status)}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4">
                                    <span className="text-sm text-gray-600">
                                       {order.items_count} sản phẩm
                                    </span>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-right">
                                    <span className="text-sm font-bold text-gray-900">
                                       {formatCurrency(order.total)}
                                    </span>
                                 </td>
                              </tr>
                           ))
                        ) : (
                           <tr>
                              <td
                                 colSpan={6}
                                 className="px-6 py-8 text-center text-gray-500"
                              >
                                 Chưa có đơn hàng nào
                              </td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>
               {stats.orders.recentOrders.length > 0 && (
                  <div className="p-4 border-t border-gray-100 bg-gray-50">
                     <button className="w-full py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
                        Xem tất cả đơn hàng →
                     </button>
                  </div>
               )}
            </div>
         </div>
      </div>
   );
};

export default Dashboard;
