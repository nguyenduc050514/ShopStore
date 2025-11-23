import { Link } from "react-router-dom";
import handleProductFeatured from "./handleProductFeatured";
import { type IProduct } from "./Types";
import { useState } from "react";
import type { BestSellerProduct } from "../Arrivals/Types";
import VariantModal from "../variantsModal/VariantModal";

interface CardProductFeaturedProps {
   product: IProduct;
   onAddToCart?: (product: BestSellerProduct) => void;
}

const CardProductFeatured: React.FC<CardProductFeaturedProps> = ({
   product,
}) => {
   const {
      _id,
      name,
      image,
      slug,
      current_price,
      original_price,
      organicFlag,
      coldSaleFlag,
      stock,
      average_rating,
      discount_percentage,
   } = handleProductFeatured(product);

   const [isModalOpen, setIsModalOpen] = useState(false);
   const [selectedProduct, setSelectedProduct] =
      useState<BestSellerProduct | null>(null);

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

   return (
      <>
         <Link
            to={`/products/slug/${slug}`}
            className="p-4 cursor-pointer border-r border-[#E5E7EB] last:border-0 relative hover:shadow-lg transition-shadow"
            key={_id}
         >
            {discount_percentage > 0 && (
               <span className="absolute top-3 left-3 bg-red-600 text-white p-2 text-[11px] font-extrabold rounded z-10">
                  -{discount_percentage}%
               </span>
            )}

            <figure className="w-full h-[151.5px] mb-1">
               <img
                  src={image}
                  alt={name}
                  className="w-full h-full object-cover"
               />
            </figure>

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

            <div>
               <div className="flex items-center gap-1">
                  {Array.from({ length: average_rating }).map((_, i) => (
                     <img
                        key={`filled-${i}`}
                        src="/svg/star.svg"
                        alt="star filled"
                     />
                  ))}
                  {Array.from({ length: 5 - average_rating }).map((_, i) => (
                     <img
                        key={`empty-${i}`}
                        src="/svg/star-no-fill.svg"
                        alt="star empty"
                     />
                  ))}
               </div>

               <h3 className="text-[#030712] font-medium mt-2 tracking-tight py-2 h-[48px] flex items-center line-clamp-2">
                  {name}
               </h3>

               <div className="flex items-center gap-2">
                  <p className="text-[#DC2626] font-bold text-xl">
                     ${current_price.toFixed(2)}
                  </p>
                  {discount_percentage > 0 && (
                     <p className="line-through font-medium text-gray-500">
                        ${original_price.toFixed(2)}
                     </p>
                  )}
                  <button
                     onClick={handleOpenModal}
                     className="bottom-3 right-3 bg-yellow-400 rounded-full p-1.5 hover:bg-yellow-500 ml-auto cursor-pointer"
                  >
                     <img src="/svg/cart.svg" alt="cart" className="w-6 h-6 " />
                  </button>
               </div>

               <div className="w-full h-[1px] bg-gray-300 mt-3"></div>

               <p className="text-[#9CA3AF] text-[12px] mt-3">
                  This product is about to run out
               </p>

               <div className="w-full h-1 bg-gradient-to-r from-[#FFD200] to-[#DC2626] mt-2 rounded-full"></div>

               <p className="text-[#6B7280] mt-2 text-[14px]">
                  available only:{" "}
                  <span className="font-bold text-[19px] text-[#030712]">
                     {stock}
                  </span>
               </p>
            </div>
         </Link>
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

export default CardProductFeatured;
