// src/pages/BestSeller.tsx

import { useCallback, useState, useEffect } from "react";
import { ProductService } from "../../services/product.service";
import ProductCard from "./ProductCardArrivals";
import type { BestSellerResponse, BestSellerProduct } from "./Types";

const BestSeller = () => {
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [limit, setLimit] = useState(6);
   const [bestSellerData, setBestSellerData] =
      useState<BestSellerResponse | null>(null);

   const fetchBestSellers = useCallback(async () => {
      setLoading(true);
      setError(null);
      try {
         const data = await ProductService.getBestSellers(limit);
         setBestSellerData(data);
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
   };

   if (loading) {
      return (
         <div className="py-4 mt-7">
            <div className="container">
               <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
               </div>
            </div>
         </div>
      );
   }

   if (error) {
      return (
         <div className="py-4 mt-7">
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

   if (!bestSellerData || bestSellerData.data.length === 0) {
      return (
         <div className="py-4 mt-7">
            <div className="container">
               <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">Không có sản phẩm nào</p>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="py-4 mt-7">
         <div className="container">
            {/* Header */}
            <div className="flex items-center gap-7">
               <h2 className="font-bold text-3xl text-[#030712]">
                  {bestSellerData.title}
               </h2>
               <p className="text-gray-400">
                  Sản phẩm bán chạy nhất được yêu thích nhất
               </p>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mt-8 border border-[#E5E7EB] rounded-lg">
               {bestSellerData.data.map((product) => (
                  <ProductCard
                     key={product._id}
                     product={product}
                     onAddToCart={handleAddToCart}
                  />
               ))}
            </div>

            {bestSellerData.data.length >= limit && (
               <div className="flex justify-center mt-6">
                  <button
                     onClick={() => setLimit((prev) => prev + 6)}
                     className="px-6 py-3 bg-gray-300 hover:bg-gray-400 transition-colors rounded-lg font-medium cursor-pointer"
                  >
                     Xem thêm
                  </button>
               </div>
            )}
         </div>
      </div>
   );
};

export default BestSeller;
