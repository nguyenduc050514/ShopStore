// CartContext.tsx
import {
   createContext,
   useContext,
   useState,
   useEffect,
   type ReactNode,
   useCallback,
} from "react";
import { useAuth } from "./AuthContext";

interface CartContextType {
   cartCount: number;
   setCartCount: (count: number) => void;
   updateCartCount: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({
   children,
}) => {
   const [cartCount, setCartCount] = useState(0);
   const { user } = useAuth();

   // Lấy số lượng cart từ server
   const updateCartCount = useCallback(async () => {
      try {
         const token = localStorage.getItem("authToken");
         if (!user || !token) {
            // Nếu chưa đăng nhập, lấy từ local cart
            getLocalCartCount();
            return;
         }

         const response = await fetch(`http://localhost:5000/api/v1/carts`, {
            headers: {
               Authorization: `Bearer ${token}`,
            },
         });
         const data = await response.json();
         if (data.success) {
            setCartCount(data.items?.length || 0);
         }
      } catch (error) {
         console.error("Lỗi lấy cart:", error);
      }
   }, [user]);

   // Lấy số lượng cart từ localStorage
   const getLocalCartCount = useCallback(() => {
      try {
         const storedCart = localStorage.getItem("cart");
         if (!storedCart) {
            setCartCount(0);
            return;
         }
         const cart = JSON.parse(storedCart);
         if (Array.isArray(cart)) {
            const now = Date.now();
            // Lọc các items chưa hết hạn
            const validItems = cart.filter((item: any) => {
               if (!item.expiryTimestamp) return true;
               return item.expiryTimestamp > now;
            });
            setCartCount(validItems.length);
         }
      } catch (error) {
         console.error("Lỗi lấy local cart:", error);
         setCartCount(0);
      }
   }, []);

   // Cập nhật cart count khi user thay đổi
   useEffect(() => {
      if (user) {
         // User đã đăng nhập, fetch từ server
         updateCartCount();
      } else {
         // Guest user, lấy từ localStorage
         getLocalCartCount();
      }
   }, [user, updateCartCount, getLocalCartCount]);

   // Lắng nghe sự thay đổi localStorage (khi user thêm sản phẩm ở tab khác)
   useEffect(() => {
      const handleStorageChange = (e: StorageEvent) => {
         if (e.key === "cart") {
            getLocalCartCount();
         }
      };

      window.addEventListener("storage", handleStorageChange);
      return () => window.removeEventListener("storage", handleStorageChange);
   }, [getLocalCartCount]);

   return (
      <CartContext.Provider
         value={{ cartCount, setCartCount, updateCartCount }}
      >
         {children}
      </CartContext.Provider>
   );
};

export const useCart = () => {
   const context = useContext(CartContext);
   if (!context) throw new Error("useCart must be used within CartProvider");
   return context;
};
