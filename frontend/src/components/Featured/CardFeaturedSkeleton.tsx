const CardProductFeaturedSkeleton: React.FC = () => {
   return (
      <div className="p-4 border-r border-[#E5E7EB] last:border-0 animate-pulse">
         <figure className="w-[177px] h-[177px] bg-gray-200 rounded-md"></figure>
         <div className="mt-3">
            <div className="flex items-center gap-1">
               {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="w-4 h-4 bg-gray-200 rounded"></div>
               ))}
            </div>
            <div className="h-4 bg-gray-200 rounded mt-2 w-3/4"></div>
            <div className="flex items-center gap-2 mt-2">
               <div className="h-5 w-16 bg-gray-200 rounded"></div>
               <div className="h-4 w-12 bg-gray-200 rounded"></div>
            </div>
            <div className="w-full h-[1px] bg-gray-200 mt-3"></div>
            <div className="h-3 w-2/3 bg-gray-200 rounded mt-3"></div>
            <div className="w-full h-1 bg-gray-200 mt-2"></div>
            <div className="h-4 w-1/2 bg-gray-200 rounded mt-2"></div>
         </div>
      </div>
   );
};

export default CardProductFeaturedSkeleton;
