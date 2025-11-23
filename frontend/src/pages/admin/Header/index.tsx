export default function ShopStoreHeader() {
   return (
      <div className="w-full bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
         {/* Left Section - Overview */}
         <div className="flex items-center gap-6">
            <h1 className="text-xl font-semibold text-gray-900">Overview</h1>
         </div>

         {/* Middle Section - Search */}
         <div className="flex-1 max-w-md mx-8">
            <div className="relative">
               <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
               </svg>
               <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
               />
            </div>
         </div>
         <div className="flex items-center gap-4">
            {/* Notification Icon */}
            <button className="relative p-2 hover:bg-gray-100 rounded-lg transition">
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
               </svg>
               <span className="absolute top-1 right-1 w-2 h-2 bg-purple-600 rounded-full"></span>
            </button>

            {/* Shopping Cart Icon */}
            <button className="relative p-2 hover:bg-gray-100 rounded-lg transition">
               <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
               >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
               </svg>
               <span className="absolute top-1 right-1 w-2 h-2 bg-purple-600 rounded-full"></span>
            </button>
         </div>
      </div>
   );
}
