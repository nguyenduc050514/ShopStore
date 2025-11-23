const CategorySkeleton = () => {
   return (
      <div className="flex flex-col items-center flex-1 animate-pulse">
         <figure className="w-[122px] h-[122px] bg-gray-300 rounded-full"></figure>
         <div className="mt-2 h-4 w-20 bg-gray-300 rounded"></div>
      </div>
   );
};

export default CategorySkeleton;
