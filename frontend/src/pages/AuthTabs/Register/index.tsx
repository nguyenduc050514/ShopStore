import { useCallback, useMemo, useState, type FormEventHandler } from "react";
import icons from "../../../components/icons";
import { handleFacebookLogin, handleGoogleLogin } from "../handleLoginFaceGoog";
import type { IFormData, ITouchedForm } from "./Types";
import handle from "./handleValidate";
import { UserService } from "../../../services/user.service";
import Toasts from "../../../components/common/Toast";
import type { IToastData } from "../index";
export interface IProps {
   handleClick: (path: string, data?: IToastData) => void;
}
const Register: React.FC<IProps> = ({ handleClick }) => {
   const [showPassword, setShowPassword] = useState<boolean>(false);
   const [showConfirmPassword, setShowConfirmPassword] =
      useState<boolean>(false);
   const [isLoading, setIsLoading] = useState<boolean>(false);
   const [showToast, setShowToast] = useState<boolean>(false);
   const [messageError, setMessageError] = useState<string>("");
   const [formData, setFormData] = useState<IFormData>({
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
   });
   const [errors, setErrors] = useState({
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
   });
   const [touched, setTouched] = useState<ITouchedForm>({
      username: false,
      email: false,
      password: false,
      confirmPassword: false,
   });
   const memoizedIcons = useMemo(() => icons(), []);
   const {
      MailIcon,
      LockIcon,
      FacebookIcon,
      GoogleIcon,
      UserIcon,
      XIcon,
      CheckIcon,
      EyeOffIcon,
      EyeIcon,
      LoaderIcon,
   } = memoizedIcons;
   const { handleBlur, handleChange, validateAllFields } = handle(
      formData,
      touched,
      setFormData,
      setErrors,
      setTouched
   );
   const handleCloseToast = useCallback(() => {
      setShowToast(false);
      setMessageError("");
   }, []);

   const handleSubmit: FormEventHandler<HTMLFormElement> = async (e) => {
      e.preventDefault();
      setIsLoading(true);
      const validationErrors = validateAllFields();
      const hasError = Object.values(validationErrors).some(
         (err) => err !== ""
      );
      if (hasError) {
         console.warn("❌ Có lỗi trong form:", validationErrors);
         setIsLoading(false);
         return;
      }
      try {
         const data = {
            username: formData.username.trim(),
            email: formData.email.trim(),
            password: formData.password,
         };
         const options = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
         };
         await UserService.createUser(options);
         handleClick("/auth/login", {
            type: "success",
            message: "Đăng ký thành công",
         });
      } catch (error: any) {
         setMessageError(error?.message);
         setShowToast(true);
         console.error("❌ Error creating user:", error?.message);
      } finally {
         setIsLoading(false);
      }
   };
   return (
      <form className="text-start mt-5 mb-40" onSubmit={handleSubmit}>
         {showToast && messageError && (
            <Toasts
               type="error"
               title="Lỗi đăng ký"
               message={messageError}
               onClose={handleCloseToast}
            />
         )}

         <div className="flex flex-col">
            <label htmlFor="username" className="font-medium mb-2">
               Tên đăng nhập: <span className="text-red-700">*</span>
            </label>
            <div className="relative flex items-center">
               <UserIcon className="h-5 w-5 absolute left-2 text-gray-400" />
               <input
                  type="text"
                  name="username"
                  id="username"
                  value={formData.username}
                  onBlur={handleBlur}
                  onChange={handleChange}
                  className={`pl-8 py-2.5 pr-4 border rounded focus:outline-0 flex-1 disabled:bg-gray-100 disabled:cursor-not-allowed border-gray-300 
                     ${
                        errors.username && touched.username
                           ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                           : "focus:border-purple-600 focus:ring-2 focus:ring-purple-200 "
                     }
                     `}
                  placeholder="Tên đăng nhập của bạn..."
               />
            </div>
            {errors.username && touched.username && (
               <div className="mt-2 flex items-center gap-1 text-red-500 text-[13px]">
                  <XIcon className="w-4 h-4 text-red-500" />
                  {errors.username}
               </div>
            )}
            {!errors.username && touched.username && formData.username && (
               <p className="mt-1 text-sm flex items-center gap-1 text-green-500">
                  <CheckIcon className="w-4 h-4" />
                  Tên đăng nhập hợp lệ
               </p>
            )}
         </div>
         <div className="flex flex-col mt-4">
            <label htmlFor="email" className="font-medium mb-2">
               Email: <span className="text-red-700">*</span>
            </label>
            <div className="flex items-center relative">
               <MailIcon className="h-5 w-5 absolute left-2 text-gray-400" />
               <input
                  type="email"
                  name="email"
                  value={formData.email}
                  autoComplete="email"
                  id="email"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="example@email.com"
                  className="pl-8 py-2.5 pr-4 border rounded focus:outline-0 flex-1 disabled:bg-gray-100 disabled:cursor-not-allowed border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200"
               />
            </div>
            {errors.email && touched.email && (
               <div className="mt-2 flex items-center gap-1 text-red-500 text-[13px]">
                  <XIcon className="w-4 h-4 text-red-500" />
                  {errors.email}
               </div>
            )}
            {!errors.email && touched.email && formData.email && (
               <p className="mt-1 text-sm flex items-center gap-1 text-green-500">
                  <CheckIcon className="w-4 h-4" />
                  Email hợp lệ
               </p>
            )}
         </div>
         <div className="flex flex-col mt-4">
            <label htmlFor="password" className="font-medium mb-2">
               Mật khẩu: <span className="text-red-700">*</span>
            </label>
            <div className="flex items-center relative">
               <LockIcon className="h-5 w-5 absolute left-2 text-gray-400" />
               <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  id="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="pl-8 py-2.5 pr-4 border rounded focus:outline-0 flex-1 disabled:bg-gray-100 disabled:cursor-not-allowed border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200"
               />
               <div
                  className="flex items-center w-4 h-[50px] absolute right-0 mr-2 cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
               >
                  {showPassword ? (
                     <EyeIcon className="w-5 h-5 text-gray-400" />
                  ) : (
                     <EyeOffIcon className="w-5 h-5 text-gray-400" />
                  )}
               </div>
            </div>
            {errors.password && touched.password && (
               <div className="mt-2 flex items-center gap-1 text-red-500 text-[13px]">
                  <XIcon className="w-4 h-4 text-red-500" />
                  {errors.password}
               </div>
            )}
         </div>
         <div className="flex flex-col mt-4">
            <label htmlFor="confirmPassword" className="font-medium mb-2">
               Xác nhận mật khẩu: <span className="text-red-700">*</span>
            </label>
            <div className="flex items-center relative">
               <LockIcon className="h-5 w-5 absolute left-2 text-gray-400" />
               <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  id="confirmPassword"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="pl-8 py-2.5 pr-4 border rounded focus:outline-0 flex-1 disabled:bg-gray-100 disabled:cursor-not-allowed border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200"
               />
               <div
                  className="flex items-center w-4 h-[50px] absolute right-0 mr-2 cursor-pointer"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
               >
                  {showConfirmPassword ? (
                     <EyeIcon className="w-8 h-8 text-gray-400" />
                  ) : (
                     <EyeOffIcon className="w-8 h-8 text-gray-400" />
                  )}
               </div>
            </div>
            {errors.confirmPassword && touched.confirmPassword && (
               <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  <XIcon className="w-4 h-4" />
                  {errors.confirmPassword}
               </p>
            )}
            {!errors.confirmPassword &&
               touched.confirmPassword &&
               formData.confirmPassword && (
                  <p className="mt-1 text-sm text-green-500 flex items-center gap-1">
                     <CheckIcon className="w-4 h-4" />
                     Mật khẩu khớp
                  </p>
               )}
         </div>
         <div className="flex">
            <button
               disabled={isLoading}
               className="mt-6 py-3 bg-[#634C9F] w-full rounded-lg text-white font-semibold
            hover:bg-[#503594] hover:shadow-lg active:scale-[0.98] 
            disabled:bg-gray-400 disabled:cursor-not-allowed
            transition-all duration-200 flex items-center justify-center gap-2
            min-h-[48px] shadow-md cursor-pointer"
            >
               {isLoading ? (
                  <>
                     <LoaderIcon className="w-5 h-5 animate-spin" />
                     <span>Đang đăng ký...</span>
                  </>
               ) : (
                  "Đăng Ký"
               )}
            </button>
         </div>
         <p className="my-5 text-center">Hoặc</p>
         <div className="flex flex-col gap-3">
            <button
               onClick={handleGoogleLogin}
               type="button"
               className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg border border-gray-300 
               bg-white text-gray-700 font-medium hover:bg-gray-100 transition cursor-pointer"
            >
               <GoogleIcon className="w-5 h-5" />
               <span>Đăng nhập với Google</span>
            </button>
            <button
               onClick={handleFacebookLogin}
               type="button"
               className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg border border-gray-300 
               bg-[#1877F2] text-white font-medium hover:bg-[#166fe0] transition cursor-pointer"
            >
               <FacebookIcon className="w-5 h-5" />
               <span>Đăng nhập với Facebook</span>
            </button>
         </div>
         <p className="mt-3 text-center">
            Đã có tài khoản?{" "}
            <span
               onClick={() => handleClick("/auth/login")}
               className="text-purple-600 cursor-pointer font-semibold hover:underline"
            >
               Đăng nhập ngay
            </span>
         </p>
      </form>
   );
};
export default Register;
