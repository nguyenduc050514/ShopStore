// services/category.service.ts
import { apiRequest } from "./api";

export interface ICategory {
   id: string;
   image: string;
   name: string;
   slug: string;
   createdAt?: string;
   updatedAt?: string;
}

export interface CategoryFilters {
   page?: number;
   limit?: number;
   search?: string;
   sortBy?: "name" | "createdAt" | "updatedAt";
   sortOrder?: "asc" | "desc";
}

export interface ApiResponse {
   data: ICategory[];
   pagination: {
      current: number;
      limit: number;
      total: number;
      pages: number;
   };
}

export const CategoryService = {
   getAll: async (params?: CategoryFilters): Promise<ApiResponse> => {
      try {
         const token = localStorage.getItem("authToken"); // Lấy token từ localStorage
         const queryParams = new URLSearchParams();
         if (params?.page) queryParams.append("page", params.page.toString());
         if (params?.limit)
            queryParams.append("limit", params.limit.toString());
         if (params?.search) queryParams.append("search", params.search);
         if (params?.sortBy) queryParams.append("sortBy", params.sortBy);
         if (params?.sortOrder)
            queryParams.append("sortOrder", params.sortOrder);
         const queryString = queryParams.toString();
         const url = queryString ? `/categories?${queryString}` : "/categories";

         return await apiRequest(url, {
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
         throw new Error(error.message || "Lỗi khi tải danh sách danh mục");
      }
   },

   create: async (data: FormData) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest("/categories", {
            method: "POST",
            body: data,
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
         throw new Error(error.message || "Lỗi khi tạo danh mục");
      }
   },

   update: async (id: string, data: FormData) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`/categories/${id}`, {
            method: "PATCH",
            body: data,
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
         throw new Error(error.message || "Lỗi khi cập nhật danh mục");
      }
   },

   delete: async (id: string) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest(`/categories/${id}`, {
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
         throw new Error(error.message || "Lỗi khi xóa danh mục");
      }
   },

   deleteMultiple: async (ids: string[]) => {
      try {
         const token = localStorage.getItem("authToken");
         return await apiRequest("/categories/bulk-delete", {
            method: "DELETE",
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
         throw new Error(error.message || "Lỗi khi xóa nhiều danh mục");
      }
   },
};
