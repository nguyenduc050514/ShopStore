import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./Login";
import Register from "./Register";
import { useToast } from "../../contexts/ToastContext";
export interface IToastData {
   type?: string;
   message?: string;
}
const AuthTabs: React.FC = () => {
   const navigate = useNavigate();
   const { showToast } = useToast();
   const [currentPath, setCurrentPath] = useState<string>(
      window.location.pathname
   );
   const handleClick = (path: string, data: IToastData = {}) => {
      if (Object.keys(data).length > 0) {
         showToast({
            type: "success",
            title: "Đăng ký thành công",
            message: "Bạn đã đăng ký tài khoản thành công.",
            duration: 4000,
         });
      }
      setCurrentPath(path);
      window.history.pushState(null, "", path);
   };
   useEffect(() => {
      const token = localStorage.getItem("authToken");
      if (token) navigate("/");
   }, [navigate]);

   const activeClass = (path: string) =>
      `font-bold text-2xl ${
         currentPath === path ? "text-[#111827]" : "text-[#9CA3AF]"
      } cursor-pointer`;

   return (
      <div className="pt-5 border-t-1 border-gray-300">
         <div className="container">
            <p className="text-gray-500">
               <Link to={"/"}> Home </Link>&gt;
               <span className="font-medium text-[#030712]"> My Count</span>
            </p>
            <div className="flex items-center justify-center">
               <div className="mt-[50px] text-center w-[550px]">
                  <div className="flex gap-6 justify-center">
                     <h2
                        className={activeClass("/auth/login")}
                        onClick={() => handleClick("/auth/login")}
                     >
                        Đăng Nhập
                     </h2>
                     <h2
                        className={activeClass("/auth/register")}
                        onClick={() => handleClick("/auth/register")}
                     >
                        Đăng Ký
                     </h2>
                  </div>

                  <p className="mt-7 w-full text-gray-700 font-semibold">
                     {currentPath === "/auth/login"
                        ? "Nếu bạn có tài khoản, hãy đăng nhập bằng tên người dùng hoặc địa chỉ email của bạn."
                        : "Việc tạo tài khoản có nhiều lợi ích: quy trình thanh toán nhanh hơn, có thể theo dõi lô hàng và nhiều lợi ích khác."}
                  </p>
                  {currentPath === "/auth/login" && (
                     <Login handleClick={handleClick} />
                  )}
                  {currentPath === "/auth/register" && (
                     <Register handleClick={handleClick} />
                  )}
               </div>
            </div>
         </div>
      </div>
   );
};
export default AuthTabs;
