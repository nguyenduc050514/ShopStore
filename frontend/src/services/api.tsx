const BASE_URL = "http://localhost:5000/api/v1";

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
   // ép kiểu rõ ràng
   const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
   };
   if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
   }

   const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
   });
   if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Request failed");
   }

   return response.json();
}
