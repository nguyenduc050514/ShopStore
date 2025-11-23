import { apiRequest } from "./api";
const path: string = "/users";
export const UserService = {
   createUser: (options: RequestInit) => apiRequest(`${path}`, options),
   login: (options: RequestInit) => apiRequest(`/auth/login`, options),
   getAUthMe: (options: RequestInit) => apiRequest(`/auth/me`, options),
};
