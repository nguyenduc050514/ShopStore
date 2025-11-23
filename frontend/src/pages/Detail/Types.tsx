// API Response Types
interface ApiCategory {
   _id: string;
   name: string;
   slug: string;
   image: string;
   description: string;
}

interface ApiFlag {
   name: string;
   slug: string;
   icon: string;
   color: string;
   is_active: boolean;
}

interface ApiAttribute {
   name: string;
   slug: string;
   value: string;
   slug_value: string;
}

interface ApiGalleryImage {
   url: string;
   sort_order: number;
   is_active: boolean;
}

interface ApiVariant {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   currency: string;
   stock: number;
   attributes: ApiAttribute[];
   gallery: ApiGalleryImage[];
}

interface ApiProduct {
   _id: string;
   name: string;
   slug: string;
   description: string;
   status: string;
   is_featured: boolean;
   deleted: boolean;
   category_id: ApiCategory;
   image: string;
   createdAt: string;
   updatedAt: string;
   metrics: {
      views: number;
      sold_count: number;
      rating_avg: number;
      rating_count: number;
   };
   variants: ApiVariant[];
   flags: ApiFlag[];
}

// UI Types
interface Category {
   _id: string;
   name: string;
   slug: string;
}

interface Flag {
   slug: string;
   icon: string;
   color: string;
   label: string;
}

interface Variant {
   _id: string;
   sku: string;
   name: string;
   current_price: number;
   original_price: number;
   currency: string;
   discount_percentage: number;
   stock: number;
   image?: string;
   gallery: string[];
}

interface Product {
   _id: string;
   name: string;
   category: Category;
   description: string;
   image: string;
   slug: string;
   average_rating: number;
   rating_count: number;
   is_featured: boolean;
   variants: Variant[];
   flags: Flag[];
}

export type {
   ApiCategory,
   ApiFlag,
   ApiProduct,
   ApiVariant,
   ApiGalleryImage,
   Product,
   Variant,
   ApiAttribute,
   Category,
   Flag,
};
