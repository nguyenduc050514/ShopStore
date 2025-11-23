// src/hooks/useAddToCart.ts
import { useCallback, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import type { BestSellerProduct } from "../components/BestSellers/Types";

export interface CartItem {
   id: string;
   productId?: string;
   slug: string;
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
   variants?: Array<any>;
   expiryTimestamp?: number;
}

export const useAddToCart = () => {
   const { user, token } = useAuth();
   const EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 giờ

   const cleanExpiredCart = useCallback(() => {
      try {
         const storedCart = localStorage.getItem("cart");
         if (!storedCart) return;

         const now = Date.now();
         let cart: CartItem[] = JSON.parse(storedCart);
         const originalLength = cart.length;

         cart = cart.filter((item) => {
            if (!item.expiryTimestamp) return true;
            return item.expiryTimestamp > now;
         });

         if (cart.length < originalLength) {
            if (cart.length === 0) {
               localStorage.removeItem("cart");
               console.log("Cart completely cleared");
            } else {
               localStorage.setItem("cart", JSON.stringify(cart));
               console.log(
                  `Cleaned ${originalLength - cart.length} expired items`
               );
            }
         }
      } catch (error) {
         console.error("Clean cart error:", error);
         localStorage.removeItem("cart");
      }
   }, []);

   useEffect(() => {
      cleanExpiredCart();
   }, [cleanExpiredCart]);

   useEffect(() => {
      if (token && user) {
         console.log("User logged in, merging guest cart...");
         mergeGuestToServer();
      }
   }, [token, user]);

   const addToCart = useCallback(
      async (
         product: BestSellerProduct,
         selectedVariant?: any,
         qty: number = 1,
         variants?: Array<any>,
         onSuccess?: () => void,
         onError?: (msg: string) => void
      ): Promise<void> => {
         let variant = selectedVariant || product.variants?.[0];
         if (!variant) {
            const msg = "Không có variant khả dụng!";
            onError?.(msg);
            console.warn(msg);
            return;
         }

         if (variant.stock < qty) {
            const msg = "Sản phẩm hết hàng!";
            onError?.(msg);
            console.warn(msg);
            return;
         }

         const productSlug = product.slug || product._id;

         if (!productSlug) {
            const msg = "Sản phẩm không có slug định danh!";
            onError?.(msg);
            console.warn(msg);
            return;
         }

         const cartItem: CartItem = {
            id: product._id || productSlug,
            productId: product._id || productSlug,
            slug: productSlug,
            name: product.name,
            image: product.image,
            sku: variant.sku,
            variantName: variant.name,
            price: variant.sale_price || variant.price,
            originalPrice: variant.price,
            qty,
            attributes: variant.attributes || [],
            stock: variant.stock,
            variants: variants || product.variants || [],
         };

         if (token && user) {
            try {
               console.log("Adding to server cart...");
               console.log("Cart item:", cartItem);
               const response = await fetch(
                  "http://localhost:5000/api/v1/carts",
                  {
                     method: "POST",
                     headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                     },
                     body: JSON.stringify({
                        ...cartItem,
                        userId: user?.id,
                     }),
                  }
               );

               if (!response.ok) {
                  throw new Error(`HTTP ${response.status}`);
               }

               onSuccess?.();
               console.log("Added to server cart:", cartItem.variantName);
            } catch (error: any) {
               console.error("Add to server failed:", error);
               onError?.("Lỗi server, vui lòng thử lại");
            }
         } else {
            saveToLocalCart(cartItem, qty);
            onSuccess?.();
         }
      },
      [token, user]
   );

   const saveToLocalCart = useCallback(
      (newCartItem: CartItem, qty: number) => {
         try {
            // First clean expired
            const storedCart = localStorage.getItem("cart");
            let cart: CartItem[] = [];

            if (storedCart) {
               try {
                  const parsed = JSON.parse(storedCart);
                  if (!Array.isArray(parsed)) {
                     console.warn("Cart is not an array, resetting");
                     cart = [];
                  } else {
                     const now = Date.now();
                     // Filter expired items
                     cart = parsed.filter((item: CartItem) => {
                        if (!item.expiryTimestamp) return true;
                        return item.expiryTimestamp > now;
                     });
                  }
               } catch (e) {
                  console.error("Parse error:", e);
                  cart = [];
               }
            }

            const existingIndex = cart.findIndex(
               (item) => item.sku === newCartItem.sku
            );

            if (existingIndex > -1) {
               // Merge: increase qty
               const newQty = cart[existingIndex].qty + qty;
               if (cart[existingIndex].stock < newQty) {
                  console.warn("Quantity exceeds stock!");
                  return;
               }
               cart[existingIndex].qty = newQty;
            } else {
               // New item - set expiry
               const newItem: CartItem = {
                  ...newCartItem,
                  qty,
                  slug: newCartItem.slug,
                  expiryTimestamp: Date.now() + EXPIRY_MS,
               };
               cart.push(newItem);
               console.log(
                  "Added new item to cart:",
                  newCartItem.sku,
                  "slug:",
                  newItem.slug,
                  "expires at:",
                  new Date(newItem.expiryTimestamp!)
               );
            }

            localStorage.setItem("cart", JSON.stringify(cart));
         } catch (error) {
            console.error("Save to local cart error:", error);
         }
      },
      [EXPIRY_MS]
   );

   const mergeGuestToServer = useCallback(async () => {
      if (!token || !user) {
         console.log("Merge skipped: Not logged in");
         return;
      }

      try {
         // Clean before merge
         const storedCart = localStorage.getItem("cart");
         if (!storedCart) {
            console.log("No guest cart to merge");
            return;
         }

         let localCart: CartItem[] = [];
         try {
            localCart = JSON.parse(storedCart);
         } catch (e) {
            console.error("Parse error:", e);
            localStorage.removeItem("cart");
            return;
         }

         if (localCart.length === 0) {
            localStorage.removeItem("cart");
            return;
         }

         let successCount = 0;
         const now = Date.now();

         // Merge each item
         for (const item of localCart) {
            // Skip expired items
            if (item.expiryTimestamp && item.expiryTimestamp <= now) {
               console.log("Skipping expired item:", item.sku);
               continue;
            }

            try {
               const response = await fetch(
                  "http://localhost:5000/api/v1/carts",
                  {
                     method: "POST",
                     headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                     },
                     body: JSON.stringify({
                        ...item,
                        userId: user?.id,
                     }),
                  }
               );
               if (!response.ok) {
                  throw new Error(`HTTP ${response.status}`);
               }
               successCount++;
               console.log("Merged item:", item.sku);
            } catch (itemError) {
               console.error(`Merge failed for ${item.sku}:`, itemError);
            }
         }

         if (successCount > 0) {
            localStorage.removeItem("cart");
            console.log(`Merged ${successCount}/${localCart.length} items`);
         } else {
            console.log("No items merged");
         }
      } catch (error) {
         console.error("Merge failed:", error);
      }
   }, [token, user]);

   const getCart = useCallback(() => {
      cleanExpiredCart();
      const storedCart = localStorage.getItem("cart");
      return storedCart ? (JSON.parse(storedCart) as CartItem[]) : [];
   }, [cleanExpiredCart]);

   return {
      addToCart,
      mergeGuestToServer,
      getCart,
      cleanExpiredCart,
   };
};
