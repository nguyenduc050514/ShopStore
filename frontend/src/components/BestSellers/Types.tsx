// src/types/bestseller.types.ts

export interface BestSellerProduct {
   _id: string;
   name: string;
   slug: string;
   image: string;
   description: string;
   is_featured: boolean;
   metrics: {
      views: number;
      sold_count: number;
      rating_avg: number;
      rating_count: number;
   };
   variants: {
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
   }[];
   category_id: {
      _id: string;
      name: string;
      slug: string;
   };
   flags: {
      name: string;
      slug: string;
      icon: string;
      color: string;
      is_active: boolean;
   }[];
}

export interface BestSellersResponse {
   status: string;
   title: string;
   data: BestSellerProduct[];
}
