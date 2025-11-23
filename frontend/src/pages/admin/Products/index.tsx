import React, {
   useState,
   useMemo,
   useRef,
   useEffect,
   type ChangeEvent,
} from "react";
import { ProductService } from "../../../services/product.service";
import ProductForm from "./ProductForm";

// Type Definitions
interface Flag {
   name: string;
   slug: string;
   icon: string;
}

interface Category {
   name: string;
   slug: string;
}

interface Variant {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   stock: number;
}

interface Metrics {
   views?: number;
   sold_count?: number;
   rating_avg?: number;
   rating_count?: number;
}

interface Product {
   _id: string;
   name: string;
   slug: string;
   description: string;
   status: "published" | "draft";
   deleted: boolean;
   is_featured: boolean;
   image: string;
   createdAt: string;
   updatedAt: string;
   metrics: Metrics;
   variants: Variant[];
   category_id: Category;
   flags: Flag[];
}

type SortOption =
   | "newest"
   | "oldest"
   | "name-asc"
   | "name-desc"
   | "sales"
   | "views";
type StatusFilter = "all" | "published" | "draft";

// SVG Icons
const SearchIcon = () => (
   <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
   >
      <path
         strokeLinecap="round"
         strokeLinejoin="round"
         strokeWidth={2}
         d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
   </svg>
);

const PlusIcon = () => (
   <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
   >
      <path
         strokeLinecap="round"
         strokeLinejoin="round"
         strokeWidth={2}
         d="M12 4v16m8-8H4"
      />
   </svg>
);

const MoreIcon = () => (
   <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
   >
      <path
         strokeLinecap="round"
         strokeLinejoin="round"
         strokeWidth={2}
         d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
      />
   </svg>
);

const EditIcon = () => (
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
         d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
   </svg>
);

const TrashIcon = () => (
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
         d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
   </svg>
);

const CopyIcon = () => (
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
         d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
      />
   </svg>
);

const EyeIcon = () => (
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
         d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
         strokeLinecap="round"
         strokeLinejoin="round"
         strokeWidth={2}
         d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
   </svg>
);

const ChevronLeft = () => (
   <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
   >
      <path
         strokeLinecap="round"
         strokeLinejoin="round"
         strokeWidth={2}
         d="M15 19l-7-7 7-7"
      />
   </svg>
);

const ChevronRight = () => (
   <svg
      className="w-5 h-5"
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
);

const ProductsAdmin: React.FC = () => {
   const [products, setProducts] = useState<Product[]>([]);
   const [loading, setLoading] = useState<boolean>(false);
   const [error, setError] = useState<string | null>(null);

   // Input states - chưa gửi request
   const [inputSearchTerm, setInputSearchTerm] = useState<string>("");
   const [inputStatusFilter, setInputStatusFilter] =
      useState<StatusFilter>("all");
   const [inputCategoryFilter, setInputCategoryFilter] =
      useState<string>("all");
   const [inputShowDeleted, setInputShowDeleted] = useState<boolean>(false);
   const [inputSortBy, setInputSortBy] = useState<SortOption>("newest");

   // Applied states - đã gửi request
   const [searchTerm, setSearchTerm] = useState<string>("");
   const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
   const [categoryFilter, setCategoryFilter] = useState<string>("all");
   const [showDeleted, setShowDeleted] = useState<boolean>(false);
   const [sortBy, setSortBy] = useState<SortOption>("newest");

   const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
   const [currentPage, setCurrentPage] = useState<number>(1);
   const [openMenuId, setOpenMenuId] = useState<string | null>(null);
   const [totalProducts, setTotalProducts] = useState<number>(0);

   const [currentView, setCurrentView] = useState<"list" | "form">("list");
   const [editingProductId, setEditingProductId] = useState<string | null>(
      null
   );
   const menuRef = useRef<HTMLDivElement>(null);
   const itemsPerPage = 5;

   // Fetch products từ backend
   const fetchProducts = async () => {
      try {
         setLoading(true);
         setError(null);

         const response = await ProductService.getAllProducts({
            page: currentPage,
            limit: itemsPerPage,
            search: searchTerm || undefined,
            status: statusFilter,
            category: categoryFilter,
            sortBy: sortBy,
            showDeleted: showDeleted,
         });

         if (response.status === "success") {
            setProducts(response.data);
            setTotalProducts(response.pagination?.total || 0);
         } else {
            setError("Lỗi khi tải sản phẩm");
         }
      } catch (err) {
         setError(err instanceof Error ? err.message : "Lỗi không xác định");
         console.error("Error fetching products:", err);
      } finally {
         setLoading(false);
      }
   };

   const handleDeleteProduct = async (productId: string) => {
      if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
         return;
      }

      try {
         const response = await fetch(
            `http://localhost:5000/api/v1/products/${productId}`,
            {
               method: "DELETE",
               headers: {
                  "Content-Type": "application/json",
                  // Thêm token nếu cần
                  Authorization: `Bearer ${localStorage.getItem("authToken")}`,
               },
            }
         );

         const data = await response.json();

         if (response.ok && data.status === "success") {
            alert("Xóa sản phẩm thành công!");
            fetchProducts();
            setOpenMenuId(null);
         } else {
            alert(data.message || "Không thể xóa sản phẩm");
         }
      } catch (error) {
         console.error("Error deleting product:", error);
         alert("Có lỗi xảy ra khi xóa sản phẩm");
      }
   };

   // Gọi API khi applied filters thay đổi
   useEffect(() => {
      setCurrentPage(1); // Reset về trang 1 khi filter thay đổi
   }, [searchTerm, statusFilter, categoryFilter, showDeleted, sortBy]);

   useEffect(() => {
      fetchProducts();
   }, [
      currentPage,
      searchTerm,
      statusFilter,
      categoryFilter,
      showDeleted,
      sortBy,
   ]);

   // Click outside để đóng menu
   useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
         if (
            menuRef.current &&
            !menuRef.current.contains(event.target as Node)
         ) {
            setOpenMenuId(null);
         }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
         document.removeEventListener("mousedown", handleClickOutside);
   }, []);

   const categories = useMemo<string[]>(() => {
      const cats = new Set(products.map((p) => p.category_id.name));
      return Array.from(cats);
   }, [products]);

   // Nút Tìm kiếm
   const handleSearch = () => {
      setSearchTerm(inputSearchTerm);
   };

   // Nút Lọc
   const handleApplyFilter = () => {
      setStatusFilter(inputStatusFilter);
      setCategoryFilter(inputCategoryFilter);
      setShowDeleted(inputShowDeleted);
      setSortBy(inputSortBy);
   };

   // Reset filter
   const handleResetFilter = () => {
      setInputSearchTerm("");
      setInputStatusFilter("all");
      setInputCategoryFilter("all");
      setInputShowDeleted(false);
      setInputSortBy("newest");

      setSearchTerm("");
      setStatusFilter("all");
      setCategoryFilter("all");
      setShowDeleted(false);
      setSortBy("newest");
   };

   const filteredProducts = products;
   const totalPages = Math.ceil(totalProducts / itemsPerPage);
   const paginatedProducts = filteredProducts;

   const handleSelectAll = (e: ChangeEvent<HTMLInputElement>): void => {
      if (e.target.checked) {
         setSelectedProducts(paginatedProducts.map((p) => p._id));
      } else {
         setSelectedProducts([]);
      }
   };

   const handleSelectProduct = (id: string): void => {
      setSelectedProducts((prev) =>
         prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
      );
   };

   const getTotalStock = (variants: Variant[]): number => {
      return variants.reduce((sum, v) => sum + v.stock, 0);
   };

   const getStockColorClass = (stock: number): string => {
      if (stock > 50)
         return "bg-emerald-50 text-emerald-700 border-emerald-200";
      if (stock > 20) return "bg-amber-50 text-amber-700 border-amber-200";
      return "bg-rose-50 text-rose-700 border-rose-200";
   };

   const toggleMenu = (id: string) => {
      setOpenMenuId(openMenuId === id ? null : id);
   };

   // Loading state
   if (loading && currentPage === 1) {
      return (
         <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
               <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
               <p className="mt-4 text-gray-600">Đang tải sản phẩm...</p>
            </div>
         </div>
      );
   }

   // Error state
   if (error) {
      return (
         <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
               <p className="text-red-600 font-medium">{error}</p>
               <button
                  onClick={() => fetchProducts()}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
               >
                  Thử lại
               </button>
            </div>
         </div>
      );
   }
   console.log(editingProductId);

   if (currentView === "form") {
      return (
         <ProductForm
            productId={editingProductId}
            onSave={() => {
               setCurrentView("list");
               setEditingProductId(null);
               fetchProducts();
            }}
            onCancel={() => {
               setCurrentView("list");
               setEditingProductId(null);
            }}
         />
      );
   }

   return (
      <div className="min-h-screen bg-gray-50">
         <div className="mx-auto px-6 py-8">
            {/* Header */}
            <div className="mb-8">
               <div className="flex items-center justify-between mb-6">
                  <div>
                     <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                        Quản lý sản phẩm
                     </h1>
                     <p className="text-sm text-gray-500">
                        {totalProducts} sản phẩm
                     </p>
                  </div>
                  <button
                     className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm"
                     onClick={() => {
                        setEditingProductId(null);
                        setCurrentView("form");
                     }}
                  >
                     <PlusIcon />
                     Thêm sản phẩm
                  </button>
               </div>

               {/* Filters */}
               <div className="bg-white rounded-lg border border-gray-200 p-5">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                     {/* Search */}
                     <div className="md:col-span-2">
                        <div className="relative">
                           <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                              <SearchIcon />
                           </div>
                           <input
                              type="text"
                              placeholder="Tìm kiếm sản phẩm..."
                              value={inputSearchTerm}
                              onChange={(e) =>
                                 setInputSearchTerm(e.target.value)
                              }
                              onKeyDown={(e) =>
                                 e.key === "Enter" && handleSearch()
                              }
                              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                           />
                        </div>
                     </div>

                     {/* Status Filter */}
                     <select
                        value={inputStatusFilter}
                        onChange={(e) =>
                           setInputStatusFilter(e.target.value as StatusFilter)
                        }
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     >
                        <option value="all">Tất cả trạng thái</option>
                        <option value="published">Đã xuất bản</option>
                        <option value="draft">Bản nháp</option>
                     </select>

                     {/* Category Filter */}
                     <select
                        value={inputCategoryFilter}
                        onChange={(e) => setInputCategoryFilter(e.target.value)}
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     >
                        <option value="all">Tất cả danh mục</option>
                        {categories.map((cat) => (
                           <option key={cat} value={cat}>
                              {cat}
                           </option>
                        ))}
                     </select>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                     <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                           <input
                              type="checkbox"
                              checked={inputShowDeleted}
                              onChange={(e) =>
                                 setInputShowDeleted(e.target.checked)
                              }
                              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                           />
                           <span className="text-sm text-gray-600">
                              Hiển thị đã xóa
                           </span>
                        </label>

                        {selectedProducts.length > 0 && (
                           <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                              <span className="text-sm text-gray-600 font-medium">
                                 {selectedProducts.length} đã chọn
                              </span>
                              <button className="text-sm text-red-600 hover:text-red-700 font-medium">
                                 Xóa
                              </button>
                              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                 Đổi trạng thái
                              </button>
                           </div>
                        )}
                     </div>

                     <select
                        value={inputSortBy}
                        onChange={(e) =>
                           setInputSortBy(e.target.value as SortOption)
                        }
                        className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     >
                        <option value="newest">Mới nhất</option>
                        <option value="oldest">Cũ nhất</option>
                        <option value="name-asc">Tên A-Z</option>
                        <option value="name-desc">Tên Z-A</option>
                        <option value="sales">Bán chạy nhất</option>
                        <option value="views">Xem nhiều nhất</option>
                     </select>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                     <button
                        onClick={handleSearch}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                     >
                        Tìm kiếm
                     </button>
                     <button
                        onClick={handleApplyFilter}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                     >
                        Lọc
                     </button>
                     <button
                        onClick={handleResetFilter}
                        className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                     >
                        Đặt lại
                     </button>
                  </div>
               </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
               <div className="overflow-x-auto">
                  <table className="w-full">
                     <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                           <th className="w-12 px-6 py-3">
                              <input
                                 type="checkbox"
                                 checked={
                                    selectedProducts.length ===
                                       paginatedProducts.length &&
                                    paginatedProducts.length > 0
                                 }
                                 onChange={handleSelectAll}
                                 className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                              />
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Sản phẩm
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Danh mục
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Giá
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Tồn kho
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Thống kê
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Trạng thái
                           </th>
                           <th className="w-16 px-6 py-3"></th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                        {paginatedProducts.length === 0 ? (
                           <tr>
                              <td colSpan={8} className="px-6 py-8 text-center">
                                 <p className="text-gray-500 text-sm">
                                    Không có sản phẩm nào
                                 </p>
                              </td>
                           </tr>
                        ) : (
                           paginatedProducts.map((product) => (
                              <tr
                                 key={product._id}
                                 className={`hover:bg-gray-50 ${
                                    product.deleted
                                       ? "opacity-50 bg-gray-50"
                                       : ""
                                 }`}
                              >
                                 <td className="px-6 py-4">
                                    <input
                                       type="checkbox"
                                       checked={selectedProducts.includes(
                                          product._id
                                       )}
                                       onChange={() =>
                                          handleSelectProduct(product._id)
                                       }
                                       className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                    />
                                 </td>
                                 <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                       <img
                                          src={product.image}
                                          alt={product.name}
                                          className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                                       />
                                       <div className="min-w-0">
                                          <div className="font-medium text-gray-900 text-sm truncate">
                                             {product.name}
                                          </div>
                                          <div className="text-xs text-gray-500 truncate mt-0.5">
                                             {product.slug}
                                          </div>
                                          <div className="flex items-center gap-1.5 mt-1">
                                             {product.is_featured && (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                                   Nổi bật
                                                </span>
                                             )}
                                             {product.flags.map((flag) => (
                                                <span
                                                   key={flag.slug}
                                                   className="text-sm"
                                                   title={flag.name}
                                                >
                                                   {flag.icon}
                                                </span>
                                             ))}
                                          </div>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                                       {product.category_id.name}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4">
                                    <div className="space-y-1">
                                       {product.variants.map((variant, idx) => (
                                          <div key={idx} className="text-sm">
                                             {variant.sale_price <
                                             variant.price ? (
                                                <div className="flex items-center gap-2">
                                                   <span className="font-semibold text-emerald-600">
                                                      ${variant.sale_price}
                                                   </span>
                                                   <span className="text-xs text-gray-400 line-through">
                                                      ${variant.price}
                                                   </span>
                                                </div>
                                             ) : (
                                                <span className="font-semibold text-gray-900">
                                                   ${variant.price}
                                                </span>
                                             )}
                                          </div>
                                       ))}
                                    </div>
                                 </td>
                                 <td className="px-6 py-4">
                                    <span
                                       className={`inline-flex items-center justify-center min-w-[3rem] px-2.5 py-1 rounded-md text-xs font-semibold border ${getStockColorClass(
                                          getTotalStock(product.variants)
                                       )}`}
                                    >
                                       {getTotalStock(product.variants)}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4">
                                    <div className="space-y-1.5">
                                       {product?.metrics?.views && (
                                          <div className="flex items-center gap-2 text-xs text-gray-600">
                                             <EyeIcon />
                                             <span className="font-medium">
                                                {product.metrics.views}
                                             </span>
                                          </div>
                                       )}
                                       {product?.metrics?.sold_count && (
                                          <div className="flex items-center gap-2 text-xs text-gray-600">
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
                                                   d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                                                />
                                             </svg>
                                             <span className="font-medium">
                                                {product.metrics.sold_count}
                                             </span>
                                          </div>
                                       )}
                                       {product.metrics?.rating_avg && (
                                          <div className="flex items-center gap-2 text-xs text-gray-600">
                                             <svg
                                                className="w-4 h-4 text-amber-500 fill-current"
                                                viewBox="0 0 24 24"
                                             >
                                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                             </svg>
                                             <span className="font-medium">
                                                {product.metrics.rating_avg}
                                             </span>
                                             <span className="text-gray-400">
                                                ({product.metrics.rating_count})
                                             </span>
                                          </div>
                                       )}
                                    </div>
                                 </td>
                                 <td className="px-6 py-4">
                                    <div className="space-y-1.5">
                                       <span
                                          className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${
                                             product.status === "published"
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                : "bg-gray-50 text-gray-700 border-gray-200"
                                          }`}
                                       >
                                          {product.status === "published"
                                             ? "Đã xuất bản"
                                             : "Bản nháp"}
                                       </span>
                                       {product.deleted && (
                                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                                             Đã xóa
                                          </span>
                                       )}
                                    </div>
                                 </td>
                                 <td className="px-6 py-4">
                                    <div
                                       className="relative"
                                       ref={
                                          openMenuId === product._id
                                             ? menuRef
                                             : null
                                       }
                                    >
                                       <button
                                          onClick={() =>
                                             toggleMenu(product._id)
                                          }
                                          className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100"
                                       >
                                          <MoreIcon />
                                       </button>

                                       {openMenuId === product._id && (
                                          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                                             <button
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                onClick={() => {
                                                   setEditingProductId(
                                                      product._id
                                                   );
                                                   setCurrentView("form");
                                                }}
                                             >
                                                <EditIcon />
                                                Chỉnh sửa
                                             </button>
                                             <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                <CopyIcon />
                                                Nhân bản
                                             </button>
                                             <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                <EyeIcon />
                                                Xem chi tiết
                                             </button>
                                             <div className="border-t border-gray-100 my-1"></div>
                                             <button
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                                onClick={() =>
                                                   handleDeleteProduct(
                                                      product._id
                                                   )
                                                }
                                             >
                                                <TrashIcon />
                                                Xóa
                                             </button>
                                          </div>
                                       )}
                                    </div>
                                 </td>
                              </tr>
                           ))
                        )}
                     </tbody>
                  </table>
               </div>

               {/* Pagination */}
               <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
                  <div className="flex items-center justify-between">
                     <div className="text-sm text-gray-600">
                        Hiển thị{" "}
                        <span className="font-medium text-gray-900">
                           {(currentPage - 1) * itemsPerPage + 1}
                        </span>{" "}
                        đến{" "}
                        <span className="font-medium text-gray-900">
                           {Math.min(
                              currentPage * itemsPerPage,
                              filteredProducts.length
                           )}
                        </span>{" "}
                        trong tổng số{" "}
                        <span className="font-medium text-gray-900">
                           {filteredProducts.length}
                        </span>{" "}
                        sản phẩm
                     </div>

                     <div className="flex items-center gap-2">
                        <button
                           onClick={() =>
                              setCurrentPage((prev) => Math.max(prev - 1, 1))
                           }
                           disabled={currentPage === 1}
                           className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                           <ChevronLeft />
                           Trước
                        </button>

                        <div className="flex items-center gap-1">
                           {[...Array(totalPages)].map((_, idx) => (
                              <button
                                 key={idx}
                                 onClick={() => setCurrentPage(idx + 1)}
                                 className={`w-9 h-9 text-sm font-medium rounded-lg transition-colors ${
                                    currentPage === idx + 1
                                       ? "bg-blue-600 text-white"
                                       : "text-gray-700 hover:bg-gray-100 bg-white border border-gray-200"
                                 }`}
                              >
                                 {idx + 1}
                              </button>
                           ))}
                        </div>

                        <button
                           onClick={() =>
                              setCurrentPage((prev) =>
                                 Math.min(prev + 1, totalPages)
                              )
                           }
                           disabled={currentPage === totalPages}
                           className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                           Tiếp
                           <ChevronRight />
                        </button>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default ProductsAdmin;
