// src/types/bestseller.types.ts

export interface ProductVariant {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   currency: string;
   stock: number;
   attributes: {
      name: string;
      slug: string;
      value: string;
      slug_value: string;
   }[];
   gallery: {
      url: string;
      sort_order: number;
      is_active: boolean;
   }[];
}

export interface ProductFlag {
   name: string;
   slug: string;
   icon: string;
   color: string;
   is_active: boolean;
}

export interface BestSellerProduct {
   _id: string;
   name: string;
   slug: string;
   description: string;
   status: string;
   deleted: boolean;
   is_featured: boolean;
   image: string;
   createdAt: string;
   updatedAt: string;
   metrics: {
      views: number;
      sold_count: number;
      rating_avg: number;
      rating_count: number;
   };
   variants: ProductVariant[];
   category_id: {
      _id: string;
      name: string;
      slug: string;
   };
   flags: ProductFlag[];
}

export interface BestSellerResponse {
   status: string;
   title: string;
   data: BestSellerProduct[];
}
