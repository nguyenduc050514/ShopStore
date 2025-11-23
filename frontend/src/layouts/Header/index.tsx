import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";

const Header: React.FC = () => {
   const navigate = useNavigate();
   const { user, logout } = useAuth();
   const { showToast } = useToast();
   const [showMenu, setShowMenu] = useState<boolean>(false);
   const [cartCount, setCartCount] = useState<number>(0);
   const [wishlistCount, setWishlistCount] = useState<number>(0);

   useEffect(() => {
      const fetchCartCount = async () => {
         try {
            if (!user) return;
            const response = await fetch(`http://localhost:5000/api/v1/carts`, {
               headers: {
                  Authorization: `Bearer ${localStorage.getItem("authToken")}`,
               },
            });
            const data = await response.json();
            if (data.success) {
               const count = data.items?.length || 0;
               setCartCount(count);
            }
         } catch (error) {
            console.error("Lỗi lấy cart:", error);
         }
      };

      fetchCartCount();
   }, [user]);

   const handleLogout = () => {
      logout();
      setCartCount(0);
      setWishlistCount(0);
      showToast({
         type: "success",
         title: "Đăng xuất thành công",
         message: "Bạn đã đăng xuất khỏi tài khoản",
         duration: 4000,
      });
      setShowMenu(false);
      navigate("/auth/login");
   };

   return (
      <header className="bg-white shadow">
         <div className="container py-4 flex items-center gap-10">
            <Link to={"/"} className="flex items-center gap-1">
               <img
                  src="/svg/logo.svg"
                  alt="ShopStore Logo"
                  className="w-10 h-10"
               />
               <h1 className="text-xl font-bold">ShopStore</h1>
            </Link>
            <div className="flex-1">
               <div className="flex items-center rounded bg-gray-200 px-4 py-2">
                  <input
                     type="text"
                     className="flex-1 outline-none border-none text-sm bg-transparent"
                     placeholder="Search for products, categories or brands..."
                  />
                  <img
                     src="/svg/search.svg"
                     alt="search"
                     className="w-4 h-4 cursor-pointer"
                  />
               </div>
            </div>
            <div className="flex items-center gap-5">
               {user ? (
                  <div className="relative">
                     <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => setShowMenu(!showMenu)}
                     >
                        <div className="w-8 h-8 rounded-full bg-[#634C9F] flex items-center justify-center text-white font-bold">
                           {user.username?.toUpperCase().charAt(0)}
                        </div>
                     </div>

                     {showMenu && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                           <Link
                              to="/profile"
                              className="block px-4 py-2 hover:bg-gray-100"
                              onClick={() => setShowMenu(false)}
                           >
                              Tài khoản
                           </Link>

                           {user.role === "admin" && (
                              <Link
                                 to="/admin/orders"
                                 className="block px-4 py-2 hover:bg-gray-100"
                                 onClick={() => setShowMenu(false)}
                              >
                                 Admin Panel
                              </Link>
                           )}
                           <button
                              onClick={handleLogout}
                              className="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600"
                           >
                              Đăng xuất
                           </button>
                        </div>
                     )}
                  </div>
               ) : (
                  <Link
                     to={"auth/login"}
                     className="flex items-end gap-3 cursor-pointer"
                  >
                     <img src="/svg/user.svg" alt="" className="w-6 h-6" />
                     <p className="text-gray-400 font-extralight">Sign In</p>
                  </Link>
               )}

               <Link to={"/wishlist"} className="relative cursor-pointer">
                  <img
                     src="/svg/wishlist.svg"
                     alt="wishlist"
                     className="w-6 h-6"
                  />
                  {wishlistCount > 0 && (
                     <span className="absolute -top-2 -right-2 text-xs text-white px-1 bg-red-500 rounded-full">
                        {wishlistCount}
                     </span>
                  )}
               </Link>
               <Link to={"/cart"} className="relative cursor-pointer">
                  <img src="/svg/cart.svg" alt="cart" className="w-6 h-6" />
                  {cartCount > 0 && (
                     <span className="absolute -top-2 -right-2 text-xs text-white px-1 bg-red-500 rounded-full">
                        {cartCount}
                     </span>
                  )}
               </Link>
            </div>
         </div>
      </header>
   );
};

export default Header;
