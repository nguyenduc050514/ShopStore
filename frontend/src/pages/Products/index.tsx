import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

interface Variant {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   currency: string;
   stock: number;
   attributes: Array<{
      name: string;
      slug: string;
      value: string;
      slug_value: string;
   }>;
   gallery: Array<{
      url: string;
      sort_order: number;
      is_active: boolean;
   }>;
}

interface Product {
   _id: string;
   name: string;
   slug: string;
   description: string;
   status: string;
   deleted: boolean;
   is_featured: boolean;
   image: string;
   createdAt: string;
   updatedAt: string;
   metrics: {
      views: number;
      sold_count: number;
      rating_avg: number;
      rating_count: number;
   };
   variants: Variant[];
   category_id: {
      _id: string;
      name: string;
      slug: string;
   };
   flags: Array<{
      name: string;
      slug: string;
      icon: string;
      color: string;
      is_active: boolean;
   }>;
}

interface ApiResponse {
   data: Product[];
   pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
   };
   status: string;
}

const ProductsPage: React.FC = () => {
   const [products, setProducts] = useState<Product[]>([]);
   const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
   const [loading, setLoading] = useState<boolean>(true);
   const [minPrice, setMinPrice] = useState<number>(0);
   const [maxPrice, setMaxPrice] = useState<number>(200);
   const [tempMinPrice, setTempMinPrice] = useState<number>(0);
   const [tempMaxPrice, setTempMaxPrice] = useState<number>(200);
   const [maxPriceLimit, setMaxPriceLimit] = useState<number>(200);
   const [selectedCategory, setSelectedCategory] = useState<string>("");
   const [sortBy, setSortBy] = useState<string>("latest");
   const [itemsPerPage, setItemsPerPage] = useState<number>(20);
   const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
   const [currentPage, setCurrentPage] = useState<number>(1);

   useEffect(() => {
      const fetchProducts = async () => {
         try {
            setLoading(true);
            const response = await fetch(
               "http://localhost:5000/api/v1/products?limit=100"
            );
            const data: ApiResponse = await response.json();
            console.log(
               "Total:",
               data.pagination.total,
               "Returned:",
               data.data.length
            );
            setProducts(data.data);
            setFilteredProducts(data.data);

            // Tính giá max từ products
            const maxProductPrice = Math.max(
               ...data.data.flatMap((p) => p.variants.map((v) => v.price))
            );
            setMaxPriceLimit(Math.ceil(maxProductPrice / 100) * 100);
            setTempMaxPrice(Math.ceil(maxProductPrice / 100) * 100);
            setMaxPrice(Math.ceil(maxProductPrice / 100) * 100);
         } catch (error) {
            console.error("Lỗi lấy products:", error);
         } finally {
            setLoading(false);
         }
      };

      fetchProducts();
   }, []);

   useEffect(() => {
      let filtered = [...products];
      // Lọc theo giá
      filtered = filtered.filter((product) => {
         const minVariantPrice = Math.min(
            ...product.variants.map((v) => v.sale_price || v.price)
         );
         return minVariantPrice >= minPrice && minVariantPrice <= maxPrice;
      });

      // Lọc theo category
      if (selectedCategory) {
         filtered = filtered.filter(
            (product) => product.category_id._id === selectedCategory
         );
      }

      // Sắp xếp
      if (sortBy === "latest") {
         filtered.sort(
            (a, b) =>
               new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
         );
      } else if (sortBy === "price-low") {
         filtered.sort((a, b) => {
            const priceA = Math.min(
               ...a.variants.map((v) => v.sale_price || v.price)
            );
            const priceB = Math.min(
               ...b.variants.map((v) => v.sale_price || v.price)
            );
            return priceA - priceB;
         });
      } else if (sortBy === "price-high") {
         filtered.sort((a, b) => {
            const priceA = Math.min(
               ...a.variants.map((v) => v.sale_price || v.price)
            );
            const priceB = Math.min(
               ...b.variants.map((v) => v.sale_price || v.price)
            );
            return priceB - priceA;
         });
      } else if (sortBy === "popular") {
         filtered.sort((a, b) => b.metrics?.sold_count - a.metrics?.sold_count);
      }

      setFilteredProducts(filtered);
      setCurrentPage(1);
   }, [products, minPrice, maxPrice, selectedCategory, sortBy]);

   const categories = Array.from(
      new Map(products.map((p) => [p.category_id._id, p.category_id])).values()
   );

   const handlePriceFilter = () => {
      setMinPrice(tempMinPrice);
      setMaxPrice(tempMaxPrice);
   };

   const handleRangeChange = (value: number) => {
      setTempMaxPrice(value);
   };

   const getDiscountPercent = (price: number, salePrice: number): number => {
      if (salePrice >= price) return 0;
      return Math.round(((price - salePrice) / price) * 100);
   };

   const renderStars = (rating: number) => {
      return Array(5)
         .fill(0)
         .map((_, i) => (
            <span
               key={i}
               className={
                  i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"
               }
            >
               ★
            </span>
         ));
   };

   const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
   const startIndex = (currentPage - 1) * itemsPerPage;
   const endIndex = startIndex + itemsPerPage;
   const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

   return (
      <div className="min-h-screen bg-gray-50 py-12">
         <div className="container">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 mb-8 text-sm">
               <span className="text-gray-600">Home</span>
               <span className="text-gray-400">/</span>
               <span className="text-gray-800 font-medium">Shop</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
               {/* Sidebar */}
               <div className="lg:col-span-1">
                  {/* Price Filter */}
                  <div className="bg-white p-6 rounded-lg mb-6 shadow-sm">
                     <h3 className="font-bold text-lg mb-4">Lọc theo giá</h3>
                     <div className="space-y-4">
                        <div className="flex gap-4">
                           <input
                              type="number"
                              placeholder="Giá tối thiểu"
                              value={tempMinPrice}
                              onChange={(e) =>
                                 setTempMinPrice(Number(e.target.value))
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                           />
                           <span className="text-gray-400">-</span>
                           <input
                              type="number"
                              placeholder="Giá tối đa"
                              value={tempMaxPrice}
                              onChange={(e) =>
                                 setTempMaxPrice(Number(e.target.value))
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                           />
                        </div>
                        <input
                           type="range"
                           min="0"
                           max={maxPriceLimit}
                           value={tempMaxPrice}
                           onChange={(e) =>
                              handleRangeChange(Number(e.target.value))
                           }
                           className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-sm">
                           <span className="text-gray-600 font-medium">
                              ${tempMinPrice} — ${tempMaxPrice}
                           </span>
                           <button
                              onClick={handlePriceFilter}
                              className="px-4 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm font-medium transition"
                           >
                              Áp dụng
                           </button>
                        </div>
                     </div>
                  </div>

                  {/* Categories */}
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                     <h3 className="font-bold text-lg mb-4">
                        Danh mục sản phẩm
                     </h3>
                     <div className="space-y-2">
                        <label className="flex items-center cursor-pointer">
                           <input
                              type="checkbox"
                              checked={selectedCategory === ""}
                              onChange={() => setSelectedCategory("")}
                              className="w-4 h-4 cursor-pointer"
                           />
                           <span className="ml-3 text-gray-700">
                              Tất cả danh mục
                           </span>
                        </label>
                        {categories.map((category) => (
                           <label
                              key={category._id}
                              className="flex items-center cursor-pointer"
                           >
                              <input
                                 type="checkbox"
                                 checked={selectedCategory === category._id}
                                 onChange={() =>
                                    setSelectedCategory(category._id)
                                 }
                                 className="w-4 h-4 cursor-pointer"
                              />
                              <span className="ml-3 text-gray-700">
                                 {category.name}
                              </span>
                           </label>
                        ))}
                     </div>
                  </div>
               </div>

               {/* Main Content */}
               <div className="lg:col-span-3">
                  {/* Controls */}
                  <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                     <span className="text-gray-600 text-sm">
                        Hiển thị {startIndex + 1} -{" "}
                        {Math.min(endIndex, filteredProducts.length)} của{" "}
                        {filteredProducts.length} sản phẩm
                     </span>
                     <div className="flex items-center gap-4 flex-wrap">
                        <div>
                           <label className="text-sm text-gray-600 mr-2">
                              Sắp xếp:
                           </label>
                           <select
                              value={sortBy}
                              onChange={(e) => setSortBy(e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                           >
                              <option value="latest">Mới nhất</option>
                              <option value="price-low">
                                 Giá: Thấp đến Cao
                              </option>
                              <option value="price-high">
                                 Giá: Cao đến Thấp
                              </option>
                              <option value="popular">Phổ biến nhất</option>
                           </select>
                        </div>
                        <div>
                           <label className="text-sm text-gray-600 mr-2">
                              Hiển thị:
                           </label>
                           <select
                              value={itemsPerPage}
                              onChange={(e) => {
                                 setItemsPerPage(Number(e.target.value));
                                 setCurrentPage(1);
                              }}
                              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                           >
                              <option value={12}>12 Sản phẩm</option>
                              <option value={20}>20 Sản phẩm</option>
                              <option value={30}>30 Sản phẩm</option>
                           </select>
                        </div>
                        <div className="flex gap-2">
                           <button
                              onClick={() => setViewMode("grid")}
                              className={`p-2 rounded ${
                                 viewMode === "grid"
                                    ? "bg-gray-900 text-white"
                                    : "bg-gray-200 text-gray-700"
                              }`}
                           >
                              ⊞
                           </button>
                           <button
                              onClick={() => setViewMode("list")}
                              className={`p-2 rounded ${
                                 viewMode === "list"
                                    ? "bg-gray-900 text-white"
                                    : "bg-gray-200 text-gray-700"
                              }`}
                           >
                              ≡
                           </button>
                        </div>
                     </div>
                  </div>

                  {/* Products */}
                  {loading ? (
                     <div className="text-center py-12">
                        <p className="text-gray-500">Đang tải...</p>
                     </div>
                  ) : paginatedProducts.length === 0 ? (
                     <div className="text-center py-12">
                        <p className="text-gray-500">Không có sản phẩm nào</p>
                     </div>
                  ) : viewMode === "grid" ? (
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {paginatedProducts.map((product) => {
                           const mainVariant = product.variants[0];
                           const discount = getDiscountPercent(
                              mainVariant.price,
                              mainVariant.sale_price
                           );

                           return (
                              <Link
                                 to={`/products/slug/${product.slug}`}
                                 key={product._id}
                                 className="bg-white rounded-lg shadow-sm hover:shadow-lg transition"
                              >
                                 <div className="relative overflow-hidden bg-gray-100 rounded-t-lg">
                                    <img
                                       src={product.image}
                                       alt={product.name}
                                       className="w-full h-56 object-cover hover:scale-110 transition duration-300"
                                    />
                                    {discount > 0 && (
                                       <span className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                                          {discount}%
                                       </span>
                                    )}
                                    <button className="absolute top-3 right-3 bg-white rounded-full p-2 hover:bg-gray-100 transition">
                                       ♡
                                    </button>
                                 </div>
                                 <div className="p-4">
                                    {product.flags.length > 0 && (
                                       <div className="flex flex-wrap gap-1 mb-2">
                                          {product.flags.map((flag) => (
                                             <span
                                                key={flag.slug}
                                                className="text-xs px-2 py-1 rounded-full"
                                                style={{
                                                   backgroundColor:
                                                      flag.color + "20",
                                                   color: flag.color,
                                                }}
                                             >
                                                {flag.icon}{" "}
                                                {flag.name.replace(/_/g, " ")}
                                             </span>
                                          ))}
                                       </div>
                                    )}
                                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                                       {product.name}
                                    </h3>
                                    <div className="flex items-center gap-2 mb-3">
                                       <div className="flex gap-0.5">
                                          {product.metrics?.rating_avg
                                             ? renderStars(
                                                  product.metrics?.rating_avg
                                               )
                                             : renderStars(0)}
                                       </div>
                                       <span className="text-xs text-gray-500">
                                          {product.metrics?.rating_count || 0}
                                       </span>
                                    </div>
                                    <div className="flex items-center gap-2 mb-4">
                                       <span className="text-lg font-bold text-red-600">
                                          ${mainVariant.sale_price.toFixed(2)}
                                       </span>
                                       {mainVariant.sale_price &&
                                          mainVariant.price && (
                                             <span className="text-sm text-gray-500 line-through">
                                                ${mainVariant.price.toFixed(2)}
                                             </span>
                                          )}
                                    </div>
                                    {mainVariant.stock > 0 ? (
                                       <button className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 transition text-sm font-medium">
                                          IN STOCK
                                       </button>
                                    ) : (
                                       <button className="w-full bg-gray-300 text-gray-700 py-2 rounded text-sm font-medium cursor-not-allowed">
                                          OUT OF STOCK
                                       </button>
                                    )}
                                 </div>
                              </Link>
                           );
                        })}
                     </div>
                  ) : (
                     <div className="space-y-4">
                        {paginatedProducts.map((product) => {
                           const mainVariant = product.variants[0];
                           const discount = getDiscountPercent(
                              mainVariant.price,
                              mainVariant.sale_price
                           );

                           return (
                              <div
                                 key={product._id}
                                 className="bg-white rounded-lg shadow-sm p-4 flex gap-4"
                              >
                                 <div className="relative w-40 h-40 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                                    <img
                                       src={product.image}
                                       alt={product.name}
                                       className="w-full h-full object-cover"
                                    />
                                    {discount > 0 && (
                                       <span className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                                          {discount}%
                                       </span>
                                    )}
                                 </div>
                                 <div className="flex-1">
                                    <h3 className="font-semibold text-gray-900 mb-2">
                                       {product.name}
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                       {product.description}
                                    </p>
                                    <div className="flex items-center gap-2 mb-3">
                                       <div className="flex gap-0.5">
                                          {product.metrics?.rating_avg
                                             ? renderStars(
                                                  product.metrics.rating_avg
                                               )
                                             : renderStars(0)}
                                       </div>
                                       <span className="text-xs text-gray-500">
                                          ({product.metrics?.rating_count || 0})
                                       </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                       <div className="flex items-center gap-2">
                                          <span className="text-lg font-bold text-red-600">
                                             $
                                             {mainVariant.sale_price.toFixed(2)}
                                          </span>
                                          {mainVariant.sale_price &&
                                             mainVariant.price && (
                                                <span className="text-sm text-gray-500 line-through">
                                                   $
                                                   {mainVariant.price.toFixed(
                                                      2
                                                   )}
                                                </span>
                                             )}
                                       </div>
                                       {mainVariant.stock > 0 ? (
                                          <button className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition text-sm font-medium">
                                             🛒 Add to Cart
                                          </button>
                                       ) : (
                                          <span className="text-gray-500 text-sm">
                                             Out of Stock
                                          </span>
                                       )}
                                    </div>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                     <div className="flex justify-center items-center gap-2 mt-8">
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
                           { length: totalPages },
                           (_, i) => i + 1
                        ).map((page) => (
                           <button
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`px-3 py-2 border rounded-lg text-sm transition ${
                                 currentPage === page
                                    ? "bg-gray-900 text-white border-gray-900"
                                    : "border-gray-300 hover:bg-gray-100"
                              }`}
                           >
                              {page}
                           </button>
                        ))}
                        <button
                           onClick={() =>
                              setCurrentPage(
                                 Math.min(totalPages, currentPage + 1)
                              )
                           }
                           disabled={currentPage === totalPages}
                           className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                           Next →
                        </button>
                     </div>
                  )}
               </div>
            </div>
         </div>
      </div>
   );
};

export default ProductsPage;
