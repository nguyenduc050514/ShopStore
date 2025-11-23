// Type Definitions
export interface Flag {
   name: string;
   slug: string;
   icon: string;
}

export interface Category {
   name: string;
   slug: string;
}

export interface Variant {
   name: string;
   sku: string;
   price: number;
   sale_price: number;
   stock: number;
}

export interface Metrics {
   views: number;
   sold_count: number;
   rating_avg: number;
   rating_count: number;
}


export type SortOption =
   | "newest"
   | "oldest"
   | "name-asc"
   | "name-desc"
   | "sales"
   | "views";
export type StatusFilter = "all" | "published" | "draft";
