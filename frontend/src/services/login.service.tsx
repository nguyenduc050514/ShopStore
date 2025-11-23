import { apiRequest } from "./api";

export const LoginService = {
   loginGoogle: () => apiRequest("/login"),
};
