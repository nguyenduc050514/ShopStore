import { useEffect, useState } from "react";
import CategoryList from "./CategoryList";
import {
   CategoryService,
   type ICategory,
} from "../../services/category.service";
import CategorySkeleton from "./skeletonCategory";

const Categories: React.FC = () => {
   const [categories, setCategories] = useState<ICategory[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   useEffect(() => {
      const fetchCategories = async () => {
         try {
            setLoading(true);
            setError(null);
            const response = await CategoryService.getAll({
               page: 1,
               limit: 10,
            });
            setCategories(response.data || []);
         } catch (err) {
            console.error("Error fetching categories:", err);
            setError(
               err instanceof Error ? err.message : "Lỗi khi tải danh mục"
            );
            setCategories([]);
         } finally {
            setLoading(false);
         }
      };
      fetchCategories();
   }, []);

   if (loading) {
      return (
         <div className="mt-7 py-4">
            <div className="container">
               <div className="flex justify-between gap-4">
                  {[...Array(8)].map((_, i) => (
                     <CategorySkeleton key={i} />
                  ))}
               </div>
            </div>
         </div>
      );
   }

   if (error) {
      return (
         <div className="mt-7 py-4">
            <div className="container">
               <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
               </div>
            </div>
         </div>
      );
   }

   if (categories.length === 0) {
      return (
         <div className="mt-7 py-4">
            <div className="container">
               <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-600 text-sm">
                  Không có danh mục nào
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="mt-7 py-4">
         <div className="container">
            <div className="flex justify-between gap-4">
               <CategoryList categories={categories} />
            </div>
         </div>
      </div>
   );
};

export default Categories;
