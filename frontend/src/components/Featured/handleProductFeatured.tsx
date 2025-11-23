import type { IProduct } from "./Types";

const handleProductFeatured = (product: IProduct) => {
   const { _id, name, image, metrics, variants, slug, flags = {} } = product;
   const firstVariant = variants[0] || {};
   const { price = 0, sale_price = 0, stock = 0 } = firstVariant;

   const discount_percentage =
      sale_price && price > sale_price
         ? Math.round(((price - sale_price) / price) * 100)
         : 0;
   const current_price = sale_price || price;
   const original_price = price;
   const average_rating = Math.round(metrics?.rating_avg || 0);

   // Trước khi gọi .find
   const flagsArray = Array.isArray(flags)
      ? flags
      : Object.entries(flags || {}).map(([key, value]) => ({
           name: key.replace(/_/g, " "),
           slug: key,
           icon: "",
           color: "",
           is_active: value as boolean,
        }));

   const organicFlag = flagsArray.find(
      (f) => f.slug === "is_organic" && f.is_active
   );
   const coldSaleFlag = flagsArray.find(
      (f) => f.slug === "is_cold-sale" && f.is_active
   );

   return {
      _id,
      name,
      image,
      slug,
      stock,
      current_price,
      original_price,
      organicFlag,
      coldSaleFlag,
      average_rating,
      discount_percentage,
   };
};

export default handleProductFeatured;
