import { apiRequest } from "./api";

export const FlagService = {
   getAll: () => apiRequest("/flags"),
   getById: (id: string) => apiRequest(`/flags/${id}`),
};
