export interface IFormData {
   username: string;
   email: string;
   password: string;
   confirmPassword: string;
}
export type ITouchedForm = Record<keyof IFormData, boolean>;
export type IErrorsForm = Record<keyof IFormData, string>;
