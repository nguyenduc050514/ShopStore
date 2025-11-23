// src/hooks/useRemoveFromCart.ts
import { useCallback } from "react";

// Optional: Export CartItem if not already in a types file
export interface CartItem {
   id: string;
   name: string;
   image: string;
   sku: string;
   variantName: string;
   price: number;
   originalPrice?: number;
   qty: number;
   attributes: Array<{
      name: string;
      value: string;
      slug: string;
      slug_value: string;
   }>;
   stock: number;
}

export const useRemoveFromCart = () => {
   const removeFromCart = useCallback(
      (
         sku: string, // Unique identifier for variant
         qtyToRemove: number = 1 // Default remove 1, or pass full qty to remove entire item
      ) => {
         // Load current cart from localStorage
         let cart: CartItem[] = [];
         const storedCart = localStorage.getItem("cart");
         if (storedCart) {
            try {
               cart = JSON.parse(storedCart);
            } catch (error) {
               console.error("Lỗi parse cart:", error);
               cart = [];
            }
         }

         // Find item by SKU
         const existingIndex = cart.findIndex((item) => item.sku === sku);
         if (existingIndex === -1) {
            console.warn("Item not found in cart:", sku);
            return; // No-op if not found
         }

         const item = cart[existingIndex];
         if (item.qty <= qtyToRemove) {
            // Remove entire item
            cart.splice(existingIndex, 1);
            alert(`${item.variantName} đã được xóa khỏi giỏ hàng!`); // Or use toast
         } else {
            // Reduce qty
            item.qty -= qtyToRemove;
            alert(`Đã xóa ${qtyToRemove} x ${item.variantName} khỏi giỏ hàng!`);
         }

         // Save updated cart
         localStorage.setItem("cart", JSON.stringify(cart));

         console.log("Cart updated after remove:", cart); // For debugging
      },
      []
   );

   // Optional: Helper to remove entire item by SKU
   const removeEntireItem = useCallback(
      (sku: string) => {
         removeFromCart(sku, Infinity); // Pass large number to force full removal
      },
      [removeFromCart]
   );

   // Optional: Helper to get current cart length for re-renders
   const getCartLength = useCallback(() => {
      const storedCart = localStorage.getItem("cart");
      if (!storedCart) return 0;
      try {
         return JSON.parse(storedCart).reduce(
            (acc: number, item: CartItem) => acc + item.qty,
            0
         );
      } catch {
         return 0;
      }
   }, []);

   return {
      removeFromCart,
      removeEntireItem,
      getCartLength,
   };
};
