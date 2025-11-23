import React, { useEffect, useState, useCallback } from "react";
import { CategoryService } from "../../../services/category.service";

interface ICategory {
   id: string;
   name: string;
   slug: string;
   image: string;
   createdAt?: string;
}

const CategoriesAdmin: React.FC = () => {
   const [categories, setCategories] = useState<ICategory[]>([]);
   const [totalItems, setTotalItems] = useState(0);

   const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const [successMessage, setSuccessMessage] = useState<string | null>(null);
   const [showForm, setShowForm] = useState(false);
   const [isSaving, setIsSaving] = useState(false);

   const [filters, setFilters] = useState({
      page: 1,
      limit: 10,
      sortBy: "createdAt" as "name" | "createdAt",
      sortOrder: "desc" as "asc" | "desc",
   });

   const [tempSearch, setTempSearch] = useState("");

   const [editingId, setEditingId] = useState<string | null>(null);
   const [selectedIds, setSelectedIds] = useState<string[]>([]);
   const [formData, setFormData] = useState({
      name: "",
      slug: "",
      image: null as File | null,
   });
   const [imagePreview, setImagePreview] = useState<string | null>(null);

   const loadCategories = useCallback(
      async (filterParams?: any) => {
         setLoading(true);
         setError(null);
         try {
            const params = filterParams || filters;
            const response = await CategoryService.getAll(params);
            setCategories(response.data);
            setTotalItems(response.pagination.total);
            setFilters(params);
         } catch (err) {
            const errorMsg =
               err instanceof Error ? err.message : "Lỗi khi tải danh mục";
            setError(errorMsg);
         } finally {
            setLoading(false);
         }
      },
      [filters]
   );

   useEffect(() => {
      loadCategories();
   }, []);

   const handleFilterClick = () => {
      loadCategories({
         ...filters,
         search: tempSearch,
         page: 1,
      });
   };

   const handleResetFilter = () => {
      setTempSearch("");
      loadCategories({
         ...filters,
         search: "",
         page: 1,
      });
   };

   const handlePageChange = (page: number) => {
      loadCategories({
         ...filters,
         page,
      });
   };

   const handleLimitChange = (limit: number) => {
      loadCategories({
         ...filters,
         limit,
         page: 1,
      });
   };

   const handleSort = (sortBy: "name" | "createdAt") => {
      const newSortOrder =
         filters.sortBy === sortBy && filters.sortOrder === "desc"
            ? "asc"
            : "desc";
      loadCategories({
         ...filters,
         sortBy,
         sortOrder: newSortOrder as "asc" | "desc",
      });
   };

   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
         if (file.size > 5 * 1024 * 1024) {
            setError("Kích thước file không vượt quá 5MB");
            return;
         }
         if (!file.type.startsWith("image/")) {
            setError("File phải là hình ảnh");
            return;
         }

         setFormData({ ...formData, image: file });

         const reader = new FileReader();
         reader.onloadend = () => {
            setImagePreview(reader.result as string);
         };
         reader.readAsDataURL(file);
         setError(null);
      }
   };

   const handleAddNew = () => {
      setEditingId(null);
      setFormData({ name: "", slug: "", image: null });
      setImagePreview(null);
      setShowForm(true);
      setError(null);
   };

   const handleEdit = (category: ICategory) => {
      setEditingId(category.id);
      setFormData({
         name: category.name,
         slug: category.slug,
         image: null,
      });
      setImagePreview(`/images/${category.image}`);
      setShowForm(true);
      setError(null);
   };

   const handleSave = async () => {
      setError(null);

      if (!formData.name.trim()) {
         setError("Tên danh mục không được để trống");
         return;
      }

      if (!formData.slug.trim()) {
         setError("Slug không được để trống");
         return;
      }

      if (!editingId && !formData.image) {
         setError("Vui lòng chọn hình ảnh");
         return;
      }

      try {
         setIsSaving(true);

         const data = new FormData();
         data.append("name", formData.name.trim());
         data.append("slug", formData.slug.trim().toLowerCase());
         if (formData.image) {
            data.append("image", formData.image);
         }

         if (editingId) {
            await CategoryService.update(editingId, data);
            setSuccessMessage("Cập nhật danh mục thành công");
         } else {
            await CategoryService.create(data);
            setSuccessMessage("Thêm danh mục thành công");
         }

         setShowForm(false);
         setFormData({ name: "", slug: "", image: null });
         setImagePreview(null);
         setSelectedIds([]);
         await loadCategories();

         setTimeout(() => setSuccessMessage(null), 3000);
      } catch (err) {
         const errorMsg =
            err instanceof Error ? err.message : "Lỗi khi lưu danh mục";
         setError(errorMsg);
      } finally {
         setIsSaving(false);
      }
   };

   const handleDelete = async (id: string) => {
      if (!window.confirm("Bạn có chắc chắn muốn xóa danh mục này?")) {
         return;
      }

      try {
         setError(null);
         await CategoryService.delete(id);
         setSuccessMessage("Xóa danh mục thành công");
         setSelectedIds(selectedIds.filter((sid) => sid !== id));
         await loadCategories();
         setTimeout(() => setSuccessMessage(null), 3000);
      } catch (err) {
         const errorMsg =
            err instanceof Error ? err.message : "Lỗi khi xóa danh mục";
         setError(errorMsg);
      }
   };

   const handleDeleteSelected = async () => {
      if (selectedIds.length === 0) {
         setError("Vui lòng chọn ít nhất một danh mục");
         return;
      }

      

      if (
         !window.confirm(
            `Bạn có chắc chắn muốn xóa ${selectedIds.length} danh mục?`
         )
      ) {
         return;
      }

      try {
         setError(null);
         await CategoryService.deleteMultiple(selectedIds);
         setSuccessMessage(`Đã xóa ${selectedIds.length} danh mục thành công`);
         setSelectedIds([]);
         await loadCategories();
         setTimeout(() => setSuccessMessage(null), 3000);
      } catch (err) {
         const errorMsg =
            err instanceof Error ? err.message : "Lỗi khi xóa danh mục";
         setError(errorMsg);
      }
   };

   const handleSelectAll = () => {
      if (selectedIds.length === categories.length) {
         setSelectedIds([]);
      } else {
         setSelectedIds(categories.map((cat) => cat.id));
      }
   };

   const handleSelectCategory = (id: string) => {
      setSelectedIds((prev) =>
         prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
      );
   };

   const totalPages = Math.ceil(totalItems / (filters.limit || 10));

   if (loading && categories.length === 0) {
      return (
         <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
               <p className="text-gray-600">Đang tải danh mục...</p>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gray-50">
         <div className="px-6 py-8">
            {error && (
               <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
               </div>
            )}
            {successMessage && (
               <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-sm">
                  {successMessage}
               </div>
            )}

            <div className="mb-8">
               <div className="flex items-center justify-between mb-6">
                  <div>
                     <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                        Quản lý danh mục
                     </h1>
                     <p className="text-sm text-gray-500">
                        Tổng cộng: {totalItems} danh mục
                     </p>
                  </div>
                  <button
                     onClick={handleAddNew}
                     className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2"
                  >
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
                     Thêm danh mục
                  </button>
               </div>

               {/* Modal Form */}
               {showForm && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                     <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-semibold mb-4">
                           {editingId
                              ? "Chỉnh sửa danh mục"
                              : "Thêm danh mục mới"}
                        </h2>

                        {error && (
                           <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                              {error}
                           </div>
                        )}

                        <div className="space-y-4">
                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                 Tên danh mục
                              </label>
                              <input
                                 type="text"
                                 value={formData.name}
                                 onChange={(e) =>
                                    setFormData({
                                       ...formData,
                                       name: e.target.value,
                                    })
                                 }
                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                 placeholder="Nhập tên danh mục"
                              />
                           </div>

                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                 Slug
                              </label>
                              <input
                                 type="text"
                                 value={formData.slug}
                                 onChange={(e) =>
                                    setFormData({
                                       ...formData,
                                       slug: e.target.value.toLowerCase(),
                                    })
                                 }
                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                 placeholder="ví dụ: thoi-trang"
                              />
                           </div>

                           <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                 Hình ảnh
                              </label>
                              {imagePreview && (
                                 <div className="mb-3">
                                    <img
                                       src={imagePreview}
                                       alt="preview"
                                       className="w-full h-40 object-cover rounded-lg border border-gray-200"
                                    />
                                 </div>
                              )}
                              <input
                                 type="file"
                                 accept="image/*"
                                 onChange={handleImageChange}
                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                 Dung lượng tối đa: 5MB
                              </p>
                           </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                           <button
                              onClick={() => {
                                 setShowForm(false);
                                 setEditingId(null);
                                 setFormData({
                                    name: "",
                                    slug: "",
                                    image: null,
                                 });
                                 setImagePreview(null);
                              }}
                              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
                           >
                              Hủy
                           </button>
                           <button
                              onClick={handleSave}
                              disabled={
                                 isSaving || !formData.name || !formData.slug
                              }
                              className="flex-1 px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg font-medium"
                           >
                              {isSaving ? "Đang lưu..." : "Lưu"}
                           </button>
                        </div>
                     </div>
                  </div>
               )}

               {/* Filters */}
               <div className="bg-white rounded-lg border border-gray-200 p-5">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                     <div className="md:col-span-2">
                        <div className="relative">
                           <svg
                              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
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
                           <input
                              type="text"
                              placeholder="Tìm kiếm danh mục..."
                              value={tempSearch}
                              onChange={(e) => setTempSearch(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                           />
                        </div>
                     </div>

                     <select
                        value={filters.sortBy}
                        onChange={(e) => handleSort(e.target.value as any)}
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                     >
                        <option value="createdAt">Ngày tạo</option>
                        <option value="name">Tên A-Z</option>
                     </select>

                     <select
                        value={filters.limit}
                        onChange={(e) =>
                           handleLimitChange(Number(e.target.value))
                        }
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                     >
                        <option value={5}>5 / trang</option>
                        <option value={10}>10 / trang</option>
                        <option value={20}>20 / trang</option>
                     </select>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                     <div className="text-sm text-gray-600">
                        Hiển thị:{" "}
                        <span className="font-medium">{categories.length}</span>{" "}
                        / {totalItems}
                     </div>

                     <div className="flex items-center gap-2">
                        <button
                           onClick={handleFilterClick}
                           className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                        >
                           Lọc
                        </button>
                        <button
                           onClick={handleResetFilter}
                           className="px-4 py-1.5 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg"
                        >
                           Đặt lại
                        </button>

                        {selectedIds.length > 0 && (
                           <>
                              <div className="text-sm text-gray-600 font-medium ml-4">
                                 {selectedIds.length} đã chọn
                              </div>
                              <button
                                 onClick={handleDeleteSelected}
                                 className="text-sm text-red-600 hover:text-red-700 font-medium hover:underline"
                              >
                                 Xóa
                              </button>
                           </>
                        )}
                     </div>
                  </div>
               </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
               <div className="overflow-x-auto">
                  <table className="w-full">
                     <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                           <th className="w-12 px-6 py-3">
                              <input
                                 type="checkbox"
                                 checked={
                                    selectedIds.length === categories.length &&
                                    categories.length > 0
                                 }
                                 onChange={handleSelectAll}
                                 className="w-4 h-4 text-blue-600 rounded"
                              />
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Danh mục
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Slug
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Hình ảnh
                           </th>
                           <th className="w-20 px-6 py-3"></th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                        {categories.length === 0 ? (
                           <tr>
                              <td
                                 colSpan={5}
                                 className="px-6 py-8 text-center text-gray-500 text-sm"
                              >
                                 Không có danh mục nào
                              </td>
                           </tr>
                        ) : (
                           categories.map((cat) => (
                              <tr key={cat.id} className="hover:bg-gray-50">
                                 <td className="px-6 py-4">
                                    <input
                                       type="checkbox"
                                       checked={selectedIds.includes(cat.id)}
                                       onChange={() =>
                                          handleSelectCategory(cat.id)
                                       }
                                       className="w-4 h-4 text-blue-600 rounded"
                                    />
                                 </td>
                                 <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                       <img
                                          src={`/images/${cat.image}`}
                                          alt={cat.name}
                                          className="w-10 h-10 rounded object-cover border border-gray-200"
                                          onError={(e) => {
                                             e.currentTarget.src =
                                                "https://via.placeholder.com/40";
                                          }}
                                       />
                                       <div>
                                          <div className="font-medium text-gray-900 text-sm">
                                             {cat.name}
                                          </div>
                                          <div className="text-xs text-gray-500">
                                             {cat.id.substring(0, 8)}
                                          </div>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-4">
                                    <code className="bg-gray-100 px-2.5 py-1.5 rounded text-xs font-mono">
                                       {cat.slug}
                                    </code>
                                 </td>
                                 <td className="px-6 py-4">
                                    <img
                                       src={`/images/${cat.image}`}
                                       alt={cat.name}
                                       className="w-12 h-12 rounded object-cover border border-gray-200"
                                       onError={(e) => {
                                          e.currentTarget.src =
                                             "https://via.placeholder.com/48";
                                       }}
                                    />
                                 </td>
                                 <td className="px-6 py-4">
                                    <div className="flex gap-2">
                                       <button
                                          onClick={() => handleEdit(cat)}
                                          className="text-blue-600 hover:text-blue-700 text-sm px-2.5 py-1 hover:bg-blue-50 rounded font-medium"
                                       >
                                          Sửa
                                       </button>
                                       <button
                                          onClick={() => handleDelete(cat.id)}
                                          className="text-red-600 hover:text-red-700 text-sm px-2.5 py-1 hover:bg-red-50 rounded font-medium"
                                       >
                                          Xóa
                                       </button>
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
                        Trang{" "}
                        <span className="font-medium">{filters.page}</span> /{" "}
                        <span className="font-medium">{totalPages}</span>
                     </div>

                     <div className="flex items-center gap-2">
                        <button
                           onClick={() =>
                              handlePageChange(Math.max(filters.page - 1, 1))
                           }
                           disabled={filters.page === 1}
                           className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                        >
                           Trước
                        </button>

                        <div className="flex items-center gap-1">
                           {Array.from(
                              { length: totalPages },
                              (_, i) => i + 1
                           ).map((page) => (
                              <button
                                 key={page}
                                 onClick={() => handlePageChange(page)}
                                 className={`w-9 h-9 text-sm font-medium rounded-lg ${
                                    filters.page === page
                                       ? "bg-blue-600 text-white"
                                       : "text-gray-700 bg-white border border-gray-200 hover:bg-gray-100"
                                 }`}
                              >
                                 {page}
                              </button>
                           ))}
                        </div>

                        <button
                           onClick={() =>
                              handlePageChange(
                                 Math.min(filters.page + 1, totalPages)
                              )
                           }
                           disabled={filters.page === totalPages}
                           className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                        >
                           Tiếp
                        </button>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default CategoriesAdmin;
