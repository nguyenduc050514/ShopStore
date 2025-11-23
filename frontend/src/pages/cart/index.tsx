import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

interface CartItem {
   id: string;
   productId: string;
   name: string;
   slug: string;
   image: string;
   price: number;
   salePrice: number;
   quantity: number;
   variant: string;
   stock: number;
   sku: string;
   attributes?: Array<{
      name: string;
      value: string;
      slug: string;
      slug_value: string;
   }>;
   variants?: Array<any>;
}

const Cart: React.FC = () => {
   const navigate = useNavigate();
   const { user, token } = useAuth();
   const [cartItems, setCartItems] = useState<CartItem[]>([]);
   const [couponCode, setCouponCode] = useState<string>("");
   const [appliedCoupon, setAppliedCoupon] = useState<boolean>(false);
   const [isLoading, setIsLoading] = useState(true);

   // Load cart from server or localStorage
   useEffect(() => {
      const loadCart = async () => {
         try {
            setIsLoading(true);
            console.log("Loading cart... token:", !!token, "user:", !!user);

            if (token && user) {
               // User logged in - fetch from server
               console.log("Fetching cart from server...");
               const response = await fetch(
                  "http://localhost:5000/api/v1/carts",
                  {
                     method: "GET",
                     headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                     },
                  }
               );

               if (!response.ok) {
                  throw new Error(`HTTP ${response.status}`);
               }

               const data = await response.json();
               const serverCart = data.items || [];

               const mappedCart: CartItem[] = serverCart.map((item: any) => ({
                  productId: item.productId || item.id,
                  id: item.id,
                  name: item.name,
                  slug: item.slug || item.id,
                  image: item.image,
                  price: item.originalPrice || item.price,
                  salePrice: item.price || item.sale_price,
                  quantity: item.qty || item.quantity || 1,
                  variant: item.variantName || item.variant || "Default",
                  stock: item.stock,
                  sku: item.sku || "",
                  attributes: item.attributes,
                  variants: item.variants || [],
               }));

               setCartItems(mappedCart);
               console.log("Loaded from server:", mappedCart.length, "items");
            } else {
               // Guest - load from localStorage
               console.log("Loading cart from localStorage...");
               const storedCart = localStorage.getItem("cart");

               if (storedCart) {
                  try {
                     const parsed = JSON.parse(storedCart);
                     const parsedCart: CartItem[] = parsed.map((item: any) => ({
                        productId: item.productId || item.id,
                        id: item.id,
                        name: item.name,
                        slug: item.slug || item.id,
                        image: item.image,
                        price: item.originalPrice || item.price,
                        salePrice: item.price,
                        quantity: item.qty || item.quantity || 1,
                        variant: item.variantName || item.variant || "Default",
                        stock: item.stock,
                        sku: item.sku || "",
                        attributes: item.attributes,
                        variants: item.variants || [],
                     }));
                     setCartItems(parsedCart);
                     console.log(
                        "Loaded from localStorage:",
                        parsedCart.length,
                        "items"
                     );
                  } catch (parseError) {
                     console.error("Parse error:", parseError);
                     setCartItems([]);
                  }
               } else {
                  console.log("No cart in localStorage");
                  setCartItems([]);
               }
            }
         } catch (error) {
            console.error("Error loading cart:", error);
            setCartItems([]);
         } finally {
            setIsLoading(false);
         }
      };
      loadCart();
   }, [token, user]);

   useEffect(() => {
      if (!token && !user && cartItems.length > 0) {
         // Guest mode: persist to localStorage
         const cartForStorage = cartItems.map((item) => ({
            id: item.id,
            productId: item.productId,
            slug: item.slug,
            name: item.name,
            image: item.image,
            sku: item.sku,
            variantName: item.variant,
            price: item.salePrice,
            originalPrice: item.price,
            qty: item.quantity,
            attributes: item.attributes || [],
            stock: item.stock,
            variants: item.variants || [],
         }));
         localStorage.setItem("cart", JSON.stringify(cartForStorage));
      }
   }, [cartItems, token, user]);

   const updateQuantity = (sku: string, newQuantity: number) => {
      if (newQuantity < 1) return;

      setCartItems((prevItems) =>
         prevItems.map((item) =>
            item.sku === sku
               ? { ...item, quantity: Math.min(newQuantity, item.stock) }
               : item
         )
      );

      if (token && user) {
         fetch(`http://localhost:5000/api/v1/carts/${sku}`, {
            method: "PUT",
            headers: {
               Authorization: `Bearer ${token}`,
               "Content-Type": "application/json",
            },
            body: JSON.stringify({ qty: newQuantity }),
         }).catch((error) => console.error("Error updating quantity:", error));
      }
   };

   const handleVariantChange = async (sku: string, newSku: string) => {
      const item = cartItems.find((i) => i.sku === sku);
      if (!item) return;

      const newVariant = item.variants?.find((v: any) => v.sku === newSku);
      if (!newVariant || newVariant.sku === item.sku) return;

      const newQty = Math.min(item.quantity, newVariant.stock);
      if (newQty === 0) {
         removeItem(sku);
         alert("Biến thể mới hết hàng, đã xóa khỏi giỏ.");
         return;
      }

      const updatedItem: CartItem = {
         ...item,
         sku: newVariant.sku,
         variant: newVariant.name,
         salePrice: newVariant.sale_price,
         stock: newVariant.stock,
         attributes: newVariant.attributes,
         quantity: newQty,
      };

      setCartItems((prev) =>
         prev.map((i) => (i.sku === sku ? updatedItem : i))
      );

      if (token && user) {
         try {
            await fetch(`http://localhost:5000/api/v1/carts/${sku}/variant`, {
               method: "PUT",
               headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
               },
               body: JSON.stringify({
                  newSku,
                  newVariantName: newVariant.name,
                  newPrice: newVariant.sale_price,
                  newStock: newVariant.stock,
                  qty: newQty,
               }),
            });
         } catch (error) {
            console.error("Error updating variant:", error);
         }
      }

      alert(
         `Đã thay đổi sang ${newVariant.name}, số lượng điều chỉnh thành ${newQty}`
      );
   };

   const removeItem = (sku: string) => {
      setCartItems((prevItems) => prevItems.filter((item) => item.sku !== sku));

      if (token && user) {
         fetch(`http://localhost:5000/api/v1/carts/${sku}`, {
            method: "DELETE",
            headers: {
               Authorization: `Bearer ${token}`,
            },
         }).catch((error) =>
            console.error("Error removing from server:", error)
         );
      }
   };

   const applyCoupon = () => {
      if (couponCode.trim()) {
         setAppliedCoupon(true);
      }
   };

   const subtotal = cartItems.reduce(
      (sum, item) => sum + item.salePrice * item.quantity,
      0
   );
   const discount = appliedCoupon ? 20 : 0;
   const shipping = subtotal >= 100 ? 0 : 15;
   const total = subtotal - discount + shipping;

   const formatPrice = (price: number) => {
      return new Intl.NumberFormat("en-US", {
         style: "currency",
         currency: "USD",
      }).format(price);
   };

   const handleCheckout = () => {
      console.log(cartItems.length);
      if (cartItems.length === 0) {
         alert("Giỏ hàng trống! Hãy thêm sản phẩm trước.");
         navigate("/");
         return;
      }
      navigate("/checkout", { state: { cartItems } });
   };

   if (isLoading) {
      return (
         <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto mb-4"></div>
               <p className="text-slate-600">Đang tải giỏ hàng...</p>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
         <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 py-6">
               <div className="flex items-center justify-between">
                  <div>
                     <h1 className="text-2xl font-bold text-slate-900">
                        Giỏ hàng
                     </h1>
                     <p className="text-sm text-slate-500 mt-1">
                        {cartItems.reduce(
                           (sum, item) => sum + item.quantity,
                           0
                        )}{" "}
                        sản phẩm
                     </p>
                  </div>
                  <button className="text-slate-600 hover:text-slate-900 text-sm font-medium">
                     ← Tiếp tục mua sắm
                  </button>
               </div>
            </div>
         </div>

         <div className="max-w-7xl mx-auto px-4 py-8">
            {cartItems.length > 0 ? (
               <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-3">
                     {cartItems.map((item) => (
                        <div
                           key={item.sku}
                           className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md hover:border-slate-300 transition-all group"
                        >
                           <div className="flex gap-5">
                              <div className="relative">
                                 <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-28 h-28 object-cover rounded-xl border border-slate-100"
                                 />
                                 {item.price > item.salePrice && (
                                    <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                       -
                                       {Math.round(
                                          ((item.price - item.salePrice) /
                                             item.price) *
                                             100
                                       )}
                                       %
                                    </div>
                                 )}
                              </div>

                              <div className="flex-1 min-w-0">
                                 <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1 min-w-0">
                                       <h3 className="font-semibold text-slate-900 text-base truncate">
                                          {item.name}
                                       </h3>
                                       {item.variants &&
                                       item.variants.length > 1 ? (
                                          <select
                                             value={item.sku}
                                             onChange={(e) =>
                                                handleVariantChange(
                                                   item.sku,
                                                   e.target.value
                                                )
                                             }
                                             className="text-sm text-slate-500 mt-0.5 bg-transparent border border-slate-200 rounded px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                          >
                                             {item.variants.map((v: any) => (
                                                <option
                                                   key={v.sku}
                                                   value={v.sku}
                                                >
                                                   {v.name} -{" "}
                                                   {formatPrice(v.sale_price)}
                                                </option>
                                             ))}
                                          </select>
                                       ) : (
                                          <p className="text-sm text-slate-500 mt-0.5">
                                             {item.variant}
                                          </p>
                                       )}
                                    </div>
                                    <button
                                       onClick={() => removeItem(item.sku)}
                                       className="text-slate-400 hover:text-red-500 transition-colors"
                                    >
                                       <svg
                                          className="w-5 h-5"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                       >
                                          <path
                                             strokeLinecap="round"
                                             strokeLinejoin="round"
                                             strokeWidth={2}
                                             d="M6 18L18 6M6 6l12 12"
                                          />
                                       </svg>
                                    </button>
                                 </div>

                                 <div className="flex items-center gap-2 mb-3">
                                    <span className="text-lg font-bold text-slate-900">
                                       {formatPrice(item.salePrice)}
                                    </span>
                                    {item.price > item.salePrice && (
                                       <span className="text-sm text-slate-400 line-through">
                                          {formatPrice(item.price)}
                                       </span>
                                    )}
                                 </div>

                                 <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 bg-slate-50 rounded-lg p-1">
                                       <button
                                          onClick={() =>
                                             updateQuantity(
                                                item.sku,
                                                item.quantity - 1
                                             )
                                          }
                                          className="w-8 h-8 rounded-md hover:bg-white transition-colors flex items-center justify-center text-slate-600"
                                       >
                                          <svg
                                             className="w-4 h-4"
                                             fill="none"
                                             stroke="currentColor"
                                             viewBox="0 0 24 24"
                                          >
                                             <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M20 12H4"
                                             />
                                          </svg>
                                       </button>
                                       <span className="font-semibold text-slate-900 w-8 text-center">
                                          {item.quantity}
                                       </span>
                                       <button
                                          onClick={() =>
                                             updateQuantity(
                                                item.sku,
                                                item.quantity + 1
                                             )
                                          }
                                          disabled={item.quantity >= item.stock}
                                          className="w-8 h-8 rounded-md hover:bg-white disabled:opacity-30 transition-colors flex items-center justify-center text-slate-600"
                                       >
                                          <svg
                                             className="w-4 h-4"
                                             fill="none"
                                             stroke="currentColor"
                                             viewBox="0 0 24 24"
                                          >
                                             <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M12 4v16m8-8H4"
                                             />
                                          </svg>
                                       </button>
                                    </div>

                                    <span className="font-bold text-slate-900 text-lg">
                                       {formatPrice(
                                          item.salePrice * item.quantity
                                       )}
                                    </span>
                                 </div>

                                 {item.quantity >= item.stock && (
                                    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                                       <svg
                                          className="w-3 h-3"
                                          fill="currentColor"
                                          viewBox="0 0 20 20"
                                       >
                                          <path
                                             fillRule="evenodd"
                                             d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                             clipRule="evenodd"
                                          />
                                       </svg>
                                       Đã đạt số lượng tối đa
                                    </p>
                                 )}
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>

                  <div className="lg:col-span-1">
                     <div className="bg-white border border-slate-200 rounded-2xl p-6 sticky top-24">
                        <h2 className="text-lg font-bold text-slate-900 mb-6">
                           Tóm tắt đơn hàng
                        </h2>

                        <div className="mb-4">
                           <div className="flex items-center gap-2 mb-3">
                              <h3 className="font-semibold text-slate-900">
                                 Mã giảm giá
                              </h3>
                           </div>
                           <div className="flex gap-2">
                              <input
                                 type="text"
                                 value={couponCode}
                                 onChange={(e) => setCouponCode(e.target.value)}
                                 placeholder="Nhập mã của bạn"
                                 className="flex-1 px-4 py-2.5 bg-white border border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-sm"
                              />
                              <button
                                 onClick={applyCoupon}
                                 className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium text-sm"
                              >
                                 Áp dụng
                              </button>
                           </div>
                           {appliedCoupon && (
                              <div className="mt-3 flex items-center gap-2 text-emerald-700 text-sm">
                                 <svg
                                    className="w-4 h-4"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                 >
                                    <path
                                       fillRule="evenodd"
                                       d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                       clipRule="evenodd"
                                    />
                                 </svg>
                                 Đã áp dụng mã giảm giá
                              </div>
                           )}
                        </div>

                        <div className="space-y-3 mb-6 pb-6 border-b border-slate-100">
                           <div className="flex justify-between text-slate-600 text-sm">
                              <span>Tạm tính</span>
                              <span className="font-medium">
                                 {formatPrice(subtotal)}
                              </span>
                           </div>
                           {appliedCoupon && (
                              <div className="flex justify-between text-emerald-600 text-sm">
                                 <span>Giảm giá</span>
                                 <span className="font-medium">
                                    -{formatPrice(discount)}
                                 </span>
                              </div>
                           )}
                           <div className="flex justify-between text-slate-600 text-sm">
                              <span>Phí vận chuyển</span>
                              <span className="font-medium">
                                 {shipping === 0
                                    ? "Miễn phí"
                                    : formatPrice(shipping)}
                              </span>
                           </div>
                        </div>

                        {subtotal < 100 && (
                           <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                              <p className="text-xs text-amber-700">
                                 Mua thêm {formatPrice(100 - subtotal)} để được
                                 miễn phí vận chuyển
                              </p>
                           </div>
                        )}

                        <div className="flex justify-between items-center mb-6">
                           <span className="text-slate-900 font-semibold">
                              Tổng cộng
                           </span>
                           <span className="text-2xl font-bold text-slate-900">
                              {formatPrice(total)}
                           </span>
                        </div>

                        <button
                           onClick={handleCheckout}
                           className="w-full py-3.5 rounded-xl font-semibold mb-3 shadow-sm hover:shadow-md transition-all bg-slate-900 text-white hover:bg-slate-800"
                        >
                           Thanh toán
                        </button>

                        <button className="w-full bg-slate-100 text-slate-700 py-3 rounded-xl hover:bg-slate-200 transition-colors font-medium text-sm">
                           Tiếp tục mua sắm
                        </button>
                     </div>
                  </div>
               </div>
            ) : (
               <div className="text-center py-20">
                  <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                     <svg
                        className="w-12 h-12 text-slate-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                     >
                        <path
                           strokeLinecap="round"
                           strokeLinejoin="round"
                           strokeWidth={1.5}
                           d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                        />
                     </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                     Giỏ hàng trống
                  </h2>
                  <p className="text-slate-500 mb-8">
                     Thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm
                  </p>
                  <button className="bg-slate-900 text-white px-8 py-3 rounded-xl hover:bg-slate-800 transition-colors font-medium">
                     Khám phá sản phẩm
                  </button>
               </div>
            )}
         </div>
      </div>
   );
};

export default Cart;
