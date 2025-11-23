// services/product.service.ts
import { apiRequest } from "./api";

const path: string = "/products";

export interface GetProductsParams {
   page?: number;
   limit?: number;
   search?: string;
   status?: "all" | "published" | "draft";
   category?: string;
   sortBy?: "newest" | "oldest" | "name-asc" | "name-desc" | "sales" | "views";
   showDeleted?: boolean;
}

export interface Variant {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   stock: number;
   currency: string;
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

export interface CreateProductDto {
   name: string;
   slug: string;
   description: string;
   image: string;
   category_id: string;
   status?: "published" | "draft";
   is_featured?: boolean;
   variants: Variant[];
   flags?: string[];
}

export interface UpdateProductDto extends Partial<CreateProductDto> {}

export const ProductService = {
   // ===== PUBLIC ENDPOINTS =====
   getProductFeatured: async (limit: number = 6) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/featured?limit=${limit}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền truy cập tài nguyên này"
            );
         }
         throw new Error(error.message || "Lỗi khi lấy sản phẩm nổi bật");
      }
   },

   getProductBySlug: async (slug: string) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/slug/${slug}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền truy cập tài nguyên này"
            );
         }
         throw new Error(error.message || "Lỗi khi lấy sản phẩm theo slug");
      }
   },

   getProductArrivals: async (limit: number = 6) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/arrivals?limit=${limit}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền truy cập tài nguyên này"
            );
         }
         throw new Error(error.message || "Lỗi khi lấy sản phẩm mới");
      }
   },

   getBestSellers: async (limit: number = 6) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/best-sellers?limit=${limit}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền truy cập tài nguyên này"
            );
         }
         throw new Error(error.message || "Lỗi khi lấy sản phẩm bán chạy");
      }
   },

   getAllProducts: async (params?: GetProductsParams) => {
      try {
         const token = localStorage.getItem("authToken");
         const queryParams = new URLSearchParams();

         if (params?.page) queryParams.append("page", params.page.toString());
         if (params?.limit)
            queryParams.append("limit", params.limit.toString());
         if (params?.search) queryParams.append("search", params.search);
         if (params?.status && params.status !== "all")
            queryParams.append("status", params.status);
         if (params?.category && params.category !== "all")
            queryParams.append("category", params.category);
         if (params?.sortBy) queryParams.append("sortBy", params.sortBy);
         if (params?.showDeleted) queryParams.append("showDeleted", "true");

         const query = queryParams.toString();
         return await apiRequest(`${path}${query ? `?${query}` : ""}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền truy cập tài nguyên này"
            );
         }
         throw new Error(error.message || "Lỗi khi lấy danh sách sản phẩm");
      }
   },

   // ===== ADMIN CRUD ENDPOINTS =====
   createProduct: async (data: CreateProductDto) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(path, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(data),
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi tạo sản phẩm");
      }
   },

   getProductById: async (id: string) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền truy cập tài nguyên này"
            );
         }
         throw new Error(error.message || "Lỗi khi lấy chi tiết sản phẩm");
      }
   },

   updateProduct: async (id: string, data: UpdateProductDto) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/${id}`, {
            method: "PUT",
            headers: {
               "Content-Type": "application/json",
               ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(data),
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi cập nhật sản phẩm");
      }
   },

   deleteProduct: async (id: string) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/${id}`, {
            method: "DELETE",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi xóa sản phẩm");
      }
   },

   hardDeleteProduct: async (id: string) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/${id}/permanent`, {
            method: "DELETE",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi xóa vĩnh viễn sản phẩm");
      }
   },

   // ===== BATCH OPERATIONS =====
   deleteMultipleProducts: async (ids: string[]) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/batch/delete`, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ ids }),
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi xóa nhiều sản phẩm");
      }
   },

   updateProductStatus: async (
      ids: string[],
      status: "published" | "draft"
   ) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/batch/status`, {
            method: "PUT",
            headers: {
               "Content-Type": "application/json",
               ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ ids, status }),
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(
            error.message || "Lỗi khi cập nhật trạng thái sản phẩm"
         );
      }
   },

   // ===== VARIANT MANAGEMENT =====
   addVariant: async (productId: string, variant: Variant) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/${productId}/variants`, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(variant),
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includesy("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi thêm biến thể sản phẩm");
      }
   },

   updateVariant: async (
      productId: string,
      variantIndex: number,
      variant: Partial<Variant>
   ) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(
            `${path}/${productId}/variants/${variantIndex}`,
            {
               method: "PUT",
               headers: {
                  "Content-Type": "application/json",
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
               },
               body: JSON.stringify(variant),
            }
         );
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi cập nhật biến thể sản phẩm");
      }
   },

   deleteVariant: async (productId: string, variantIndex: number) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(
            `${path}/${productId}/variants/${variantIndex}`,
            {
               method: "DELETE",
               headers: token ? { Authorization: `Bearer ${token}` } : {},
            }
         );
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi xóa biến thể sản phẩm");
      }
   },

   // ===== FLAGS MANAGEMENT =====
   addFlags: async (productId: string, flagIds: string[]) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/${productId}/flags`, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ flagIds }),
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi thêm flags cho sản phẩm");
      }
   },

   removeFlags: async (productId: string, flagIds: string[]) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`${path}/${productId}/flags`, {
            method: "DELETE",
            headers: {
               "Content-Type": "application/json",
               ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ flagIds }),
         });
      } catch (error: any) {
         if (error.message?.includes("401")) {
            throw new Error("Unauthorized: Vui lòng đăng nhập lại");
         }
         if (error.message?.includes("403")) {
            throw new Error(
               "Forbidden: Bạn không có quyền thực hiện thao tác này"
            );
         }
         throw new Error(error.message || "Lỗi khi xóa flags khỏi sản phẩm");
      }
   },
};

export default ProductService;
