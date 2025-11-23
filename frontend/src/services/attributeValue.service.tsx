import { apiRequest } from "./api";

export const AttributeValueService = {
   getAll: () => apiRequest("/attribute-value"),
   getByAttributeId: (id: string) =>
      apiRequest(`/attribute-values?attribute_id=${id}`),
};
