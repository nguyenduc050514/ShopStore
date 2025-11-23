const Skeleton: React.FC = () => {
   return (
      <div className="mt-8">
         <div className="container">
            {/* Breadcrumb Skeleton */}
            <div className="h-5 bg-gray-200 rounded w-64 animate-pulse"></div>

            <div className="mt-5">
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Image Skeleton */}
                  <div>
                     <div className="bg-gray-200 rounded-lg h-[500px] animate-pulse"></div>
                     <div className="flex gap-4 mt-4">
                        {[...Array(4)].map((_, i) => (
                           <div
                              key={i}
                              className="w-20 h-20 bg-gray-200 rounded animate-pulse"
                           ></div>
                        ))}
                     </div>
                  </div>

                  {/* Info Skeleton */}
                  <div>
                     <div className="h-10 bg-gray-200 rounded w-3/4 animate-pulse"></div>

                     <div className="flex gap-3 mt-3 pb-4 border-b">
                        <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
                        <div className="h-6 bg-gray-200 rounded w-16 animate-pulse"></div>
                        <div className="h-6 bg-gray-200 rounded w-24 animate-pulse"></div>
                     </div>

                     <div className="mt-4 space-y-2">
                        <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-4/6 animate-pulse"></div>
                     </div>

                     <div className="mt-6">
                        <div className="h-6 bg-gray-200 rounded w-32 mb-3 animate-pulse"></div>
                        <div className="flex gap-3">
                           {[...Array(2)].map((_, i) => (
                              <div
                                 key={i}
                                 className="h-12 bg-gray-200 rounded w-32 animate-pulse"
                              ></div>
                           ))}
                        </div>
                     </div>

                     <div className="flex gap-5 mt-6">
                        <div className="h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
                        <div className="h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
                     </div>

                     <div className="mt-6 flex gap-4">
                        <div className="h-14 bg-gray-200 rounded w-32 animate-pulse"></div>
                        <div className="h-14 bg-gray-200 rounded flex-1 animate-pulse"></div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};
export default Skeleton;
