import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";

interface Order {
   _id: string;
   order_number: string;
   customer_name: string;
   customer_phone: string;
   total: number;
   subtotal: number;
   discount: number;
   shipping_fee: number;
   status: string;
   payment_method: string;
   payment_status: string;
   created_date: string;
   items_count: number;
}

interface UserProfile {
   _id: string;
   username: string;
   email: string;
   full_name: string;
   phone: string;
   avatar_url?: string;
   date_of_birth?: string;
   gender?: string;
   role: string;
   is_active: boolean;
   addresses: Array<{
      _id: string;
      type: string;
      recipient_name: string;
      recipient_phone: string;
      address_line: string;
      city: string;
      country: string;
      is_default: boolean;
   }>;
   created_date: string;
}

interface PaginationInfo {
   current_page: number;
   limit: number;
   total: number;
   total_pages: number;
}

const Profile: React.FC = () => {
   const { user, token } = useAuth();
   const [activeTab, setActiveTab] = useState<"info" | "orders" | "addresses">(
      "info"
   );
   const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
   const [orders, setOrders] = useState<Order[]>([]);
   const [pagination, setPagination] = useState<PaginationInfo>({
      current_page: 1,
      limit: 10,
      total: 0,
      total_pages: 1,
   });
   const [loading, setLoading] = useState<boolean>(true);
   const [currentPage, setCurrentPage] = useState<number>(1);

   // Fetch user profile
   useEffect(() => {
      const fetchProfile = async () => {
         if (!token) return;
         try {
            setLoading(true);
            const response = await fetch(
               "http://localhost:5000/api/v1/auth/me",
               {
                  headers: {
                     Authorization: `Bearer ${token}`,
                  },
               }
            );
            if (response.ok) {
               const data = await response.json();
               setUserProfile(data);
            }
         } catch (error) {
            console.error("Lỗi lấy profile:", error);
         } finally {
            setLoading(false);
         }
      };
      fetchProfile();
   }, [token]);

   // Fetch user orders
   useEffect(() => {
      const fetchOrders = async () => {
         if (!token) return;
         try {
            const response = await fetch(
               `http://localhost:5000/api/v1/orders/user/orders?page=${currentPage}&limit=10`,
               {
                  headers: {
                     Authorization: `Bearer ${token}`,
                  },
               }
            );
            if (response.ok) {
               const data = await response.json();
               setOrders(data.data);
               setPagination(data.pagination);
            }
         } catch (error) {
            console.error("Lỗi lấy orders:", error);
         }
      };
      fetchOrders();
   }, [token, currentPage, activeTab]);

   const getStatusColor = (status: string): string => {
      switch (status.toLowerCase()) {
         case "pending":
            return "bg-yellow-100 text-yellow-700";
         case "processing":
            return "bg-blue-100 text-blue-700";
         case "shipped":
            return "bg-orange-100 text-orange-700";
         case "delivered":
            return "bg-green-100 text-green-700";
         case "cancelled":
            return "bg-red-100 text-red-700";
         default:
            return "bg-gray-100 text-gray-700";
      }
   };

   const formatDate = (dateString: string): string => {
      return new Date(dateString).toLocaleDateString("vi-VN", {
         year: "numeric",
         month: "2-digit",
         day: "2-digit",
      });
   };

   const formatCurrency = (amount: number): string => {
      return `$${amount.toFixed(2)}`;
   };

   if (loading) {
      return (
         <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
               <p className="text-gray-600">Đang tải...</p>
            </div>
         </div>
      );
   }

   if (!userProfile) {
      return (
         <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
               <p className="text-gray-600">
                  Không thể tải thông tin người dùng
               </p>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
         <div className="container">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
               <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold">
                     {userProfile.username?.toUpperCase().charAt(0)}
                  </div>
                  <div className="flex-1">
                     <h1 className="text-3xl font-bold text-gray-900">
                        {userProfile.full_name || userProfile.username}
                     </h1>
                     <p className="text-gray-600 mt-2">
                        @{userProfile.username}
                     </p>
                     <div className="flex items-center gap-4 mt-3">
                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full font-medium">
                           {userProfile.role === "admin" ? "Admin" : "Customer"}
                        </span>
                        <span
                           className={`inline-block px-3 py-1 text-sm rounded-full font-medium ${
                              userProfile.is_active
                                 ? "bg-green-100 text-green-700"
                                 : "bg-red-100 text-red-700"
                           }`}
                        >
                           {userProfile.is_active
                              ? "Hoạt động"
                              : "Không hoạt động"}
                        </span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
               <button
                  onClick={() => {
                     setActiveTab("info");
                     setCurrentPage(1);
                  }}
                  className={`px-6 py-3 font-medium text-sm border-b-2 transition ${
                     activeTab === "info"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
               >
                  Thông tin cá nhân
               </button>
               <button
                  onClick={() => {
                     setActiveTab("orders");
                     setCurrentPage(1);
                  }}
                  className={`px-6 py-3 font-medium text-sm border-b-2 transition ${
                     activeTab === "orders"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
               >
                  Đơn hàng của tôi
               </button>
               <button
                  onClick={() => {
                     setActiveTab("addresses");
                     setCurrentPage(1);
                  }}
                  className={`px-6 py-3 font-medium text-sm border-b-2 transition ${
                     activeTab === "addresses"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
               >
                  Địa chỉ
               </button>
            </div>

            {/* Content */}
            {activeTab === "info" && (
               <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">
                     Thông tin cá nhân
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <p className="text-sm text-gray-600 mb-2">Email</p>
                        <p className="text-lg font-medium text-gray-900">
                           {userProfile.email}
                        </p>
                     </div>
                     <div>
                        <p className="text-sm text-gray-600 mb-2">
                           Số điện thoại
                        </p>
                        <p className="text-lg font-medium text-gray-900">
                           {userProfile.phone || "-"}
                        </p>
                     </div>
                     <div>
                        <p className="text-sm text-gray-600 mb-2">Ngày sinh</p>
                        <p className="text-lg font-medium text-gray-900">
                           {userProfile.date_of_birth
                              ? formatDate(userProfile.date_of_birth)
                              : "-"}
                        </p>
                     </div>
                     <div>
                        <p className="text-sm text-gray-600 mb-2">Giới tính</p>
                        <p className="text-lg font-medium text-gray-900">
                           {userProfile.gender === "male"
                              ? "Nam"
                              : userProfile.gender === "female"
                              ? "Nữ"
                              : "-"}
                        </p>
                     </div>
                     <div className="md:col-span-2">
                        <p className="text-sm text-gray-600 mb-2">
                           Ngày tạo tài khoản
                        </p>
                        <p className="text-lg font-medium text-gray-900">
                           {formatDate(userProfile.created_date)}
                        </p>
                     </div>
                  </div>
               </div>
            )}

            {activeTab === "orders" && (
               <div className="space-y-6">
                  {orders.length === 0 ? (
                     <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                        <p className="text-gray-600 text-lg">
                           Bạn chưa có đơn hàng nào
                        </p>
                     </div>
                  ) : (
                     <>
                        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                           <table className="w-full">
                              <thead className="bg-gray-50 border-b border-gray-200">
                                 <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                                       Mã đơn hàng
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                                       Ngày
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                                       Tổng tiền
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                                       Trạng thái
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                                       Thanh toán
                                    </th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200">
                                 {orders.map((order) => (
                                    <tr
                                       key={order._id}
                                       className="hover:bg-gray-50 transition"
                                    >
                                       <td className="px-6 py-4">
                                          <span className="font-semibold text-gray-900">
                                             {order.order_number}
                                          </span>
                                       </td>
                                       <td className="px-6 py-4 text-sm text-gray-700">
                                          {formatDate(order.created_date)}
                                       </td>
                                       <td className="px-6 py-4 font-semibold text-gray-900">
                                          {formatCurrency(order.total)}
                                       </td>
                                       <td className="px-6 py-4">
                                          <span
                                             className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                                                order.status
                                             )}`}
                                          >
                                             {order.status
                                                .charAt(0)
                                                .toUpperCase() +
                                                order.status.slice(1)}
                                          </span>
                                       </td>
                                       <td className="px-6 py-4">
                                          <span
                                             className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                                                order.payment_status === "paid"
                                                   ? "bg-green-100 text-green-700"
                                                   : order.payment_status ===
                                                     "failed"
                                                   ? "bg-red-100 text-red-700"
                                                   : "bg-yellow-100 text-yellow-700"
                                             }`}
                                          >
                                             {order.payment_status === "paid"
                                                ? "Đã thanh toán"
                                                : order.payment_status ===
                                                  "failed"
                                                ? "Thanh toán thất bại"
                                                : "Chờ thanh toán"}
                                          </span>
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </table>
                        </div>

                        {/* Pagination */}
                        {pagination.total_pages > 1 && (
                           <div className="flex justify-center items-center gap-2">
                              <button
                                 onClick={() =>
                                    setCurrentPage(Math.max(1, currentPage - 1))
                                 }
                                 disabled={currentPage === 1}
                                 className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                 ← Prev
                              </button>
                              {Array.from(
                                 { length: pagination.total_pages },
                                 (_, i) => i + 1
                              ).map((page) => (
                                 <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`px-3 py-2 border rounded-lg text-sm transition ${
                                       currentPage === page
                                          ? "bg-indigo-600 text-white border-indigo-600"
                                          : "border-gray-300 hover:bg-gray-100"
                                    }`}
                                 >
                                    {page}
                                 </button>
                              ))}
                              <button
                                 onClick={() =>
                                    setCurrentPage(
                                       Math.min(
                                          pagination.total_pages,
                                          currentPage + 1
                                       )
                                    )
                                 }
                                 disabled={
                                    currentPage === pagination.total_pages
                                 }
                                 className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                 Next →
                              </button>
                           </div>
                        )}
                     </>
                  )}
               </div>
            )}

            {activeTab === "addresses" && (
               <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">
                     Địa chỉ của tôi
                  </h2>
                  {userProfile.addresses.length === 0 ? (
                     <p className="text-gray-600">Bạn chưa thêm địa chỉ nào</p>
                  ) : (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {userProfile.addresses.map((address) => (
                           <div
                              key={address._id}
                              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                           >
                              <div className="flex items-start justify-between mb-3">
                                 <h3 className="font-semibold text-gray-900">
                                    {address.recipient_name}
                                 </h3>
                                 {address.is_default && (
                                    <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded">
                                       Mặc định
                                    </span>
                                 )}
                              </div>
                              <div className="space-y-2 text-sm text-gray-600">
                                 <p>
                                    <span className="font-medium text-gray-700">
                                       Loại:
                                    </span>{" "}
                                    {address.type}
                                 </p>
                                 <p>
                                    <span className="font-medium text-gray-700">
                                       Địa chỉ:
                                    </span>{" "}
                                    {address.address_line}
                                 </p>
                                 <p>
                                    <span className="font-medium text-gray-700">
                                       Thành phố:
                                    </span>{" "}
                                    {address.city}
                                 </p>
                                 <p>
                                    <span className="font-medium text-gray-700">
                                       Quốc gia:
                                    </span>{" "}
                                    {address.country}
                                 </p>
                                 <p>
                                    <span className="font-medium text-gray-700">
                                       Điện thoại:
                                    </span>{" "}
                                    {address.recipient_phone}
                                 </p>
                              </div>
                           </div>
                        ))}
                     </div>
                  )}
               </div>
            )}
         </div>
      </div>
   );
};

export default Profile;
