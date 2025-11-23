import { useCallback, useEffect, useState } from "react";
import CardProductFeatured from "./CardProductFeatured";
import CardProductFeaturedSkeleton from "./CardFeaturedSkeleton";
import { ProductService } from "../../services/product.service";

// API Response types
interface ApiFlag {
   name: string;
   slug: string;
   icon: string;
   color: string;
   is_active: boolean;
}

interface ApiVariantAttribute {
   name: string;
   slug: string;
   value: string;
   slug_value: string;
}

interface ApiGalleryImage {
   url: string;
   sort_order: number;
   is_active: boolean;
}

interface ApiVariant {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   currency: string;
   stock: number;
   attributes: ApiVariantAttribute[];
   gallery: ApiGalleryImage[];
}

interface ApiProduct {
   _id: string;
   name: string;
   slug: string;
   description: string;
   status: string;
   is_featured: boolean;
   deleted: boolean;
   image: string;
   createdAt: string;
   updatedAt: string;
   metrics: {
      views: number;
      sold_count: number;
      rating_avg: number;
      rating_count: number;
   };
   variants: ApiVariant[];
   flags: ApiFlag[];
}

type FeaturedResponse = {
   title?: string;
   description?: string;
   pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
   };
   products: ApiProduct[];
};

const FeaturedProducts: React.FC = () => {
   const [productFeatured, setProductFeatured] =
      useState<FeaturedResponse | null>(null);
   const [loading, setLoading] = useState(true);
   const [limit, setLimit] = useState(6);

   const fetchFeatured = useCallback(async () => {
      setLoading(true);
      try {
         const data = await ProductService.getProductFeatured(limit);
         setProductFeatured(data);
      } catch (err) {
         console.error("Error fetching featured products:", err);
      } finally {
         setLoading(false);
      }
   }, [limit]);

   useEffect(() => {
      fetchFeatured();
   }, [fetchFeatured]);

   const showMoreFeatured = useCallback(() => {
      setLimit((prev) => prev + 6);
   }, []);

   const showLess = useCallback(() => {
      setLimit(6);
   }, []);

   const products = productFeatured?.products || [];
   const totalProducts = productFeatured?.pagination.total || 0;
   const hasMore = products.length < totalProducts;

   const { title, description } = productFeatured ?? {
      title: "Sản phẩm nổi bật",
      description: "Khám phá các sản phẩm chất lượng cao được chọn lọc",
   };

   return (
      <div className="py-4 mt-7">
         <div className="container">
            <div className="flex items-center gap-7">
               {loading ? (
                  <div className="w-full h-[50px] bg-gray-200 mt-3 rounded animate-pulse"></div>
               ) : (
                  <>
                     <h2 className="font-bold text-3xl text-[#030712]">
                        {title}
                     </h2>
                     <p className="text-gray-400">{description}</p>
                  </>
               )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mt-8 border border-[#E5E7EB] rounded-lg">
               {loading
                  ? Array.from({ length: 6 }).map((_, i) => (
                       <CardProductFeaturedSkeleton key={i} />
                    ))
                  : products.map((product) => (
                       <CardProductFeatured
                          product={product}
                          key={product._id}
                       />
                    ))}
            </div>

            {!loading && productFeatured && products.length > 0 && (
               <div className="flex items-center justify-center gap-3 mt-6">
                  {hasMore && (
                     <button
                        className="px-6 py-3 bg-gray-300 hover:bg-gray-400 transition-colors rounded-lg font-medium cursor-pointer"
                        onClick={showMoreFeatured}
                     >
                        Xem thêm
                     </button>
                  )}
                  {limit > 6 && (
                     <button
                        className="px-6 py-3 bg-gray-300 hover:bg-gray-400 transition-colors rounded-lg font-medium cursor-pointer"
                        onClick={showLess}
                     >
                        Ẩn bớt
                     </button>
                  )}
               </div>
            )}

            {!loading && (!productFeatured || products.length === 0) && (
               <div className="text-center py-12 text-gray-500">
                  Không có sản phẩm nổi bật nào
               </div>
            )}
         </div>
      </div>
   );
};

export default FeaturedProducts;
