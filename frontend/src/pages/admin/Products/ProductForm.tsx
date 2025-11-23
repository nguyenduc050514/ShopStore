import React, { useState, useEffect } from "react";
import { ProductService } from "../../../services/product.service";
import { CategoryService } from "../../../services/category.service";
import { AttributeService } from "../../../services/attribute.service";
import { AttributeValueService } from "../../../services/attributeValue.service";
import { FlagService } from "../../../services/flag.service";

interface Attribute {
   _id: string;
   name: string;
   slug: string;
   type: string;
   is_required: boolean;
   is_visible: boolean;
   used_for_variation: boolean;
}

interface AttributeValue {
   _id: string;
   value: string;
   label: string;
   slug: string;
   attribute_id: string;
}

interface Flag {
   _id: string;
   name: string;
   label: string;
   icon: string;
   color: string;
}

interface Category {
   id: string;
   name: string;
   slug: string;
   image: string;
}

interface Variant {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   stock: number;
   currency: string; // Thêm field này
   attributes?: Array<{
      attribute_id: string;
      value_id: string;
   }>;
   gallery?: Array<{
      url: string;
      sort_order: number;
      is_active: boolean;
   }>;
}

interface ProductFormProps {
   productId?: string | null;
   onSave: () => void;
   onCancel: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({
   productId,
   onSave,
   onCancel,
}) => {
   const [loading, setLoading] = useState(true);
   const [saving, setSaving] = useState(false);
   const [categories, setCategories] = useState<Category[]>([]);
   const [attributes, setAttributes] = useState<Attribute[]>([]);
   const [attributeValues, setAttributeValues] = useState<AttributeValue[]>([]);
   const [flags, setFlags] = useState<Flag[]>([]);

   const [formData, setFormData] = useState({
      name: "",
      slug: "",
      description: "",
      image: "",
      category_id: "",
      status: "draft" as "published" | "draft",
      is_featured: false,
      variants: [] as Variant[],
      flags: [] as string[],
   });

   const [uploadingImage, setUploadingImage] = useState(false);
   const [uploadingGallery, setUploadingGallery] = useState<{
      [key: number]: boolean;
   }>({});
   const [error, setError] = useState<string | null>(null);

   // Helper function to transform variant attributes from API response to form structure
   const transformVariantAttributes = (
      variant: any,
      attributesList: Attribute[],
      attributeValuesList: AttributeValue[]
   ): Variant => {
      if (!variant.attributes || !Array.isArray(variant.attributes)) {
         return {
            ...variant,
            attributes: [],
            gallery: variant.gallery || [],
         };
      }

      const transformedAttributes = variant.attributes
         .map((attr: any) => {
            // Find matching attribute by name or slug
            const matchingAttribute = attributesList.find(
               (a) => a.name === attr.name || a.slug === attr.slug
            );
            const attribute_id = matchingAttribute?._id || "";

            // Find matching attribute value by value/label/slug_value, scoped to the attribute
            const matchingValue = attributeValuesList.find(
               (v) =>
                  v.attribute_id === attribute_id &&
                  (v.value === attr.value ||
                     v.label === attr.value ||
                     v.slug === attr.slug_value)
            );
            const value_id = matchingValue?._id || "";

            return attribute_id && value_id ? { attribute_id, value_id } : null;
         })
         .filter(
            (a: any): a is { attribute_id: string; value_id: string } =>
               a !== null
         );

      return {
         ...variant,
         attributes: transformedAttributes,
         gallery: variant.gallery || [],
      };
   };

   // Fetch dữ liệu cần thiết
   useEffect(() => {
      const fetchData = async () => {
         try {
            setLoading(true);
            setError(null);

            // Fetch all required data in parallel
            const [categoriesRes, attributesRes, flagsRes, valuesRes] =
               await Promise.all([
                  CategoryService.getAll({ limit: 100 }),
                  AttributeService.getAll(),
                  FlagService.getAll(),
                  AttributeValueService.getAll(),
               ]);

            setCategories(categoriesRes.data || []);
            setAttributes(attributesRes || []);
            setFlags(flagsRes || []);
            setAttributeValues(valuesRes || []);

            // Nếu edit, fetch product hiện tại and transform
            if (productId) {
               const res = await ProductService.getProductById(productId);
               console.log(res);

               // Transform variants
               const transformedVariants = (res.variants || []).map((v: any) =>
                  transformVariantAttributes(
                     v,
                     attributesRes || [],
                     valuesRes || []
                  )
               );

               // Transform flags: extract _id or fallback to slug/name
               const transformedFlags = (res.flags || [])
                  .map(
                     (f: any) =>
                        f._id ||
                        (typeof f === "string" ? f : f.slug || f.name || "")
                  )
                  .filter((id: string) => id);

               setFormData({
                  name: res.name || "",
                  slug: res.slug || "",
                  description: res.description || "",
                  image: res.image || "",
                  category_id: res.category_id?._id || res.category_id || "",
                  status: res.status || "draft",
                  is_featured: res.is_featured || false,
                  variants: transformedVariants,
                  flags: transformedFlags,
               });
            }
         } catch (err) {
            console.error("Error fetching data:", err);
            setError(
               err instanceof Error ? err.message : "Lỗi khi tải dữ liệu"
            );
         } finally {
            setLoading(false);
         }
      };
      fetchData();
   }, [productId]);

   const handleInputChange = (
      e: React.ChangeEvent<
         HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
   ) => {
      const { name, value, type } = e.target;
      const checked = (e.target as HTMLInputElement).checked;

      setFormData((prev) => ({
         ...prev,
         [name]: type === "checkbox" ? checked : value,
      }));
   };

   const handleAddVariant = () => {
      const newVariant: Variant = {
         name: "",
         sku: "",
         price: 0,
         sale_price: 0,
         stock: 0,
         currency: "USD", // Thêm default currency
         attributes: [],
         gallery: [],
      };
      setFormData((prev) => ({
         ...prev,
         variants: [...prev.variants, newVariant],
      }));
   };

   const handleVariantChange = (index: number, field: string, value: any) => {
      setFormData((prev) => {
         const newVariants = [...prev.variants];
         newVariants[index] = {
            ...newVariants[index],
            [field]: value,
         };
         return { ...prev, variants: newVariants };
      });
   };

   const handleRemoveVariant = (index: number) => {
      setFormData((prev) => ({
         ...prev,
         variants: prev.variants.filter((_, i) => i !== index),
      }));
   };

   const handleFlagToggle = (flagId: string) => {
      setFormData((prev) => ({
         ...prev,
         flags: prev.flags.includes(flagId)
            ? prev.flags.filter((f) => f !== flagId)
            : [...prev.flags, flagId],
      }));
   };

   const handleVariantAttributeChange = (
      variantIndex: number,
      attributeId: string,
      valueId: string
   ) => {
      setFormData((prev) => {
         const newVariants = [...prev.variants];
         const variant = newVariants[variantIndex];

         if (!variant.attributes) {
            variant.attributes = [];
         }

         const existingIndex = variant.attributes.findIndex(
            (a) => a.attribute_id === attributeId
         );

         if (existingIndex >= 0) {
            variant.attributes[existingIndex].value_id = valueId;
         } else {
            variant.attributes.push({
               attribute_id: attributeId,
               value_id: valueId,
            });
         }

         return { ...prev, variants: newVariants };
      });
   };

   // Upload ảnh chính
   const handleMainImageUpload = async (
      e: React.ChangeEvent<HTMLInputElement>
   ) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
         setError("Vui lòng chọn file ảnh");
         return;
      }

      try {
         setUploadingImage(true);
         const formData = new FormData();
         formData.append("images", file);

         // Gọi API upload - thay đổi endpoint phù hợp với backend của bạn
         const response = await fetch("http://localhost:5000/api/v1/upload", {
            method: "POST",
            body: formData,
         });

         if (!response.ok) throw new Error("Upload thất bại");

         const result = await response.json();

         setFormData((prev) => ({
            ...prev,
            image: result.url || result.data?.url,
         }));
      } catch (err) {
         setError(
            "Lỗi khi upload ảnh: " + (err instanceof Error ? err.message : "")
         );
      } finally {
         setUploadingImage(false);
      }
   };

   // Upload ảnh gallery cho variant
   const handleVariantGalleryUpload = async (
      variantIndex: number,
      e: React.ChangeEvent<HTMLInputElement>
   ) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      try {
         setUploadingGallery((prev) => ({ ...prev, [variantIndex]: true }));
         const uploadPromises = Array.from(files).map(async (file) => {
            const formData = new FormData();
            formData.append("images", file);

            const response = await fetch(
               "http://localhost:5000/api/v1/upload",
               {
                  method: "POST",
                  body: formData,
               }
            );

            if (!response.ok) throw new Error("Upload thất bại");
            const result = await response.json();
            return result.url || result.data?.url;
         });

         const urls = await Promise.all(uploadPromises);

         setFormData((prev) => {
            const newVariants = [...prev.variants];
            const variant = newVariants[variantIndex];

            if (!variant.gallery) {
               variant.gallery = [];
            }

            const currentMaxOrder = variant.gallery.reduce(
               (max, img) => Math.max(max, img.sort_order),
               0
            );

            urls.forEach((url, idx) => {
               variant.gallery!.push({
                  url,
                  sort_order: currentMaxOrder + idx + 1,
                  is_active: true,
               });
            });

            return { ...prev, variants: newVariants };
         });
      } catch (err) {
         setError(
            "Lỗi khi upload ảnh gallery: " +
               (err instanceof Error ? err.message : "")
         );
      } finally {
         setUploadingGallery((prev) => ({ ...prev, [variantIndex]: false }));
      }
   };

   // Xóa ảnh từ gallery
   const handleRemoveGalleryImage = (
      variantIndex: number,
      imageIndex: number
   ) => {
      setFormData((prev) => {
         const newVariants = [...prev.variants];
         const variant = newVariants[variantIndex];

         if (variant.gallery) {
            variant.gallery = variant.gallery.filter(
               (_, i) => i !== imageIndex
            );
         }

         return { ...prev, variants: newVariants };
      });
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      console.log(123); // Giữ nguyên để debug

      if (!formData.name || !formData.slug || !formData.category_id) {
         setError("Vui lòng điền tất cả các trường bắt buộc");
         return;
      }

      if (formData.variants.length === 0) {
         setError("Vui lòng thêm ít nhất một biến thể");
         return;
      }

      try {
         setSaving(true);
         setError(null);

         const submitData = {
            ...formData,
            flags: formData.flags.length > 0 ? formData.flags : undefined,
         };
         let res;
         if (productId) {
            res = await ProductService.updateProduct(productId, submitData);
         } else {
            res = await ProductService.createProduct(submitData);
         }

         if (res.status === "success") {
            alert(
               productId
                  ? "Cập nhật sản phẩm thành công!"
                  : "Tạo sản phẩm thành công!"
            );
            onSave();
         } else {
            setError(res.message || "Lỗi khi lưu sản phẩm");
         }
      } catch (err) {
         console.error("Submit error:", err); // Thêm log lỗi chi tiết
         setError(err instanceof Error ? err.message : "Lỗi không xác định");
      } finally {
         setSaving(false);
      }
   };

   if (loading) {
      return (
         <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
               <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
               <p className="mt-4 text-gray-600">Đang tải...</p>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gray-50 py-8">
         <div className="px-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
               <h1 className="text-2xl font-bold mb-6">
                  {productId ? "Chỉnh sửa sản phẩm" : "Tạo sản phẩm mới"}
               </h1>

               {error && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                     {error}
                  </div>
               )}

               <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Basic Info */}
                  <div className="space-y-4">
                     <h2 className="text-lg font-semibold">Thông tin cơ bản</h2>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                           Tên sản phẩm *
                        </label>
                        <input
                           type="text"
                           name="name"
                           value={formData.name}
                           onChange={handleInputChange}
                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                           required
                        />
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                           Slug *
                        </label>
                        <input
                           type="text"
                           name="slug"
                           value={formData.slug}
                           onChange={handleInputChange}
                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                           required
                        />
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                           Mô tả
                        </label>
                        <textarea
                           name="description"
                           value={formData.description}
                           onChange={handleInputChange}
                           rows={4}
                           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                           Ảnh chính sản phẩm *
                        </label>
                        <div className="space-y-2">
                           <input
                              type="file"
                              accept="image/*"
                              onChange={handleMainImageUpload}
                              disabled={uploadingImage}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                           />
                           {uploadingImage && (
                              <p className="text-sm text-blue-600">
                                 Đang upload...
                              </p>
                           )}
                           {formData.image && (
                              <div className="relative inline-block">
                                 <img
                                    src={formData.image}
                                    alt="Preview"
                                    className="mt-2 h-32 w-32 object-cover rounded border"
                                 />
                                 <button
                                    type="button"
                                    onClick={() =>
                                       setFormData((prev) => ({
                                          ...prev,
                                          image: "",
                                       }))
                                    }
                                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                                 >
                                    ×
                                 </button>
                              </div>
                           )}
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-2">
                              Danh mục *
                           </label>
                           <select
                              name="category_id"
                              value={formData.category_id}
                              onChange={handleInputChange}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              required
                           >
                              <option value="">Chọn danh mục</option>
                              {categories.map((cat) => (
                                 <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                 </option>
                              ))}
                           </select>
                        </div>

                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-2">
                              Trạng thái
                           </label>
                           <select
                              name="status"
                              value={formData.status}
                              onChange={handleInputChange}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                           >
                              <option value="draft">Bản nháp</option>
                              <option value="published">Đã xuất bản</option>
                           </select>
                        </div>
                     </div>

                     <label className="flex items-center gap-2 cursor-pointer">
                        <input
                           type="checkbox"
                           name="is_featured"
                           checked={formData.is_featured}
                           onChange={handleInputChange}
                           className="w-4 h-4 rounded"
                        />
                        <span className="text-sm text-gray-700">Nổi bật</span>
                     </label>
                  </div>

                  {/* Variants */}
                  <div className="space-y-4 border-t pt-6">
                     <div className="flex justify-between items-center">
                        <h2 className="text-lg font-semibold">
                           Biến thể sản phẩm *
                        </h2>
                        <button
                           type="button"
                           onClick={handleAddVariant}
                           className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                        >
                           + Thêm biến thể
                        </button>
                     </div>

                     {formData.variants.map((variant, idx) => (
                        <div
                           key={idx}
                           className="border border-gray-200 rounded-lg p-4 space-y-3"
                        >
                           <div className="flex justify-between items-center">
                              <h3 className="font-medium">
                                 Biến thể {idx + 1}
                              </h3>
                              <button
                                 type="button"
                                 onClick={() => handleRemoveVariant(idx)}
                                 className="text-red-600 text-sm hover:text-red-700"
                              >
                                 Xóa
                              </button>
                           </div>

                           <div className="grid grid-cols-2 gap-3">
                              <input
                                 type="text"
                                 placeholder="Tên biến thể"
                                 value={variant.name}
                                 onChange={(e) =>
                                    handleVariantChange(
                                       idx,
                                       "name",
                                       e.target.value
                                    )
                                 }
                                 className="px-3 py-2 border border-gray-300 rounded text-sm"
                              />
                              <input
                                 type="text"
                                 placeholder="SKU"
                                 value={variant.sku}
                                 onChange={(e) =>
                                    handleVariantChange(
                                       idx,
                                       "sku",
                                       e.target.value
                                    )
                                 }
                                 className="px-3 py-2 border border-gray-300 rounded text-sm"
                              />
                              <input
                                 type="number"
                                 placeholder="Giá"
                                 step="0.01"
                                 value={variant.price}
                                 onChange={(e) =>
                                    handleVariantChange(
                                       idx,
                                       "price",
                                       parseFloat(e.target.value) || 0
                                    )
                                 }
                                 className="px-3 py-2 border border-gray-300 rounded text-sm"
                              />
                              <input
                                 type="number"
                                 placeholder="Giá sale"
                                 step="0.01"
                                 value={variant.sale_price}
                                 onChange={(e) =>
                                    handleVariantChange(
                                       idx,
                                       "sale_price",
                                       parseFloat(e.target.value) || 0
                                    )
                                 }
                                 className="px-3 py-2 border border-gray-300 rounded text-sm"
                              />
                              <input
                                 type="number"
                                 placeholder="Tồn kho"
                                 value={variant.stock}
                                 onChange={(e) =>
                                    handleVariantChange(
                                       idx,
                                       "stock",
                                       parseInt(e.target.value) || 0
                                    )
                                 }
                                 className="px-3 py-2 border border-gray-300 rounded text-sm"
                              />
                              {/* Có thể thêm input cho currency nếu muốn editable, nhưng default USD là đủ */}
                              <input
                                 type="text"
                                 placeholder="Currency (default: USD)"
                                 value={variant.currency || "USD"}
                                 onChange={(e) =>
                                    handleVariantChange(
                                       idx,
                                       "currency",
                                       e.target.value
                                    )
                                 }
                                 className="px-3 py-2 border border-gray-300 rounded text-sm col-span-2"
                              />
                           </div>

                           {/* Attributes cho variant */}
                           {attributes.length > 0 && (
                              <div className="border-t pt-3 mt-3 space-y-2">
                                 <p className="text-sm font-medium text-gray-700">
                                    Attributes:
                                 </p>
                                 {attributes.map((attr) => (
                                    <div key={attr._id}>
                                       <label className="text-sm text-gray-600 block mb-1">
                                          {attr.name}
                                       </label>
                                       <select
                                          value={
                                             variant.attributes?.find(
                                                (a) =>
                                                   a.attribute_id === attr._id
                                             )?.value_id || ""
                                          }
                                          onChange={(e) =>
                                             handleVariantAttributeChange(
                                                idx,
                                                attr._id,
                                                e.target.value
                                             )
                                          }
                                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                       >
                                          <option value="">-- Chọn --</option>
                                          {attributeValues
                                             .filter(
                                                (v) =>
                                                   v.attribute_id === attr._id
                                             )
                                             .map((val) => (
                                                <option
                                                   key={val._id}
                                                   value={val._id}
                                                >
                                                   {val.label}
                                                </option>
                                             ))}
                                       </select>
                                    </div>
                                 ))}
                              </div>
                           )}

                           {/* Gallery Images */}
                           <div className="border-t pt-3 mt-3 space-y-2">
                              <p className="text-sm font-medium text-gray-700">
                                 Ảnh gallery (nhiều ảnh):
                              </p>
                              <input
                                 type="file"
                                 accept="image/*"
                                 multiple
                                 onChange={(e) =>
                                    handleVariantGalleryUpload(idx, e)
                                 }
                                 disabled={uploadingGallery[idx]}
                                 className="w-full px-2 py-1 border border-gray-300 rounded text-sm file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                              />
                              {uploadingGallery[idx] && (
                                 <p className="text-xs text-blue-600">
                                    Đang upload...
                                 </p>
                              )}

                              {/* Hiển thị các ảnh đã upload */}
                              {variant.gallery &&
                                 variant.gallery.length > 0 && (
                                    <div className="grid grid-cols-4 gap-2 mt-2">
                                       {variant.gallery.map((img, imgIdx) => (
                                          <div
                                             key={imgIdx}
                                             className="relative group"
                                          >
                                             <img
                                                src={img.url}
                                                alt={`Gallery ${imgIdx + 1}`}
                                                className="w-full h-20 object-cover rounded border"
                                             />
                                             <button
                                                type="button"
                                                onClick={() =>
                                                   handleRemoveGalleryImage(
                                                      idx,
                                                      imgIdx
                                                   )
                                                }
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                             >
                                                ×
                                             </button>
                                             <div className="absolute bottom-1 left-1 bg-black bg-opacity-60 text-white text-xs px-1 rounded">
                                                #{img.sort_order}
                                             </div>
                                          </div>
                                       ))}
                                    </div>
                                 )}
                           </div>
                        </div>
                     ))}
                  </div>

                  {/* Flags */}
                  {flags.length > 0 && (
                     <div className="space-y-4 border-t pt-6">
                        <h2 className="text-lg font-semibold">Flags (Nhãn)</h2>
                        <div className="grid grid-cols-2 gap-3">
                           {flags.map((flag) => (
                              <label
                                 key={flag._id}
                                 className="flex items-center gap-2 cursor-pointer"
                              >
                                 <input
                                    type="checkbox"
                                    checked={formData.flags.includes(flag._id)}
                                    onChange={() => handleFlagToggle(flag._id)}
                                    className="w-4 h-4 rounded"
                                 />
                                 <span className="text-sm">
                                    {flag.icon} {flag.label}
                                 </span>
                              </label>
                           ))}
                        </div>
                     </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 pt-6 border-t">
                     <button
                        type="submit"
                        disabled={saving}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                     >
                        {saving
                           ? "Đang lưu..."
                           : productId
                           ? "Cập nhật"
                           : "Tạo sản phẩm"}
                     </button>
                     <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                     >
                        Hủy
                     </button>
                  </div>
               </form>
            </div>
         </div>
      </div>
   );
};

export default ProductForm;
