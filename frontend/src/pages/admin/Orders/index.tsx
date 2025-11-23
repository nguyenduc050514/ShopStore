import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface OrderData {
   id: string;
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

interface PaginationInfo {
   current_page: number;
   limit: number;
   total: number;
   total_pages: number;
}

interface ApiResponse {
   success: boolean;
   data: OrderData[];
   pagination: PaginationInfo;
}

interface DropdownOpen {
   [key: string]: boolean;
}

const Orders: React.FC = () => {
   const navigate = useNavigate();
   const [orders, setOrders] = useState<OrderData[]>([]);
   const [pagination, setPagination] = useState<PaginationInfo>({
      current_page: 1,
      limit: 10,
      total: 0,
      total_pages: 1,
   });
   const [searchTerm, setSearchTerm] = useState<string>("");
   const [sortBy, setSortBy] = useState<string>("-created_date");
   const [itemsPerPage, setItemsPerPage] = useState<number>(10);
   const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
   const [dropdownOpen, setDropdownOpen] = useState<DropdownOpen>({});
   const [loading, setLoading] = useState<boolean>(false);

   const fetchOrders = async (
      page: number = 1,
      search: string = "",
      sort: string = "-created_date",
      limit: number = 10
   ) => {
      setLoading(true);
      try {
         const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
            sort,
            ...(search && { search }),
         });
         const response = await fetch(
            `http://localhost:5000/api/v1/orders?${params}`
         );
         const data: ApiResponse = await response.json();
         if (data.success) {
            setOrders(data.data);
            setPagination(data.pagination);
         }
      } catch (error) {
         console.error("Lỗi lấy orders:", error);
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      fetchOrders(pagination.current_page, searchTerm, sortBy, itemsPerPage);
   }, []);

   const handleSearch = (value: string) => {
      setSearchTerm(value);
      fetchOrders(1, value, sortBy, itemsPerPage);
   };

   const handleSort = (value: string) => {
      setSortBy(value);
      fetchOrders(1, searchTerm, value, itemsPerPage);
   };

   const handleItemsPerPage = (value: number) => {
      setItemsPerPage(value);
      fetchOrders(1, searchTerm, sortBy, value);
   };

   const handlePageChange = (page: number) => {
      fetchOrders(page, searchTerm, sortBy, itemsPerPage);
   };

   const getStatusBgColor = (status: string): string => {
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

   const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>): void => {
      if (e.target.checked) {
         setSelectedOrders(new Set(orders.map((order) => order.id)));
      } else {
         setSelectedOrders(new Set());
      }
   };

   const handleSelectOrder = (id: string): void => {
      const newSelected = new Set(selectedOrders);
      if (newSelected.has(id)) {
         newSelected.delete(id);
      } else {
         newSelected.add(id);
      }
      setSelectedOrders(newSelected);
   };

   const toggleDropdown = (id: string): void => {
      setDropdownOpen((prev) => ({
         ...prev,
         [id]: !prev[id],
      }));
   };

   const handleViewOrder = (id: string): void => {
      navigate(`/admin/orders/${id}`);
   };
   const handleEditOrder = (id: string): void => {
      console.log("Edit order:", id);
      // Implement edit logic
   };

   const handleUpdateStatus = async (
      id: string,
      currentStatus: string
   ): Promise<void> => {
      const statusFlow: { [key: string]: string } = {
         pending: "processing",
         processing: "shipped",
         shipped: "delivered",
         delivered: "delivered",
         cancelled: "cancelled",
      };

      const nextStatus =
         statusFlow[currentStatus.toLowerCase()] || currentStatus;

      try {
         const response = await fetch(
            `http://localhost:5000/api/v1/orders/${id}`,
            {
               method: "PATCH",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify({ status: nextStatus }),
            }
         );

         if (response.ok) {
            setOrders((prev) =>
               prev.map((order) =>
                  order.id === id ? { ...order, status: nextStatus } : order
               )
            );
         }
      } catch (error) {
         console.error("Lỗi cập nhật status:", error);
      }
   };

   const handleDeleteOrder = async (id: string): Promise<void> => {
      try {
         if (!confirm("Bạn chắc chắn muốn xóa đơn hàng?")) {
            return;
         }
         const response = await fetch(
            `http://localhost:5000/api/v1/orders/${id}`,
            {
               method: "DELETE",
            }
         );

         if (response.ok) {
            setOrders((prev) => prev.filter((order) => order.id !== id));
         } else {
            const data = await response.json();
            alert(data.error || "Không thể xóa đơn hàng");
         }
      } catch (error) {
         console.error("Lỗi xóa order:", error);
         alert("Lỗi khi xóa đơn hàng");
      }
   };

   const formatDate = (dateString: string): string => {
      return new Date(dateString).toLocaleDateString("vi-VN", {
         year: "numeric",
         month: "2-digit",
         day: "2-digit",
      });
   };

   const formatCurrency = (amount: number | undefined | null): string => {
      if (amount === undefined || amount === null) {
         return "-";
      }
      return `${Number(amount).toFixed(2)}`;
   };

   return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
         <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-6">
               <span className="text-gray-600 text-sm">Dashboard</span>
               <span className="text-gray-400">/</span>
               <span className="text-gray-800 font-medium">Orders</span>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
               <div className="flex items-center gap-4">
                  <button className="px-4 py-2 text-gray-700 font-medium hover:bg-white rounded-lg transition">
                     All Orders
                  </button>

                  <select
                     value={sortBy}
                     onChange={(e) => handleSort(e.target.value)}
                     className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm text-gray-700 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                     <option value="-created_date">Latest</option>
                     <option value="created_date">Oldest</option>
                     <option value="-total">Total (High)</option>
                     <option value="total">Total (Low)</option>
                     <option value="status">Status</option>
                  </select>

                  <select
                     value={itemsPerPage}
                     onChange={(e) =>
                        handleItemsPerPage(Number(e.target.value))
                     }
                     className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm text-gray-700 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                     <option value={10}>10</option>
                     <option value={25}>25</option>
                     <option value={50}>50</option>
                  </select>
               </div>

               {/* Search */}
               <div className="relative flex-1 max-w-xs">
                  <input
                     type="text"
                     placeholder="Search by order or customer"
                     value={searchTerm}
                     onChange={(e) => handleSearch(e.target.value)}
                     className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                     🔍
                  </span>
               </div>

               {/* Actions Button */}
               <button className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-2">
                  Actions ▼
               </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm overflow-visible border border-gray-200">
               {loading ? (
                  <div className="p-8 text-center text-gray-500">
                     Đang tải...
                  </div>
               ) : orders.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                     Không có đơn hàng nào
                  </div>
               ) : (
                  <>
                     <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                           <tr>
                              <th className="px-6 py-3 w-12 text-left">
                                 <input
                                    type="checkbox"
                                    onChange={handleSelectAll}
                                    checked={
                                       selectedOrders.size === orders.length &&
                                       orders.length > 0
                                    }
                                    className="rounded cursor-pointer"
                                 />
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Order #
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Customer
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Date
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Total
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Status
                              </th>
                              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Actions
                              </th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                           {orders.map((order) => (
                              <tr
                                 key={order.id}
                                 className="hover:bg-gray-50 transition relative"
                              >
                                 <td className="px-6 py-4">
                                    <input
                                       type="checkbox"
                                       checked={selectedOrders.has(order.id)}
                                       onChange={() =>
                                          handleSelectOrder(order.id)
                                       }
                                       className="rounded cursor-pointer"
                                    />
                                 </td>
                                 <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                                    {order.order_number}
                                 </td>
                                 <td className="px-6 py-4 text-sm text-gray-700">
                                    {order.customer_name}
                                 </td>
                                 <td className="px-6 py-4 text-sm text-gray-700">
                                    {formatDate(order.created_date)}
                                 </td>
                                 <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                    {formatCurrency(order.total)}$
                                 </td>
                                 <td className="px-6 py-4">
                                    <span
                                       className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBgColor(
                                          order.status
                                       )}`}
                                    >
                                       {order.status}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4 text-center relative">
                                    <button
                                       onClick={() => toggleDropdown(order.id)}
                                       className="text-gray-400 hover:text-gray-600 transition inline-block"
                                    >
                                       ⋯
                                    </button>

                                    {/* Dropdown Menu */}
                                    {dropdownOpen[order.id] && (
                                       <div className="absolute right-6 top-12 bg-white border border-gray-200 rounded-lg shadow-xl z-50 min-w-48 max-h-64 overflow-y-auto">
                                          <button
                                             onClick={() => {
                                                handleViewOrder(order.id);
                                                toggleDropdown(order.id);
                                             }}
                                             className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 first:rounded-t-lg transition"
                                          >
                                             <span className="flex items-center gap-2">
                                                <span>Đơn hàng chi tiết</span>
                                             </span>
                                          </button>

                                          {order.status.toLowerCase() !==
                                             "cancelled" &&
                                             order.status.toLowerCase() !==
                                                "delivered" && (
                                                <button
                                                   onClick={() => {
                                                      handleUpdateStatus(
                                                         order.id,
                                                         order.status
                                                      );
                                                      toggleDropdown(order.id);
                                                   }}
                                                   className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition border-t border-gray-100"
                                                >
                                                   <span className="flex items-center gap-2">
                                                      <span>
                                                         Chuyển giao{" "}
                                                         {order.status.toLowerCase() ===
                                                         "pending"
                                                            ? "Processing"
                                                            : order.status.toLowerCase() ===
                                                              "processing"
                                                            ? "Shipped"
                                                            : "Delivered"}
                                                      </span>
                                                   </span>
                                                </button>
                                             )}

                                          <button
                                             onClick={() => {
                                                handleEditOrder(order.id);
                                                toggleDropdown(order.id);
                                             }}
                                             className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 transition border-t border-gray-100"
                                          >
                                             <span className="flex items-center gap-2">
                                                <span>Chỉnh sửa đơn hàng</span>
                                             </span>
                                          </button>

                                          <button
                                             onClick={() => {
                                                handleDeleteOrder(order.id);
                                                toggleDropdown(order.id);
                                             }}
                                             className="block w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 last:rounded-b-lg transition border-t border-gray-100"
                                          >
                                             <span className="flex items-center gap-2">
                                                <span>Xóa đơn hàng</span>
                                             </span>
                                          </button>
                                       </div>
                                    )}
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>

                     {/* Pagination */}
                     <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200">
                        <div className="text-sm text-gray-600">
                           Showing <strong>{orders.length}</strong> of{" "}
                           <strong>{pagination.total}</strong> orders
                        </div>
                        <div className="flex gap-2">
                           <button
                              onClick={() =>
                                 handlePageChange(pagination.current_page - 1)
                              }
                              disabled={pagination.current_page === 1}
                              className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              ← Prev
                           </button>
                           {Array.from(
                              { length: pagination.total_pages },
                              (_, i) => i + 1
                           ).map((page) => (
                              <button
                                 key={page}
                                 onClick={() => handlePageChange(page)}
                                 className={`px-3 py-1 border rounded-lg text-sm transition ${
                                    page === pagination.current_page
                                       ? "bg-indigo-600 text-white border-indigo-600"
                                       : "border-gray-300 hover:bg-gray-100"
                                 }`}
                              >
                                 {page}
                              </button>
                           ))}
                           <button
                              onClick={() =>
                                 handlePageChange(pagination.current_page + 1)
                              }
                              disabled={
                                 pagination.current_page ===
                                 pagination.total_pages
                              }
                              className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              Next →
                           </button>
                        </div>
                     </div>
                  </>
               )}
            </div>
         </div>
      </div>
   );
};

export default Orders;
