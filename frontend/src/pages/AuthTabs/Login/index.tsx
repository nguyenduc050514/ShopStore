import { useEffect, useMemo, useState, type FormEventHandler } from "react";
import icons from "../../../components/icons";
import { handleFacebookLogin, handleGoogleLogin } from "../handleLoginFaceGoog";
import type {
   IFormLoginData,
   ITouchedFormLogin,
   IErrorsFormLogin,
} from "./Types";
import { handleValidateField } from "./handleValidate";
import { UserService } from "../../../services/user.service";
import { useNavigate } from "react-router-dom";
import LoaderIcon from "../../../components/icons/Loading.icon";
import { useAuth } from "../../../contexts/AuthContext";
import { useToast } from "../../../contexts/ToastContext";
import { useAddToCart } from "../../../hooks/useAddToCart";

interface IProps {
   handleClick: (path: string) => void;
}

const Login = ({ handleClick }: IProps) => {
   const navigate = useNavigate();
   const { setUser, setToken } = useAuth();
   const { showToast } = useToast();
   const { mergeGuestToServer } = useAddToCart();
   const memoizedIcons = useMemo(() => icons(), []);
   const { MailIcon, LockIcon, FacebookIcon, GoogleIcon, XIcon } =
      memoizedIcons;

   const [formData, setFormData] = useState<IFormLoginData>({
      userLogin: "",
      password: "",
   });

   const [touched, setTouched] = useState<ITouchedFormLogin>({
      userLogin: false,
      password: false,
   });

   const [errors, setErrors] = useState<IErrorsFormLogin>({
      userLogin: "",
      password: "",
   });

   const [isLoading, setIsLoading] = useState<boolean>(false);

   const handleChange = ({
      target: { name, value },
   }: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({
         ...prev,
         [name]: value,
      }));
   };

   const handleBlur = ({
      target: { name, value },
   }: React.FocusEvent<HTMLInputElement>) => {
      setTouched((prev) => ({
         ...prev,
         [name]: true,
      }));
      setErrors((prev) => ({
         ...prev,
         [name]: handleValidateField(name, value),
      }));
   };

   useEffect(() => {
      const token = localStorage.getItem("authToken");
      if (token) navigate("/");
   }, [navigate]);
   const handleLogin: FormEventHandler<HTMLFormElement> = async (e) => {
      e.preventDefault();
      setIsLoading(true);
      try {
         if (!formData.userLogin || !formData.password) {
            setErrors((prev) => ({
               ...prev,
               userLogin: !formData.userLogin
                  ? "User hoặc email không được để trống"
                  : prev.userLogin,
               password: !formData.password
                  ? "Mật khẩu không được để trống"
                  : prev.password,
            }));
            return;
         }

         const data = {
            userLogin: formData.userLogin,
            password: formData.password,
         };

         const options = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
         };

         const response = await UserService.login(options);
         localStorage.setItem("authToken", response.token); // Chỉ lưu token

         setToken(response.token);
         setUser(response.user); // Lưu trong memory state, không localStorage

         // Redirect dựa vào role từ response (từ server, tin được)
         console.log(response);
         if (response.user.role === "admin") {
            navigate("/admin/dashboard");
         } else {
            navigate("/");
         }

         showToast({
            type: "success",
            title: "Đăng nhập thành công",
            message: "Chào mừng bạn đến với ShopStore",
            duration: 6000,
         });

         mergeGuestToServer();
      } catch (error: any) {
         showToast({
            type: "error",
            title: "Thất bại",
            message: error.message,
            duration: 4000,
         });
      } finally {
         setIsLoading(false);
      }
   };

   return (
      <form className="text-start mt-5 mb-40" onSubmit={handleLogin}>
         <div className="flex flex-col">
            <label htmlFor="userLogin" className="mb-2 font-medium">
               Tên người dùng hoặc địa chỉ email
               <span className="text-red-700 ml-1">*</span>
            </label>
            <div className="flex items-center relative">
               <MailIcon className="h-5 w-5 absolute left-2 text-gray-400" />
               <input
                  type="text"
                  name="userLogin"
                  id="userLogin"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="userLogin"
                  placeholder="example@email.com"
                  className="pl-8 py-2.5 pr-4 border rounded focus:outline-0 flex-1 disabled:bg-gray-100 disabled:cursor-not-allowed border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200"
               />
            </div>
            {touched.userLogin && errors.userLogin && (
               <div className="mt-2 flex items-center gap-1 text-red-500 text-[13px]">
                  <XIcon className="w-4 h-4 text-red-500" />
                  {errors.userLogin}
               </div>
            )}
         </div>

         <div className="flex flex-col mt-4">
            <label htmlFor="password" className="mb-2 font-medium">
               Mật khẩu
               <span className="text-red-700 ml-1">*</span>
            </label>
            <div className="flex items-center relative">
               <LockIcon className="h-5 w-5 absolute left-2 text-gray-400" />
               <input
                  type="password"
                  name="password"
                  id="password"
                  autoComplete="new-password"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="••••••••"
                  className="pl-8 py-2.5 pr-4 border rounded focus:outline-0 flex-1 disabled:bg-gray-100 disabled:cursor-not-allowed border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200"
               />
            </div>
            {touched.password && errors.password && (
               <div className="mt-2 flex items-center gap-1 text-red-500 text-[13px]">
                  <XIcon className="w-4 h-4 text-red-500" />
                  {errors.password}
               </div>
            )}
         </div>

         <div className="relative mt-4 flex justify-between">
            <label className="flex items-center cursor-pointer select-none">
               <input type="checkbox" className="hidden peer" />
               <span
                  className="w-5 h-5 mr-2 border-2 border-gray-500 rounded flex items-center justify-center 
                 peer-checked:bg-blue-600 peer-checked:border-blue-600 
                 relative 
                 before:hidden peer-checked:before:block
                 before:content-[''] before:absolute before:-top-0.5 before:left-1
                 before:w-2 before:h-4 before:border-r-2 before:border-b-3 before:border-white before:rotate-45"
               ></span>
               <span className="text-gray-700">Remember me</span>
            </label>

            <p className="text-[#1D4ED8] cursor-pointer hover:underline">
               Lost your password?
            </p>
         </div>

         <div className="flex">
            <button
               className="mt-6 py-3 bg-[#634C9F] w-full rounded-lg text-white font-semibold
            hover:bg-[#503594] hover:shadow-lg active:scale-[0.98] 
            disabled:bg-gray-400 disabled:cursor-not-allowed
            transition-all duration-200 flex items-center justify-center gap-2
            min-h-[48px] shadow-md cursor-pointer"
               disabled={isLoading}
            >
               {isLoading ? (
                  <>
                     <LoaderIcon className="w-5 h-5 animate-spin" />
                     <span>Đang đăng nhập...</span>
                  </>
               ) : (
                  "Đăng nhập"
               )}
            </button>
         </div>

         <p
            className="flex items-center my-5 text-center text-gray-700 
  before:content-[''] before:flex-1 before:h-[1px] before:bg-gray-300 before:mr-3
  after:content-[''] after:flex-1 after:h-[1px] after:bg-gray-300 after:ml-3"
         >
            Hoặc đăng nhập với
         </p>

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

         <p className="text-center mt-5">
            Chưa có tài khoản?{" "}
            <button
               type="button"
               onClick={() => handleClick("/auth/register")}
               className="text-purple-600 hover:text-purple-800 font-semibold hover:underline transition cursor-pointer"
            >
               Đăng ký ngay
            </button>
         </p>

         <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
            <p>
               Bằng việc đăng nhập, bạn đồng ý với{" "}
               <button
                  type="button"
                  className="text-purple-600 hover:underline"
               >
                  Điều khoản dịch vụ
               </button>{" "}
               và{" "}
               <button
                  type="button"
                  className="text-purple-600 hover:underline"
               >
                  Chính sách bảo mật
               </button>
            </p>
         </div>
      </form>
   );
};

export default Login;
