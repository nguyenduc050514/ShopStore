import { useNavigate, useLocation } from "react-router-dom";

export default function ShopStoreNavbar() {
   const navigate = useNavigate();
   const location = useLocation();

   // Helper function để check active route
   const isActive = (path: string) => location.pathname === path;

   return (
      <div className="w-64 h-screen bg-gray-50 p-4 flex flex-col">
         {/* Logo */}
         <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-purple-600 rounded-lg flex items-center justify-center">
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M3 3h18v8H3z" fill="white" opacity="0.8" />
                  <path
                     d="M7 11v10M17 11v10M3 21h18"
                     stroke="white"
                     strokeWidth="2"
                  />
               </svg>
            </div>
            <span className="font-bold text-lg">ShopStore</span>
         </div>

         {/* User Profile */}
         <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center text-white font-semibold">
               Đ
            </div>
            <div>
               <div className="font-semibold text-sm">Nguyễn Văn Đức</div>
               <div className="text-xs text-gray-500">Dev frontend</div>
            </div>
         </div>

         {/* E-Commerce Section */}
         <div className="mb-4">
            <div className="text-xs text-gray-400 mb-2 flex items-center gap-1">
               <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
               E-Commerce
            </div>

            {/* Dashboard */}
            <button
               onClick={() => navigate("admin/dashboard")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/dashboard")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <rect
                     x="3"
                     y="3"
                     width="7"
                     height="7"
                     fill="currentColor"
                     opacity="0.8"
                  />
                  <rect
                     x="14"
                     y="3"
                     width="7"
                     height="7"
                     fill="currentColor"
                     opacity="0.8"
                  />
                  <rect
                     x="3"
                     y="14"
                     width="7"
                     height="7"
                     fill="currentColor"
                     opacity="0.8"
                  />
                  <rect
                     x="14"
                     y="14"
                     width="7"
                     height="7"
                     fill="currentColor"
                     opacity="0.8"
                  />
               </svg>
               <span className="font-medium">Dashboard</span>
            </button>

            {/* Orders */}
            <button
               onClick={() => navigate("admin/orders")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/orders")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 9h18M9 3v18" />
               </svg>
               <span className="font-medium flex-1 text-left">Orders</span>
               <span className="text-gray-400">→</span>
            </button>

            {/* Products */}
            <button
               onClick={() => navigate("admin/products")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/products")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
               </svg>
               <span className="font-medium flex-1 text-left">Products</span>
               <span className="text-gray-400">→</span>
            </button>

            {/* Category */}
            <button
               onClick={() => navigate("admin/category")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/category")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 9h18M9 3v18" />
               </svg>
               <span className="font-medium flex-1 text-left">Category</span>
               <span className="text-gray-400">→</span>
            </button>

            {/* Users */}
            <button
               onClick={() => navigate("admin/users")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/users")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 9h18M9 3v18" />
               </svg>
               <span className="font-medium flex-1 text-left">Users</span>
               <span className="text-gray-400">→</span>
            </button>

            {/* Profile */}
            <button
               onClick={() => navigate("admin/profile")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/profile")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 9h18M9 3v18" />
               </svg>
               <span className="font-medium flex-1 text-left">Profile</span>
               <span className="text-gray-400">→</span>
            </button>

            {/* Buyer */}
            <button
               onClick={() => navigate("admin/buyer")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/buyer")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
               </svg>
               <span className="font-medium flex-1 text-left">Buyer</span>
               <span className="text-gray-400">→</span>
            </button>

            {/* Customers */}
            <button
               onClick={() => navigate("admin/customers")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/customers")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
               </svg>
               <span className="font-medium flex-1 text-left">Customers</span>
            </button>

            {/* Invoices */}
            <button
               onClick={() => navigate("admin/invoices")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/invoices")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="8" y1="13" x2="16" y2="13" />
                  <line x1="8" y1="17" x2="16" y2="17" />
               </svg>
               <span className="font-medium flex-1 text-left">Invoices</span>
               <span className="text-gray-400">→</span>
            </button>
         </div>

         {/* Apps Section */}
         <div className="mb-4">
            <div className="text-xs text-gray-400 mb-2 flex items-center gap-1">
               <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
               Apps
            </div>

            {/* Chats */}
            <button
               onClick={() => navigate("admin/chats")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/chats")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
               </svg>
               <span className="font-medium flex-1 text-left">Chats</span>
               <span className="w-5 h-5 bg-purple-600 text-white text-xs rounded-full flex items-center justify-center">
                  3
               </span>
            </button>

            {/* Email */}
            <button
               onClick={() => navigate("admin/email")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/email")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 7l-10 6L2 7" />
               </svg>
               <span className="font-medium flex-1 text-left">Email</span>
               <span className="text-gray-400">→</span>
            </button>

            {/* Todo App */}
            <button
               onClick={() => navigate("admin/todo")}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition ${
                  isActive("/todo")
                     ? "bg-purple-600 text-white"
                     : "text-gray-700 hover:bg-gray-100"
               }`}
            >
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <polyline points="9 11 12 14 22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
               </svg>
               <span className="font-medium flex-1 text-left">Todo App</span>
               <span className="text-gray-400">→</span>
            </button>
         </div>
      </div>
   );
}
