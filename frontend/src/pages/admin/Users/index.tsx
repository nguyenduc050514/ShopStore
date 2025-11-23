import { useState, useEffect } from "react";

interface Address {
   _id: string;
   type: string;
   recipient_name: string;
   recipient_phone: string;
   address_line: string;
   ward?: string;
   district?: string;
   city: string;
   postal_code?: string;
   country: string;
   is_default: boolean;
}

interface UserData {
   _id: string;
   username: string;
   email: string;
   full_name?: string;
   phone?: string;
   avatar_url?: string;
   role: "admin" | "customer";
   is_active: boolean;
   addresses: Address[];
   created_date: string;
   last_login?: string;
}

interface PaginationInfo {
   current_page: number;
   limit: number;
   total: number;
   total_pages: number;
}

interface ApiResponse {
   success: boolean;
   data: UserData[];
   pagination: PaginationInfo;
}

interface DropdownOpen {
   [key: string]: boolean;
}

const Users: React.FC = () => {
   const [users, setUsers] = useState<UserData[]>([]);
   const [pagination, setPagination] = useState<PaginationInfo>({
      current_page: 1,
      limit: 10,
      total: 0,
      total_pages: 1,
   });
   const [searchTerm, setSearchTerm] = useState<string>("");
   const [sortBy, setSortBy] = useState<string>("-created_date");
   const [itemsPerPage, setItemsPerPage] = useState<number>(10);
   const [dropdownOpen, setDropdownOpen] = useState<DropdownOpen>({});
   const [loading, setLoading] = useState<boolean>(false);

   const fetchUsers = async (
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
            `http://localhost:5000/api/v1/users?${params}`
         );
         const data: ApiResponse = await response.json();
         if (data.success) {
            setUsers(data.data);
            setPagination(data.pagination);
         }
      } catch (error) {
         console.error("Lỗi lấy users:", error);
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      fetchUsers(pagination.current_page, searchTerm, sortBy, itemsPerPage);
   }, []);

   const handleSearch = (value: string) => {
      setSearchTerm(value);
      fetchUsers(1, value, sortBy, itemsPerPage);
   };

   const handleSort = (value: string) => {
      setSortBy(value);
      fetchUsers(1, searchTerm, value, itemsPerPage);
   };

   const handleItemsPerPage = (value: number) => {
      setItemsPerPage(value);
      fetchUsers(1, searchTerm, sortBy, value);
   };

   const handlePageChange = (page: number) => {
      fetchUsers(page, searchTerm, sortBy, itemsPerPage);
   };

   const toggleDropdown = (id: string): void => {
      setDropdownOpen((prev) => ({
         ...prev,
         [id]: !prev[id],
      }));
   };

   const handleViewUser = (id: string): void => {
      console.log("View user:", id);
   };

   const handleEditUser = (id: string): void => {
      console.log("Edit user:", id);
   };

   const handleChangeRole = async (
      id: string,
      currentRole: string
   ): Promise<void> => {
      const newRole = currentRole === "admin" ? "customer" : "admin";
      try {
         const response = await fetch(
            `http://localhost:5000/api/v1/users/${id}/role`,
            {
               method: "PATCH",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify({ role: newRole }),
            }
         );

         if (response.ok) {
            setUsers((prev) =>
               prev.map((user) =>
                  user._id === id ? { ...user, role: newRole } : user
               )
            );
         }
      } catch (error) {
         console.error("Lỗi thay đổi role:", error);
      }
   };

   const handleDeactivateUser = async (id: string): Promise<void> => {
      try {
         const response = await fetch(
            `http://localhost:5000/api/v1/users/${id}/deactivate`,
            {
               method: "PATCH",
               headers: { "Content-Type": "application/json" },
            }
         );

         if (response.ok) {
            setUsers((prev) =>
               prev.map((user) =>
                  user._id === id ? { ...user, is_active: false } : user
               )
            );
         }
      } catch (error) {
         console.error("Lỗi vô hiệu hóa user:", error);
      }
   };

   const formatDate = (dateString: string): string => {
      return new Date(dateString).toLocaleDateString("vi-VN", {
         year: "numeric",
         month: "2-digit",
         day: "2-digit",
      });
   };

   const getRoleBadgeColor = (role: string): string => {
      return role === "admin"
         ? "bg-purple-100 text-purple-700"
         : "bg-blue-100 text-blue-700";
   };

   const getStatusBadgeColor = (isActive: boolean): string => {
      return isActive
         ? "bg-green-100 text-green-700"
         : "bg-red-100 text-red-700";
   };

   return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
         <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-6">
               <span className="text-gray-600 text-sm">Dashboard</span>
               <span className="text-gray-400">/</span>
               <span className="text-gray-800 font-medium">Users</span>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
               <div className="flex items-center gap-4">
                  <button className="px-4 py-2 text-gray-700 font-medium hover:bg-white rounded-lg transition">
                     All Users
                  </button>

                  <select
                     value={sortBy}
                     onChange={(e) => handleSort(e.target.value)}
                     className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm text-gray-700 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                     <option value="-created_date">Latest</option>
                     <option value="created_date">Oldest</option>
                     <option value="username">Username (A-Z)</option>
                     <option value="-username">Username (Z-A)</option>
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
                     placeholder="Search by username or email"
                     value={searchTerm}
                     onChange={(e) => handleSearch(e.target.value)}
                     className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                     🔍
                  </span>
               </div>

               {/* Add User Button */}
               <button className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-2">
                  + Thêm User
               </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm overflow-visible border border-gray-200">
               {loading ? (
                  <div className="p-8 text-center text-gray-500">
                     Đang tải...
                  </div>
               ) : users.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                     Không có user nào
                  </div>
               ) : (
                  <>
                     <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                           <tr>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Username
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Email
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Phone
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Role
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Joined
                              </th>
                              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                 Actions
                              </th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                           {users.map((user) => (
                              <tr
                                 key={user._id}
                                 className="hover:bg-gray-50 transition relative"
                              >
                                 <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                       <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                                          {user.username
                                             .charAt(0)
                                             .toUpperCase()}
                                       </div>
                                       <div>
                                          <p className="font-semibold text-gray-900 text-sm">
                                             {user.username}
                                          </p>
                                          {user.full_name && (
                                             <p className="text-xs text-gray-500">
                                                {user.full_name}
                                             </p>
                                          )}
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-4 text-sm text-gray-700">
                                    {user.email}
                                 </td>
                                 <td className="px-6 py-4 text-sm text-gray-700">
                                    {user.phone || "-"}
                                 </td>
                                 <td className="px-6 py-4">
                                    <span
                                       className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(
                                          user.role
                                       )}`}
                                    >
                                       {user.role === "admin"
                                          ? "Admin"
                                          : "User"}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4">
                                    <span
                                       className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(
                                          user.is_active
                                       )}`}
                                    >
                                       {user.is_active ? "Active" : "Inactive"}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4 text-sm text-gray-700">
                                    {formatDate(user.created_date)}
                                 </td>
                                 <td className="px-6 py-4 text-center relative">
                                    <button
                                       onClick={() => toggleDropdown(user._id)}
                                       className="text-gray-400 hover:text-gray-600 transition inline-block"
                                    >
                                       ⋯
                                    </button>

                                    {/* Dropdown Menu */}
                                    {dropdownOpen[user._id] && (
                                       <div className="absolute right-6 top-12 bg-white border border-gray-200 rounded-lg shadow-xl z-50 min-w-48 max-h-64 overflow-y-auto">
                                          <button
                                             onClick={() => {
                                                handleViewUser(user._id);
                                                toggleDropdown(user._id);
                                             }}
                                             className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 first:rounded-t-lg transition"
                                          >
                                             <span className="flex items-center gap-2">
                                                <span>👁️</span>
                                                <span>Xem chi tiết</span>
                                             </span>
                                          </button>

                                          <button
                                             onClick={() => {
                                                handleChangeRole(
                                                   user._id,
                                                   user.role
                                                );
                                                toggleDropdown(user._id);
                                             }}
                                             className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition border-t border-gray-100"
                                          >
                                             <span className="flex items-center gap-2">
                                                <span>🔑</span>
                                                <span>
                                                   Đổi thành{" "}
                                                   {user.role === "admin"
                                                      ? "User"
                                                      : "Admin"}
                                                </span>
                                             </span>
                                          </button>

                                          <button
                                             onClick={() => {
                                                handleEditUser(user._id);
                                                toggleDropdown(user._id);
                                             }}
                                             className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 transition border-t border-gray-100"
                                          >
                                             <span className="flex items-center gap-2">
                                                <span>✏️</span>
                                                <span>Chỉnh sửa</span>
                                             </span>
                                          </button>

                                          {user.is_active && (
                                             <button
                                                onClick={() => {
                                                   handleDeactivateUser(
                                                      user._id
                                                   );
                                                   toggleDropdown(user._id);
                                                }}
                                                className="block w-full text-left px-4 py-2.5 text-sm text-orange-600 hover:bg-orange-50 last:rounded-b-lg transition border-t border-gray-100"
                                             >
                                                <span className="flex items-center gap-2">
                                                   <span>🚫</span>
                                                   <span>Vô hiệu hóa</span>
                                                </span>
                                             </button>
                                          )}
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
                           Showing <strong>{users.length}</strong> of{" "}
                           <strong>{pagination.total}</strong> users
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

export default Users;
