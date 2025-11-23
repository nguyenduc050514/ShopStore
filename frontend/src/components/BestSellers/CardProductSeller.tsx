// src/components/BestSellerCard.tsx
import { Link } from "react-router-dom";
import type { BestSellerProduct } from "./Types";
import { useState } from "react";
import VariantModal from "../variantsModal/VariantModal";

interface BestSellerCardProps {
   product: BestSellerProduct;
   onAddToCart?: (product: BestSellerProduct) => void;
}

const BestSellerCard = ({ product, onAddToCart }: BestSellerCardProps) => {
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [selectedProduct, setSelectedProduct] =
      useState<BestSellerProduct | null>(null);

   const firstVariant = product.variants?.[0];
   if (!firstVariant) return null;

   const hasDiscount = firstVariant.sale_price < firstVariant.price;
   const discountPercent = hasDiscount
      ? Math.round(
           ((firstVariant.price - firstVariant.sale_price) /
              firstVariant.price) *
              100
        )
      : 0;

   const organicFlag = product.flags.find((flag) => flag.slug === "organic");
   const coldSaleFlag = product.flags.find((flag) => flag.slug === "cold-sale");

   const handleAddToCart = (e: React.MouseEvent) => {
      e.preventDefault();
      if (!localStorage.getItem("authToken")) {
         alert("Bạn chưa đăng nhập");
         return;
      }
      onAddToCart?.(product);
   };

   const handleOpenModal = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation(); // Ngăn Link redirect khi click button
      setSelectedProduct(product);
      setIsModalOpen(true);
   };

   const handleCloseModal = () => {
      setIsModalOpen(false);
      setSelectedProduct(null);
   };

   const renderStars = () => {
      const rating = Math.round(product.metrics?.rating_avg || 0);
      return (
         <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
               <img
                  key={i}
                  src={i < rating ? "/svg/star.svg" : "/svg/star-no-fill.svg"}
                  alt="rating"
                  className="w-4 h-4"
               />
            ))}
         </div>
      );
   };

   return (
      <>
         <Link
            to={`/products/slug/${product.slug}`}
            className="p-4 cursor-pointer border-r border-[#E5E7EB] last:border-0 relative hover:shadow-md transition-shadow border-b bg-white"
         >
            {/* 🔖 Discount badge */}
            {hasDiscount && (
               <span className="absolute top-3 left-3 bg-red-600 text-white px-2 py-1 text-[11px] font-extrabold rounded z-10">
                  -{discountPercent}%
               </span>
            )}

            {/* 🖼 Product Image */}
            <figure className="w-full h-[151.5px] mb-1 overflow-hidden rounded-md">
               <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                     e.currentTarget.src = "/images/placeholder.png";
                  }}
               />
            </figure>

            {/* 🪴 Flags */}
            {organicFlag ? (
               <span className="font-bold my-3 flex gap-1 text-[14px] w-fit px-2 rounded-full bg-gradient-to-r from-[#D4FC79] to-[#96E6A1] text-[#166534]">
                  <span>{organicFlag.icon}</span>
                  ORGANIC
               </span>
            ) : coldSaleFlag ? (
               <span className="flex gap-1 text-[14px] bg-gradient-to-r from-[#A5EFFF] to-[#E7F8FD] w-fit px-2 rounded-full text-[#0891B2] font-bold my-3">
                  <span>{coldSaleFlag.icon}</span>
                  COLD SALE
               </span>
            ) : (
               <div className="h-[32px] my-3"></div>
            )}

            {/* ⭐ Content */}
            <div>
               {renderStars()}

               {/* 🧾 Product Name */}
               <h3 className="text-[#030712] font-medium mt-2 tracking-tight py-2 h-[48px] flex items-center line-clamp-2">
                  {product.name}
               </h3>

               {/* 💰 Price + Add Button */}
               <div className="flex items-center gap-2">
                  <p className="text-[#DC2626] font-bold text-xl">
                     ${firstVariant.sale_price.toFixed(2)}
                  </p>
                  {hasDiscount && (
                     <p className="line-through font-medium text-gray-500">
                        ${firstVariant.price.toFixed(2)}
                     </p>
                  )}

                  <button
                     onClick={handleOpenModal}
                     className="bottom-3 right-3 bg-yellow-400 rounded-full p-1.5 hover:bg-yellow-500 ml-auto cursor-pointer"
                  >
                     <img src="/svg/cart.svg" alt="cart" className="w-6 h-6" />
                  </button>
               </div>

               {/* 📦 Stock Status */}
               <p
                  className={`mt-2 text-[14px] font-bold ${
                     firstVariant.stock > 0 ? "text-[#16A34A]" : "text-red-600"
                  }`}
               >
                  {firstVariant.stock > 0 ? "IN STOCK" : "OUT OF STOCK"}
               </p>
            </div>
         </Link>

         {/* Modal - Di chuyển ra ngoài Link */}
         {selectedProduct && (
            <VariantModal
               isOpen={isModalOpen}
               product={selectedProduct}
               onClose={handleCloseModal}
            />
         )}
      </>
   );
};

export default BestSellerCard;
