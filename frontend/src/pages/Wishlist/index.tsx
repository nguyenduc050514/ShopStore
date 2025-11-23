import React, { useState } from "react";

interface WishlistItem {
   id: number;
   name: string;
   image: string;
   price: number;
   salePrice: number;
   stock: number;
   category: string;
   rating: number;
   inStock: boolean;
}

const Wishlist: React.FC = () => {
   const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([
      {
         id: 1,
         name: "Dưa lưới hữu cơ",
         image: "https://i.ibb.co/tTCGQbtP/dualuoirx1.jpg",
         price: 55000,
         salePrice: 50000,
         stock: 10,
         category: "Trái cây",
         rating: 4.5,
         inStock: true,
      },
      {
         id: 2,
         name: "Cà chua bi hữu cơ",
         image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400",
         price: 35000,
         salePrice: 30000,
         stock: 25,
         category: "Rau củ",
         rating: 4.8,
         inStock: true,
      },
      {
         id: 3,
         name: "Xoài cát Hòa Lộc",
         image: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400",
         price: 75000,
         salePrice: 65000,
         stock: 0,
         category: "Trái cây",
         rating: 4.9,
         inStock: false,
      },
      {
         id: 4,
         name: "Rau cải ngọt hữu cơ",
         image: "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=400",
         price: 20000,
         salePrice: 18000,
         stock: 50,
         category: "Rau củ",
         rating: 4.6,
         inStock: true,
      },
      {
         id: 5,
         name: "Dâu tây Đà Lạt",
         image: "https://images.unsplash.com/photo-1543158181-e6f9f6712055?w=400",
         price: 120000,
         salePrice: 100000,
         stock: 15,
         category: "Trái cây",
         rating: 4.7,
         inStock: true,
      },
      {
         id: 6,
         name: "Bơ sáp Đắk Lắk",
         image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400",
         price: 45000,
         salePrice: 40000,
         stock: 8,
         category: "Trái cây",
         rating: 4.9,
         inStock: true,
      },
   ]);

   const [showToast, setShowToast] = useState(false);
   const [toastMessage, setToastMessage] = useState("");

   const removeFromWishlist = (id: number) => {
      setWishlistItems(wishlistItems.filter((item) => item.id !== id));
      displayToast("Đã xóa khỏi danh sách yêu thích");
   };

   const addToCart = (item: WishlistItem) => {
      if (!item.inStock) return;
      displayToast(`Đã thêm "${item.name}" vào giỏ hàng`);
   };

   const displayToast = (message: string) => {
      setToastMessage(message);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
   };

   const formatPrice = (price: number) => {
      return new Intl.NumberFormat("vi-VN", {
         style: "currency",
         currency: "VND",
      }).format(price);
   };

   const renderStars = (rating: number) => {
      const stars = [];
      const fullStars = Math.floor(rating);
      const hasHalfStar = rating % 1 !== 0;

      for (let i = 0; i < fullStars; i++) {
         stars.push(
            <svg
               key={`full-${i}`}
               className="w-4 h-4 text-yellow-400 fill-current"
               viewBox="0 0 20 20"
            >
               <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
            </svg>
         );
      }

      if (hasHalfStar) {
         stars.push(
            <svg
               key="half"
               className="w-4 h-4 text-yellow-400"
               viewBox="0 0 20 20"
            >
               <defs>
                  <linearGradient id="half">
                     <stop offset="50%" stopColor="currentColor" />
                     <stop offset="50%" stopColor="#d1d5db" />
                  </linearGradient>
               </defs>
               <path
                  fill="url(#half)"
                  d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"
               />
            </svg>
         );
      }

      const emptyStars = 5 - Math.ceil(rating);
      for (let i = 0; i < emptyStars; i++) {
         stars.push(
            <svg
               key={`empty-${i}`}
               className="w-4 h-4 text-gray-300 fill-current"
               viewBox="0 0 20 20"
            >
               <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
            </svg>
         );
      }

      return stars;
   };

   return (
      <div className="min-h-screen bg-gray-50">
         {/* Toast Notification */}
         {showToast && (
            <div className="fixed top-6 right-6 z-50 animate-slide-in">
               <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 flex items-center gap-3 min-w-[320px]">
                  <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center flex-shrink-0">
                     <svg
                        className="w-5 h-5 text-emerald-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                     >
                        <path
                           fillRule="evenodd"
                           d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                           clipRule="evenodd"
                        />
                     </svg>
                  </div>
                  <span className="text-sm text-gray-700 font-medium">
                     {toastMessage}
                  </span>
               </div>
            </div>
         )}

         <div className="max-w-7xl mx-auto px-4 py-12">
            {/* Header */}
            <div className="mb-8">
               <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Danh sách yêu thích
               </h1>
               <p className="text-gray-500">
                  {wishlistItems.length > 0
                     ? `Bạn có ${wishlistItems.length} sản phẩm trong danh sách yêu thích`
                     : "Chưa có sản phẩm nào trong danh sách yêu thích"}
               </p>
            </div>

            {wishlistItems.length > 0 ? (
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {wishlistItems.map((item) => (
                     <div
                        key={item.id}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300 group"
                     >
                        {/* Image */}
                        <div className="relative overflow-hidden bg-gray-100">
                           <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                           />
                           {/* Badges */}
                           <div className="absolute top-3 left-3 flex flex-col gap-2">
                              {item.price > item.salePrice && (
                                 <span className="bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-lg">
                                    -
                                    {Math.round(
                                       ((item.price - item.salePrice) /
                                          item.price) *
                                          100
                                    )}
                                    %
                                 </span>
                              )}
                              {!item.inStock && (
                                 <span className="bg-gray-800 text-white text-xs font-semibold px-2 py-1 rounded-lg">
                                    Hết hàng
                                 </span>
                              )}
                           </div>
                           {/* Remove Button */}
                           <button
                              onClick={() => removeFromWishlist(item.id)}
                              className="absolute top-3 right-3 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-red-50 transition-colors"
                           >
                              <svg
                                 className="w-5 h-5 text-red-500"
                                 fill="currentColor"
                                 viewBox="0 0 20 20"
                              >
                                 <path
                                    fillRule="evenodd"
                                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                                    clipRule="evenodd"
                                 />
                              </svg>
                           </button>
                        </div>

                        {/* Content */}
                        <div className="p-4">
                           {/* Category */}
                           <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                                 {item.category}
                              </span>
                              <div className="flex items-center gap-1">
                                 {renderStars(item.rating)}
                                 <span className="text-xs text-gray-500 ml-1">
                                    ({item.rating})
                                 </span>
                              </div>
                           </div>

                           {/* Name */}
                           <h3 className="text-base font-semibold text-gray-900 mb-3 line-clamp-2">
                              {item.name}
                           </h3>

                           {/* Price */}
                           <div className="flex items-baseline gap-2 mb-4">
                              <span className="text-xl font-bold text-gray-900">
                                 {formatPrice(item.salePrice)}
                              </span>
                              {item.price > item.salePrice && (
                                 <span className="text-sm text-gray-400 line-through">
                                    {formatPrice(item.price)}
                                 </span>
                              )}
                           </div>

                           {/* Stock Info */}
                           {item.inStock && item.stock < 20 && (
                              <div className="flex items-center gap-1 text-xs text-amber-600 mb-3">
                                 <svg
                                    className="w-4 h-4"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                 >
                                    <path
                                       fillRule="evenodd"
                                       d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                       clipRule="evenodd"
                                    />
                                 </svg>
                                 Chỉ còn {item.stock} sản phẩm
                              </div>
                           )}

                           {/* Add to Cart Button */}
                           <button
                              onClick={() => addToCart(item)}
                              disabled={!item.inStock}
                              className={`w-full py-3 rounded-xl font-semibold text-sm transition-colors ${
                                 item.inStock
                                    ? "bg-emerald-500 text-white hover:bg-emerald-600"
                                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                              }`}
                           >
                              {item.inStock
                                 ? "Thêm vào giỏ hàng"
                                 : "Tạm hết hàng"}
                           </button>
                        </div>
                     </div>
                  ))}
               </div>
            ) : (
               /* Empty State */
               <div className="text-center py-20">
                  <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                     <svg
                        className="w-16 h-16 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                     >
                        <path
                           strokeLinecap="round"
                           strokeLinejoin="round"
                           strokeWidth={1.5}
                           d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                     </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-3">
                     Danh sách yêu thích trống
                  </h2>
                  <p className="text-gray-500 mb-8">
                     Hãy thêm sản phẩm yêu thích để không bỏ lỡ!
                  </p>
                  <button className="bg-emerald-500 text-white px-8 py-3 rounded-xl hover:bg-emerald-600 transition-colors font-medium">
                     Khám phá sản phẩm
                  </button>
               </div>
            )}
         </div>

         {/* Benefits Section */}
         {wishlistItems.length > 0 && (
            <div className="bg-white py-12 border-t border-gray-100 mt-16">
               <div className="max-w-7xl mx-auto px-4">
                  <div className="grid md:grid-cols-4 gap-8">
                     <div className="text-center">
                        <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                           <svg
                              className="w-8 h-8 text-emerald-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                           >
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth={2}
                                 d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                              />
                           </svg>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                           Lưu sản phẩm
                        </h4>
                        <p className="text-sm text-gray-500">
                           Dễ dàng theo dõi
                        </p>
                     </div>
                     <div className="text-center">
                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                           <svg
                              className="w-8 h-8 text-blue-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                           >
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth={2}
                                 d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                              />
                           </svg>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                           Thông báo giá
                        </h4>
                        <p className="text-sm text-gray-500">Khi có giảm giá</p>
                     </div>
                     <div className="text-center">
                        <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                           <svg
                              className="w-8 h-8 text-purple-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                           >
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth={2}
                                 d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                           </svg>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                           Có hàng trở lại
                        </h4>
                        <p className="text-sm text-gray-500">
                           Nhận thông báo ngay
                        </p>
                     </div>
                     <div className="text-center">
                        <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                           <svg
                              className="w-8 h-8 text-green-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                           >
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth={2}
                                 d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                              />
                           </svg>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                           Chia sẻ dễ dàng
                        </h4>
                        <p className="text-sm text-gray-500">Với bạn bè</p>
                     </div>
                  </div>
               </div>
            </div>
         )}

         <style>{`
            @keyframes slide-in {
               from {
                  opacity: 0;
                  transform: translateX(100%);
               }
               to {
                  opacity: 1;
                  transform: translateX(0);
               }
            }
            .animate-slide-in {
               animation: slide-in 0.3s ease;
            }
            .line-clamp-2 {
               display: -webkit-box;
               -webkit-line-clamp: 2;
               -webkit-box-orient: vertical;
               overflow: hidden;
            }
         `}</style>
      </div>
   );
};

export default Wishlist;
