import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import type { BestSellerProduct } from "../BestSellers/Types";
import { useAddToCart } from "../../hooks/useAddToCart"; // Uncomment và adjust path đến hook nếu cần

interface VariantModalProps {
   isOpen: boolean;
   product: BestSellerProduct;
   onClose: () => void;
}

const VariantModal: React.FC<VariantModalProps> = ({
   isOpen,
   product,
   onClose,
}) => {
   const { addToCart } = useAddToCart(); // Uncomment để dùng hook
   const [isAnimating, setIsAnimating] = useState(false);
   const [selectedVariant, setSelectedVariant] = useState(
      product.variants?.[0] || null
   );
   const [qty, setQty] = useState(1);

   useEffect(() => {
      if (isOpen) {
         setIsAnimating(true);
         setSelectedVariant(product.variants?.[0] || null); // Reset selected variant khi mở
         setQty(1);
      } else {
         setIsAnimating(false);
      }
   }, [isOpen, product.variants]);

   if (!isOpen || !selectedVariant) return null;

   const handleBackdropClick = (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
   };

   const handleVariantSelect = (variant: any) => {
      setSelectedVariant(variant);
      setQty(1); // Reset qty khi chọn variant mới
   };

   // Uncomment và implement hàm add cart
   const handleAddToCart = () => {
      if (selectedVariant.stock < qty) {
         alert("Số lượng vượt quá tồn kho!");
         return;
      }
      // Pass full product.variants to hook so it can be stored for later editing
      addToCart(product, selectedVariant, qty, product.variants); // Updated to pass variants
      alert(`Đã thêm ${qty} x ${selectedVariant.name} vào giỏ hàng!`); // Tạm dùng alert, thay bằng toast nếu có
      onClose();
   };

   const handleQtyChange = (newQty: number) => {
      if (newQty >= 1 && newQty <= (selectedVariant.stock || 0)) {
         setQty(newQty);
      }
   };

   const modalContent = (
      <div
         className={`fixed inset-0 bg-gray-500/80 flex items-center justify-center z-50 p-4 transition-opacity duration-300 ease-in-out ${
            isAnimating ? "opacity-100" : "opacity-0"
         }`}
         onClick={handleBackdropClick}
      >
         <div
            className={`bg-white rounded-lg max-h-[80vh] overflow-y-auto transform transition-all duration-300 ease-out shadow-xl ${
               isAnimating ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
         >
            {/* Header */}
            <div className="p-4 border-b flex justify-between items-center">
               <h2 className="text-lg font-bold">
                  Chọn biến thể cho {product.name}
               </h2>
               <button
                  onClick={onClose}
                  className="text-gray-500 hover:text-gray-700 text-2xl font-bold leading-none"
               >
                  ×
               </button>
            </div>

            {/* Product Image & Name */}
            <div className="p-4">
               <img
                  src={product.image}
                  alt={product.name}
                  className="w-[50%] h-48 object-cover rounded mb-4"
                  onError={(e) => {
                     e.currentTarget.src = "/images/placeholder.png";
                  }}
               />
               <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
               {product.description && (
                  <p className="text-gray-600 text-sm mb-4">
                     {product.description}
                  </p>
               )}
            </div>

            {/* Variants List */}
            <div className="p-4 border-t">
               <h4 className="font-medium mb-3">Biến thể:</h4>
               {product.variants.map((variant: any) => (
                  <div
                     key={variant.sku}
                     className={`p-3 border rounded mb-2 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedVariant.sku === variant.sku
                           ? "border-blue-500 bg-blue-50"
                           : "border-gray-200"
                     }`}
                     onClick={() => handleVariantSelect(variant)}
                  >
                     <div className="flex justify-between items-center">
                        <span className="font-medium">{variant.name}</span>
                        <span className="text-sm">
                           ${variant.sale_price.toFixed(2)}
                        </span>
                     </div>
                     <div className="flex justify-end">
                        <span
                           className={`text-xs px-2 py-1 rounded-full ${
                              variant.stock > 0
                                 ? "bg-green-100 text-green-700"
                                 : "bg-red-100 text-red-700"
                           }`}
                        >
                           {variant.stock > 0
                              ? `Còn ${variant.stock}`
                              : "Hết hàng"}
                        </span>
                     </div>
                  </div>
               ))}
            </div>

            {/* Selected Variant Attributes */}
            {selectedVariant && (
               <div className="p-4 border-t bg-gray-50">
                  <h4 className="font-medium mb-2">Thuộc tính:</h4>
                  {selectedVariant.attributes.map((attr: any) => (
                     <div
                        key={attr.slug}
                        className="flex justify-between text-sm mb-1"
                     >
                        <span>{attr.name}:</span>
                        <span className="font-medium">{attr.value}</span>
                     </div>
                  ))}
               </div>
            )}

            {/* Qty & Add Button */}
            <div className="p-4 border-t">
               <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-medium">Số lượng:</label>
                  <div className="flex items-center space-x-2">
                     <button
                        onClick={() => handleQtyChange(qty - 1)}
                        disabled={qty <= 1}
                        className="w-8 h-8 border rounded flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                     >
                        -
                     </button>
                     <input
                        type="number"
                        value={qty}
                        min="1"
                        max={selectedVariant.stock || 999}
                        onChange={(e) =>
                           handleQtyChange(parseInt(e.target.value) || 1)
                        }
                        className="w-16 p-1 border rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
                     />
                     <button
                        onClick={() => handleQtyChange(qty + 1)}
                        disabled={qty >= (selectedVariant.stock || 0)}
                        className="w-8 h-8 border rounded flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                     >
                        +
                     </button>
                  </div>
               </div>
               <button
                  onClick={handleAddToCart} // Uncomment và dùng hàm đã implement
                  disabled={
                     selectedVariant.stock < qty || selectedVariant.stock === 0
                  }
                  className="w-full bg-yellow-400 text-black py-2 px-4 rounded font-semibold hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
               >
                  Thêm vào giỏ hàng ({qty})
               </button>
            </div>
         </div>
      </div>
   );

   return createPortal(modalContent, document.body);
};

export default VariantModal;
