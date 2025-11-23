import { apiRequest } from "./api";

export const AttributeService = {
   getAll: () => apiRequest("/attributes"),
   getById: (id: string) => apiRequest(`/attributes/${id}`),
};
