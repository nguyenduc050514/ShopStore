// src/pages/BestSellers.tsx

import { useCallback, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ProductService } from "../../services/product.service";
import BestSellerCard from "./CardProductSeller";
import type { BestSellersResponse, BestSellerProduct } from "./Types";

const BestSellers = () => {
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [limit] = useState(8);
   const [bestSellersData, setBestSellersData] =
      useState<BestSellersResponse | null>(null);

   const fetchBestSellers = useCallback(async () => {
      setLoading(true);
      setError(null);
      try {
         const data = await ProductService.getBestSellers(limit);
         setBestSellersData(data);
      } catch (err) {
         console.error("Error fetching best sellers:", err);
         setError("Không thể tải sản phẩm. Vui lòng thử lại sau.");
      } finally {
         setLoading(false);
      }
   }, [limit]);

   useEffect(() => {
      fetchBestSellers();
   }, [fetchBestSellers]);

   const handleAddToCart = (product: BestSellerProduct) => {
      console.log("Adding to cart:", product);
      // TODO: Implement add to cart logic
   };

   // Loading state
   if (loading) {
      return (
         <div className="py-8 bg-gray-50">
            <div className="container">
               <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
               </div>
            </div>
         </div>
      );
   }

   // Error state
   if (error) {
      return (
         <div className="py-8 bg-gray-50">
            <div className="container">
               <div className="flex flex-col items-center justify-center h-64 gap-4">
                  <p className="text-red-600 font-medium">{error}</p>
                  <button
                     onClick={fetchBestSellers}
                     className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                     Thử lại
                  </button>
               </div>
            </div>
         </div>
      );
   }

   // No data state
   if (!bestSellersData || bestSellersData.data.length === 0) {
      return (
         <div className="py-8 bg-gray-50">
            <div className="container">
               <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">Không có sản phẩm nào</p>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="py-8 bg-gray-50">
         <div className="container">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-4">
                  <h2 className="font-bold text-2xl text-[#030712]">
                     BEST SELLERS
                  </h2>
                  <p className="text-gray-500 text-sm">
                     Don't miss this opportunity at a special discount just for
                     this week.
                  </p>
               </div>
               <Link
                  to="/products/best-sellers"
                  className="text-purple-600 hover:text-purple-800 font-medium flex items-center gap-2"
               >
                  View All
                  <svg
                     className="w-4 h-4"
                     fill="none"
                     stroke="currentColor"
                     viewBox="0 0 24 24"
                  >
                     <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                     />
                  </svg>
               </Link>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
               {bestSellersData.data.map((product) => (
                  <BestSellerCard
                     key={product._id}
                     product={product}
                     onAddToCart={handleAddToCart}
                  />
               ))}
            </div>
         </div>
      </div>
   );
};

export default BestSellers;
