import { Link, useParams } from "react-router-dom";
import { ProductService } from "../../services/product.service";
import { useEffect, useState } from "react";
import type { ApiProduct, ApiVariant } from "./Types";
import Skeleton from "./Skeleton";

const ProductDetail: React.FC = () => {
   const { slug } = useParams();
   const [product, setProduct] = useState<ApiProduct | null>(null);
   const [selectedVariant, setSelectedVariant] = useState<ApiVariant | null>(
      null
   );
   const [quantity, setQuantity] = useState(1);
   const [loading, setLoading] = useState(true);
   const [selectedImage, setSelectedImage] = useState<string>("");

   const fetchProductBySlug = async (): Promise<void> => {
      try {
         setLoading(true);
         const response: ApiProduct = await ProductService.getProductBySlug(
            slug ?? ""
         );
         setProduct(response);
         if (response.variants && response.variants.length > 0) {
            setSelectedVariant(response.variants[0]);
            setSelectedImage(response.variants[0].gallery[0]?.url || "");
         }
      } catch (error) {
         console.error("Error get product by slug", error);
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      fetchProductBySlug();
   }, [slug]);

   if (loading) {
      return <Skeleton />;
   }

   if (!product || !selectedVariant) {
      return (
         <div className="mt-8 min-h-screen flex items-center justify-center">
            <div className="text-center">
               <p className="text-xl text-gray-600">Không tìm thấy sản phẩm</p>
            </div>
         </div>
      );
   }
   return (
      <div className="mt-8">
         <div className="container">
            <div className="text-gray-500">
               <Link to={"/"} className="hover:underline">
                  Home
               </Link>{" "}
               &gt;{" "}
               <Link
                  to={`/categories/${product.category_id.slug}`}
                  className="hover:underline"
               >
                  {product.category_id.name}
               </Link>{" "}
               &gt; <span className="text-gray-900">{product.name}</span>
            </div>

            <div className="mt-5">
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <figure>
                     <div className="bg-white rounded-lg border border-gray-200 p-4 relative">
                        <img
                           src={selectedImage}
                           alt={product.name}
                           className="w-full h-[500px] object-contain"
                        />

                        {product.flags.filter(
                           (f) => f.slug === "organic" || f.slug === "cold-sale"
                        ).length > 0 && (
                           <div className="flex gap-2 mt-2 flex-wrap absolute top-0 left-4">
                              {product.flags
                                 .filter(
                                    (f) =>
                                       f.slug === "organic" ||
                                       f.slug === "cold-sale"
                                 )
                                 .map((flag) => (
                                    <span
                                       key={flag.slug}
                                       className={`font-bold my-3 flex gap-1 text-[14px] w-fit px-2 py-2 rounded-full bg-gradient-to-r ${
                                          flag.slug === "organic"
                                             ? "from-[#D4FC79] to-[#96E6A1] text-[#166534]"
                                             : "from-[#A5EFFF] to-[#E7F8FD] text-[#0891B2]"
                                       }`}
                                    >
                                       {flag.icon && <span>{flag.icon}</span>}
                                       {flag.slug === "organic"
                                          ? "ORGANIC"
                                          : "COLD SALE"}
                                    </span>
                                 ))}
                           </div>
                        )}
                     </div>

                     {selectedVariant.gallery.length > 0 && (
                        <div className="flex items-center justify-center gap-4 mt-4 flex-wrap">
                           {selectedVariant.gallery.map((img, index) => (
                              <img
                                 key={index}
                                 src={img.url}
                                 alt=""
                                 onClick={() => setSelectedImage(img.url)}
                                 className={`w-20 h-20 object-cover cursor-pointer rounded border-2 transition-all ${
                                    selectedImage === img.url
                                       ? "border-[#16A34A] scale-105"
                                       : "border-gray-200 hover:border-gray-400"
                                 }`}
                              />
                           ))}
                        </div>
                     )}
                  </figure>

                  <div>
                     <h1 className="text-4xl font-bold">{product.name}</h1>

                     <div className="flex items-center mt-3 gap-3 border-b border-gray-200 pb-4 flex-wrap">
                        <span className="flex gap-1">
                           {[...Array(5)].map((_, index) => (
                              <svg
                                 key={index}
                                 className={`w-4 h-4 ${
                                    index <
                                    Math.floor(product.metrics?.rating_avg)
                                       ? "fill-yellow-400"
                                       : "fill-gray-300"
                                 }`}
                                 viewBox="0 0 20 20"
                              >
                                 <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                              </svg>
                           ))}
                        </span>
                        <div className="border border-gray-400 px-2 py-1 rounded font-semibold text-sm">
                           {product.metrics?.rating_avg.toFixed(1)}
                        </div>
                        <span className="text-gray-500 border-r pr-5 text-sm">
                           {product.metrics?.rating_count || 0} đánh giá
                        </span>
                        <div className="text-gray-500 text-sm">
                           SKU:{" "}
                           <span className="text-gray-900 font-bold">
                              {selectedVariant.sku}
                           </span>
                        </div>
                     </div>

                     <p className="mt-4 text-[18px] text-gray-500 leading-relaxed">
                        {product.description}
                     </p>

                     {product.variants.length > 0 && (
                        <div className="mt-6">
                           <h3 className="font-semibold text-lg mb-3">
                              {product.variants.length > 1
                                 ? "Chọn tùy chọn:"
                                 : "Thông tin sản phẩm:"}
                           </h3>

                           {product.variants.length > 1 && (
                              <div className="flex flex-wrap gap-3 mb-3">
                                 {product.variants.map((variant) => (
                                    <button
                                       key={variant.sku}
                                       onClick={() => {
                                          setSelectedVariant(variant);
                                          setQuantity(1);
                                          setSelectedImage(
                                             variant.gallery[0]?.url || ""
                                          );
                                       }}
                                       className={`px-4 py-3 border-2 rounded-lg font-medium transition-all ${
                                          selectedVariant.sku === variant.sku
                                             ? "border-[#16A34A] bg-green-50 text-[#16A34A] scale-105"
                                             : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
                                       }`}
                                    >
                                       <div className="font-semibold">
                                          {variant.name}
                                       </div>
                                    </button>
                                 ))}
                              </div>
                           )}

                           <p className="text-sm text-gray-600">
                              Còn lại:{" "}
                              <span
                                 className={`font-semibold ${
                                    selectedVariant.stock > 0
                                       ? "text-green-600"
                                       : "text-red-600"
                                 }`}
                              >
                                 {selectedVariant.stock}
                              </span>{" "}
                              sản phẩm
                           </p>
                        </div>
                     )}

                     <div className="flex gap-5 mt-6 items-center flex-wrap">
                        <span className="font-bold text-3xl text-[#DC2626]">
                           $
                           {(
                              selectedVariant.sale_price ||
                              selectedVariant.price
                           ).toFixed(2)}
                        </span>
                        {selectedVariant.sale_price && (
                           <>
                              <span className="line-through text-2xl text-gray-400">
                                 ${selectedVariant.price.toFixed(2)}
                              </span>
                              <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-bold">
                                 -
                                 {Math.round(
                                    ((selectedVariant.price -
                                       selectedVariant.sale_price) /
                                       selectedVariant.price) *
                                       100
                                 )}
                                 %
                              </span>
                           </>
                        )}
                     </div>

                     <div className="mt-6 flex gap-4 flex-wrap items-center">
                        <div className="flex items-center gap-8 border px-1 w-fit border-gray-300 rounded">
                           <button
                              onClick={() =>
                                 quantity > 1 && setQuantity(quantity - 1)
                              }
                              className="text-2xl cursor-pointer p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                              disabled={quantity <= 1}
                           >
                              -
                           </button>
                           <p className="text-2xl font-semibold">{quantity}</p>
                           <button
                              onClick={() =>
                                 quantity < selectedVariant.stock &&
                                 setQuantity(quantity + 1)
                              }
                              className="text-2xl cursor-pointer p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                              disabled={quantity >= selectedVariant.stock}
                           >
                              +
                           </button>
                        </div>

                        <button
                           className="py-4 px-4 bg-[#16A34A] text-white font-bold flex cursor-pointer justify-center gap-2 rounded hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                           disabled={selectedVariant.stock === 0}
                        >
                           <svg
                              className="w-5 h-5"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                           >
                              <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                           </svg>
                           {selectedVariant.stock > 0
                              ? "Add to cart"
                              : "Hết hàng"}
                        </button>

                        <button
                           className="py-4 px-4 bg-[#212529] text-white font-bold flex cursor-pointer justify-center gap-2 rounded hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                           disabled={selectedVariant.stock === 0}
                        >
                           Buy Now
                        </button>
                     </div>
                  </div>
               </div>
            </div>
            <div className="mt-12">
               <h2 className="text-3xl font-bold mb-6">Đánh giá sản phẩm</h2>

               {/* Rating Summary */}
               <div className="bg-gray-50 rounded-lg p-6 mb-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="text-center">
                        <div className="text-6xl font-bold text-gray-900 mb-2">
                           {product.metrics?.rating_avg.toFixed(1)}
                        </div>
                        <div className="flex justify-center gap-1 mb-2">
                           {[...Array(5)].map((_, index) => (
                              <svg
                                 key={index}
                                 className={`w-6 h-6 ${
                                    index <
                                    Math.floor(product.metrics?.rating_avg)
                                       ? "fill-yellow-400"
                                       : "fill-gray-300"
                                 }`}
                                 viewBox="0 0 20 20"
                              >
                                 <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                              </svg>
                           ))}
                        </div>
                        <p className="text-gray-600">
                           {product.metrics?.rating_count || 0} đánh giá
                        </p>
                     </div>

                     <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((star) => (
                           <div key={star} className="flex items-center gap-3">
                              <span className="text-sm font-medium w-8">
                                 {star} ⭐
                              </span>
                              <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                                 <div
                                    className="h-full bg-yellow-400"
                                    style={{
                                       width: `${Math.random() * 100}%`,
                                    }}
                                 />
                              </div>
                              <span className="text-sm text-gray-600 w-12">
                                 {Math.floor(Math.random() * 50)}
                              </span>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>

               {/* Review List */}
               <div className="space-y-6">
                  {[1, 2, 3].map((review) => (
                     <div
                        key={review}
                        className="border-b border-gray-200 pb-6"
                     >
                        <div className="flex items-start gap-4">
                           <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-white font-bold">
                              U{review}
                           </div>
                           <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                 <h4 className="font-semibold">
                                    Người dùng {review}
                                 </h4>
                                 <span className="text-sm text-gray-500">
                                    {review} ngày trước
                                 </span>
                              </div>
                              <div className="flex gap-1 mb-2">
                                 {[...Array(5)].map((_, index) => (
                                    <svg
                                       key={index}
                                       className={`w-4 h-4 ${
                                          index < 4
                                             ? "fill-yellow-400"
                                             : "fill-gray-300"
                                       }`}
                                       viewBox="0 0 20 20"
                                    >
                                       <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                    </svg>
                                 ))}
                              </div>
                              <p className="text-gray-700 mb-3">
                                 Sản phẩm rất tốt, chất lượng tuyệt vời. Giao
                                 hàng nhanh chóng. Tôi rất hài lòng với sản phẩm
                                 này!
                              </p>
                              <div className="flex gap-4 text-sm">
                                 <button className="text-gray-600 hover:text-gray-900 flex items-center gap-1">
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
                                          d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                                       />
                                    </svg>
                                    Hữu ích (12)
                                 </button>
                                 <button className="text-gray-600 hover:text-gray-900">
                                    Phản hồi
                                 </button>
                              </div>
                           </div>
                        </div>
                     </div>
                  ))}
               </div>

               <button className="mt-6 w-full py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
                  Xem thêm đánh giá
               </button>
            </div>
         </div>
      </div>
   );
};

export default ProductDetail;
