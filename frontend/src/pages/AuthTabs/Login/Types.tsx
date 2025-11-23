export interface IFormLoginData {
   userLogin: string;
   password: string;
}

export type ITouchedFormLogin = Record<keyof IFormLoginData, Boolean>;
export type IErrorsFormLogin = Record<keyof IFormLoginData, string>;
