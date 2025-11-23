export interface CartItem {
   id: string; // Product _id
   name: string; // Product name
   image: string; // Product image
   sku: string; // Variant SKU (unique cho variant)
   variantName: string; // e.g., "Mỗi quả ~300g"
   price: number; // sale_price của variant
   originalPrice?: number; // price gốc nếu có discount
   qty: number;
   attributes: Array<{
      // Attributes của variant
      name: string;
      value: string;
      slug: string;
      slug_value: string;
   }>;
   stock: number; // Stock hiện tại của variant (để validate sau)
}
