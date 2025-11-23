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
   sku?: string;
   attributes?: Array<{
      name: string;
      value: string;
      slug: string;
      slug_value: string;
   }>;
   variants?: Array<any>;
}

interface CheckoutForm {
   fullName: string;
   phone: string;
   email: string;
   address: string;
   city: string;
   postalCode: string;
   country: string;
   ward?: string;
   district?: string;
}

interface UserData {
   _id: string;
   username: string;
   email: string;
   full_name: string;
   phone: string;
   addresses: Array<{
      _id: string;
      type: string;
      recipient_name: string;
      recipient_phone: string;
      address_line: string;
      ward: string;
      district: string;
      city: string;
      postal_code: string;
      country: string;
      is_default: boolean;
   }>;
}

const Checkout: React.FC = () => {
   const navigate = useNavigate();
   const { user, token } = useAuth();
   const [cartItems, setCartItems] = useState<CartItem[]>([]);
   const [couponCode, setCouponCode] = useState<string>("");
   const [appliedCoupon, setAppliedCoupon] = useState<boolean>(false);
   const [formData, setFormData] = useState<CheckoutForm>({
      fullName: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      postalCode: "",
      country: "Vietnam",
      ward: "",
      district: "",
   });
   const [errors, setErrors] = useState<{ [key: string]: string }>({});
   const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
   const [userData, setUserData] = useState<UserData | null>(null);
   const [loading, setLoading] = useState<boolean>(true);

   // ✅ Load cart từ server hoặc localStorage
   useEffect(() => {
      const loadCart = async () => {
         try {
            setLoading(true);

            if (token && user) {
               // Load từ server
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

               if (response.ok) {
                  const data = await response.json();
                  const serverCart = data.items || [];

                  const mappedCart: CartItem[] = serverCart.map(
                     (item: any) => ({
                        productId: item.productId || item.id,
                        id: item.id,
                        name: item.name,
                        slug: item.slug || item.productId || item.id,
                        image: item.image,
                        price: item.originalPrice || item.price,
                        salePrice: item.price || item.sale_price,
                        quantity: item.qty || item.quantity || 1,
                        variant: item.variantName || item.variant || "Default",
                        stock: item.stock,
                        sku: item.sku,
                        attributes: item.attributes,
                        variants: item.variants || [],
                     })
                  );

                  if (mappedCart.length === 0) {
                     navigate("/cart");
                     return;
                  }

                  setCartItems(mappedCart);
                  console.log("Loaded from server:", mappedCart);
               } else {
                  navigate("/cart");
               }
            } else {
               // Load từ localStorage (guest)
               const storedCart = localStorage.getItem("cart");
               if (storedCart) {
                  const parsedCart: CartItem[] = JSON.parse(storedCart).map(
                     (item: any) => ({
                        productId: item.productId || item.id,
                        id: item.id,
                        name: item.name,
                        slug: item.slug || item.productId || item.id,
                        image: item.image,
                        price: item.originalPrice || item.price,
                        salePrice: item.price,
                        quantity: item.qty || item.quantity || 1,
                        variant: item.variantName || item.variant || "Default",
                        stock: item.stock,
                        sku: item.sku,
                        attributes: item.attributes,
                        variants: item.variants || [],
                     })
                  );
                  setCartItems(parsedCart);
                  console.log("Loaded from localStorage:", parsedCart);
               } else {
                  navigate("/cart");
               }
            }
         } catch (error) {
            console.error("Error loading cart:", error);
            navigate("/cart");
         } finally {
            setLoading(false);
         }
      };

      loadCart();
   }, [token, user, navigate]);

   useEffect(() => {
      if (token) {
         fetchUserData(token);
      } else {
         setLoading(false);
      }
   }, [token]);

   const fetchUserData = async (authToken: string) => {
      try {
         const response = await fetch("http://localhost:5000/api/v1/auth/me", {
            headers: {
               Authorization: `Bearer ${authToken}`,
            },
         });
         if (response.ok) {
            const user = await response.json();
            setUserData(user);
            // Pre-fill form
            setFormData((prev) => ({
               ...prev,
               fullName: user.full_name || "",
               phone: user.phone || "",
               email: user.email || "",
            }));
            // Pre-fill default address
            const defaultAddress = user.addresses?.find(
               (addr: any) => addr.is_default
            );
            if (defaultAddress) {
               setFormData((prev) => ({
                  ...prev,
                  address: defaultAddress.address_line || "",
                  city: defaultAddress.city || "",
                  postalCode: defaultAddress.postal_code || "",
                  country: defaultAddress.country || "Vietnam",
                  ward: defaultAddress.ward || "",
                  district: defaultAddress.district || "",
               }));
            }
         }
      } catch (error) {
         console.error("Error fetch user:", error);
      }
   };

   // Load coupon
   useEffect(() => {
      const storedCoupon = localStorage.getItem("appliedCoupon");
      if (storedCoupon) {
         setAppliedCoupon(JSON.parse(storedCoupon));
         const storedCode = localStorage.getItem("couponCode");
         if (storedCode) setCouponCode(storedCode);
      }
   }, []);

   // Save coupon
   useEffect(() => {
      localStorage.setItem("appliedCoupon", JSON.stringify(appliedCoupon));
      if (appliedCoupon) {
         localStorage.setItem("couponCode", couponCode);
      } else {
         localStorage.removeItem("couponCode");
      }
   }, [appliedCoupon, couponCode]);

   const removeItem = (id: string) => {
      setCartItems(cartItems.filter((item) => item.id !== id));
   };

   const applyCoupon = () => {
      if (couponCode.trim()) {
         setAppliedCoupon(true);
      }
   };

   const handleInputChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
   ) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
      if (errors[name]) {
         setErrors((prev) => ({ ...prev, [name]: "" }));
      }
   };

   const validateForm = (): boolean => {
      const newErrors: { [key: string]: string } = {};

      if (!formData.fullName.trim()) newErrors.fullName = "Họ tên là bắt buộc.";
      if (!formData.phone.trim())
         newErrors.phone = "Số điện thoại là bắt buộc.";
      else if (!/^\d{10,11}$/.test(formData.phone.replace(/\D/g, ""))) {
         newErrors.phone = "Số điện thoại không hợp lệ (10-11 chữ số).";
      }
      if (!formData.email.trim()) newErrors.email = "Email là bắt buộc.";
      else if (!/\S+@\S+\.\S+/.test(formData.email)) {
         newErrors.email = "Email không hợp lệ.";
      }
      if (!formData.address.trim()) newErrors.address = "Địa chỉ là bắt buộc.";
      if (!formData.city.trim()) newErrors.city = "Thành phố là bắt buộc.";
      if (!formData.postalCode.trim())
         newErrors.postalCode = "Mã bưu điện là bắt buộc.";
      if (!/^\d{5,6}$/.test(formData.postalCode)) {
         newErrors.postalCode = "Mã bưu điện không hợp lệ (5-6 chữ số).";
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
   };
   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateForm()) return;

      if (cartItems.length === 0) {
         alert("Giỏ hàng trống!");
         return;
      }

      setIsSubmitting(true);
      try {
         const headers: Record<string, string> = {
            "Content-Type": "application/json",
         };

         if (token) {
            headers["Authorization"] = `Bearer ${token}`;
         }
         const items = cartItems.map((item) => {
            const productSlug = item.slug || item.productId || item.id;

            if (!productSlug || productSlug.trim() === "") {
               throw new Error(
                  `Sản phẩm "${item.name}" không có slug. Vui lòng làm mới giỏ hàng.`
               );
            }

            return {
               product_slug: productSlug.trim(),
               variant_sku: (item.sku || "default").trim(),
               quantity: item.quantity,
               price: item.salePrice,
               total: item.salePrice * item.quantity,
            };
         });

         let newAddress = null;
         if (userData) {
            const defaultAddress = userData.addresses?.find(
               (addr) => addr.is_default
            );
            const isNewAddress =
               !defaultAddress ||
               defaultAddress.address_line !== formData.address ||
               defaultAddress.city !== formData.city ||
               defaultAddress.postal_code !== formData.postalCode;

            if (isNewAddress) {
               newAddress = {
                  type: "home",
                  recipient_name: formData.fullName,
                  recipient_phone: formData.phone,
                  address_line: formData.address,
                  ward: formData.ward || "",
                  district: formData.district || "",
                  city: formData.city,
                  postal_code: formData.postalCode,
                  country: formData.country,
                  is_default: true,
               };
            }
         }

         // Update address if needed
         if (newAddress && userData?._id) {
            try {
               await fetch(
                  `http://localhost:5000/api/v1/users/${userData._id}/address`,
                  {
                     method: "PATCH",
                     headers,
                     body: JSON.stringify({ address: newAddress }),
                  }
               );
            } catch (addressError) {
               console.error("Address update error:", addressError);
            }
         }

         // Create order
         const response = await fetch("http://localhost:5000/api/v1/orders", {
            method: "POST",
            headers,
            body: JSON.stringify({
               items,
               subtotal,
               discount,
               shipping_fee: shipping,
               payment_method: "COD",
               couponCode: appliedCoupon ? couponCode : undefined,
               billingForm: formData,
            }),
         });

         if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
               errorData.error || `HTTP error! status: ${response.status}`
            );
         }

         const result = await response.json();

         if (token && user) {
            try {
               const deleteResponse = await fetch(
                  "http://localhost:5000/api/v1/carts",
                  {
                     method: "DELETE",
                     headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                     },
                  }
               );

               if (deleteResponse.ok) {
                  console.log("✓ Đã xóa cart trong DB");
               } else {
                  console.warn("Không thể xóa cart trong DB");
               }
            } catch (clearError) {
               console.error("Error clearing cart from server:", clearError);
            }
         }

         localStorage.removeItem("cart");
         localStorage.removeItem("appliedCoupon");
         localStorage.removeItem("couponCode");

         setCartItems([]);
         setAppliedCoupon(false);
         setCouponCode("");

         navigate("/order-success", {
            state: { orderId: result.order.order_number },
         });
      } catch (error: any) {
         console.error("Error submit:", error);
         alert(
            error.message || "Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại."
         );
      } finally {
         setIsSubmitting(false);
      }
   };

   const subtotal = cartItems.reduce(
      (sum, item) => sum + item.salePrice * item.quantity,
      0
   );
   const discount = appliedCoupon ? Math.min(20, subtotal * 0.2) : 0;
   const shipping = subtotal >= 100 ? 0 : 15;
   const total = subtotal - discount + shipping;

   const formatPrice = (price: number) => {
      return new Intl.NumberFormat("en-US", {
         style: "currency",
         currency: "USD",
      }).format(price);
   };

   if (loading) {
      return (
         <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto mb-4"></div>
               <p className="text-slate-600">Đang tải...</p>
            </div>
         </div>
      );
   }

   if (cartItems.length === 0) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex items-center justify-center">
            <div className="text-center">
               <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  Giỏ hàng trống
               </h2>
               <button
                  onClick={() => navigate("/cart")}
                  className="bg-slate-900 text-white px-6 py-3 rounded-xl hover:bg-slate-800 transition-colors"
               >
                  Quay lại giỏ hàng
               </button>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
         <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 py-4">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                     <button
                        onClick={() => navigate("/cart")}
                        className="text-slate-600 hover:text-slate-900"
                     >
                        ← Quay lại giỏ hàng
                     </button>
                  </div>
                  <h1 className="text-xl font-bold text-slate-900">
                     Thanh toán
                  </h1>
               </div>
            </div>
         </div>

         <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="grid lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                     <h2 className="text-lg font-bold text-slate-900 mb-6">
                        Thông tin giao hàng
                     </h2>
                     <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-medium text-slate-700 mb-1">
                                 Họ và tên *
                              </label>
                              <input
                                 type="text"
                                 name="fullName"
                                 value={formData.fullName}
                                 onChange={handleInputChange}
                                 className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.fullName
                                       ? "border-red-500"
                                       : "border-slate-300"
                                 }`}
                                 placeholder="Nhập họ và tên"
                              />
                              {errors.fullName && (
                                 <p className="text-xs text-red-500 mt-1">
                                    {errors.fullName}
                                 </p>
                              )}
                           </div>
                           <div>
                              <label className="block text-sm font-medium text-slate-700 mb-1">
                                 Số điện thoại *
                              </label>
                              <input
                                 type="tel"
                                 name="phone"
                                 value={formData.phone}
                                 onChange={handleInputChange}
                                 className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.phone
                                       ? "border-red-500"
                                       : "border-slate-300"
                                 }`}
                                 placeholder="Nhập số điện thoại"
                              />
                              {errors.phone && (
                                 <p className="text-xs text-red-500 mt-1">
                                    {errors.phone}
                                 </p>
                              )}
                           </div>
                           <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-slate-700 mb-1">
                                 Email *
                              </label>
                              <input
                                 type="email"
                                 name="email"
                                 value={formData.email}
                                 onChange={handleInputChange}
                                 className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.email
                                       ? "border-red-500"
                                       : "border-slate-300"
                                 }`}
                                 placeholder="Nhập email"
                              />
                              {errors.email && (
                                 <p className="text-xs text-red-500 mt-1">
                                    {errors.email}
                                 </p>
                              )}
                           </div>
                           <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-slate-700 mb-1">
                                 Địa chỉ chi tiết *
                              </label>
                              <input
                                 type="text"
                                 name="address"
                                 value={formData.address}
                                 onChange={handleInputChange}
                                 className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.address
                                       ? "border-red-500"
                                       : "border-slate-300"
                                 }`}
                                 placeholder="Số nhà, đường, phường/xã"
                              />
                              {errors.address && (
                                 <p className="text-xs text-red-500 mt-1">
                                    {errors.address}
                                 </p>
                              )}
                           </div>
                           <div>
                              <label className="block text-sm font-medium text-slate-700 mb-1">
                                 Thành phố *
                              </label>
                              <input
                                 type="text"
                                 name="city"
                                 value={formData.city}
                                 onChange={handleInputChange}
                                 className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.city
                                       ? "border-red-500"
                                       : "border-slate-300"
                                 }`}
                                 placeholder="Nhập thành phố"
                              />
                              {errors.city && (
                                 <p className="text-xs text-red-500 mt-1">
                                    {errors.city}
                                 </p>
                              )}
                           </div>
                           <div>
                              <label className="block text-sm font-medium text-slate-700 mb-1">
                                 Mã bưu điện *
                              </label>
                              <input
                                 type="text"
                                 name="postalCode"
                                 value={formData.postalCode}
                                 onChange={handleInputChange}
                                 className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.postalCode
                                       ? "border-red-500"
                                       : "border-slate-300"
                                 }`}
                                 placeholder="Nhập mã bưu điện"
                              />
                              {errors.postalCode && (
                                 <p className="text-xs text-red-500 mt-1">
                                    {errors.postalCode}
                                 </p>
                              )}
                           </div>
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-slate-700 mb-1">
                              Quốc gia
                           </label>
                           <select
                              name="country"
                              value={formData.country}
                              onChange={handleInputChange}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                           >
                              <option value="Vietnam">Việt Nam</option>
                           </select>
                        </div>
                     </form>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                     <h2 className="text-lg font-bold text-slate-900 mb-4">
                        Xem lại giỏ hàng
                     </h2>
                     <div className="space-y-3 max-h-96 overflow-y-auto">
                        {cartItems.map((item) => (
                           <div
                              key={item.sku || item.id}
                              className="flex items-center gap-4 py-3 border-b border-slate-100 last:border-b-0"
                           >
                              <img
                                 src={item.image}
                                 alt={item.name}
                                 className="w-16 h-16 object-cover rounded-lg"
                              />
                              <div className="flex-1 min-w-0">
                                 <h3 className="font-medium text-slate-900 truncate">
                                    {item.name}
                                 </h3>
                                 <p className="text-sm text-slate-500">
                                    {item.variant}
                                 </p>
                                 <p className="text-sm font-medium text-slate-900">
                                    {formatPrice(item.salePrice)} x{" "}
                                    {item.quantity}
                                 </p>
                              </div>
                              <div className="text-right">
                                 <p className="font-semibold">
                                    {formatPrice(
                                       item.salePrice * item.quantity
                                    )}
                                 </p>
                                 <button
                                    onClick={() => removeItem(item.id)}
                                    className="text-sm text-red-500 hover:underline mt-1"
                                 >
                                    Xóa
                                 </button>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>

               <div className="lg:col-span-1">
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 sticky top-24">
                     <h2 className="text-lg font-bold text-slate-900 mb-6">
                        Tóm tắt đơn hàng
                     </h2>

                     <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                           <h3 className="font-semibold text-slate-900">
                              Mã giảm giá
                           </h3>
                        </div>
                        <div className="flex gap-2">
                           <input
                              type="text"
                              value={couponCode}
                              onChange={(e) => setCouponCode(e.target.value)}
                              placeholder="Nhập mã giảm giá"
                              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                           />
                           <button
                              type="button"
                              onClick={applyCoupon}
                              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                           >
                              Áp dụng
                           </button>
                        </div>
                        {appliedCoupon && (
                           <p className="text-sm text-emerald-600 mt-2">
                              Đã áp dụng!
                           </p>
                        )}
                     </div>

                     <div className="space-y-3 mb-6">
                        <div className="flex justify-between">
                           <span className="text-sm text-slate-600">
                              Tạm tính
                           </span>
                           <span className="font-medium">
                              {formatPrice(subtotal)}
                           </span>
                        </div>
                        {appliedCoupon && (
                           <div className="flex justify-between text-emerald-600">
                              <span className="text-sm">Giảm giá</span>
                              <span className="font-medium">
                                 -{formatPrice(discount)}
                              </span>
                           </div>
                        )}
                        <div className="flex justify-between">
                           <span className="text-sm text-slate-600">
                              Phí vận chuyển
                           </span>
                           <span className="font-medium">
                              {shipping === 0
                                 ? "Miễn phí"
                                 : formatPrice(shipping)}
                           </span>
                        </div>
                     </div>

                     <div className="border-t border-slate-200 pt-4 mb-6">
                        <div className="flex justify-between items-center">
                           <span className="text-lg font-semibold text-slate-900">
                              Tổng cộng
                           </span>
                           <span className="text-2xl font-bold text-slate-900">
                              {formatPrice(total)}
                           </span>
                        </div>
                     </div>

                     <button
                        type="submit"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-semibold disabled:opacity-50"
                     >
                        {isSubmitting ? "Đang xử lý..." : "Hoàn tất đặt hàng"}
                     </button>

                     <p className="text-xs text-slate-500 text-center mt-4">
                        Bằng cách đặt hàng, bạn đồng ý với Điều khoản dịch vụ
                        của chúng tôi.
                     </p>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Checkout;
