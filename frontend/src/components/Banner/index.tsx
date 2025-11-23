const Banner: React.FC = () => {
   return (
      <section className="bg-gradient-to-r from-[#DBD4E6] to-[#DBD4E6] min-h-[80vh] flex items-center">
         <div className="container grid grid-cols-2 items-center gap-12">
            <div className="">
               <span className="inline-block p-3 bg-gradient-to-r from-[#22c55e86] to-[#22C55E00] rounded text-[#16a34a] font-bold">
                  Giảm giá cuối tuần
               </span>
               <h1 className="mt-2.5 font-bold text-[58px] leading-[63.8px] tracking-[-1.4px] text-[#39245F]">
                  Mua sắm với chúng tôi để có chất lượng tốt hơn và giá tốt nhất
               </h1>
               <p className="mt-4 text-[#030712] text-base">
                  Chúng tôi đã chuẩn bị những ưu đãi giảm giá đặc biệt cho các
                  sản phẩm tạp hóa. Đừng bỏ lỡ cơ hội này nhé...
               </p>
               <div className="flex items-center mt-8 gap-4">
                  <button className="px-6 py-3 bg-[#634C9F] rounded text-white">
                     Mua ngay
                  </button>
                  <div className="flex flex-col">
                     <div className="flex items-end gap-2">
                        <p className="text-[#DC2626] text-3xl font-bold">
                           $21.67
                        </p>
                        <p className="text-2xl line-through">$26.67</p>
                     </div>
                     <p className="font-light text-[#030712]">
                        Đừng bỏ lỡ ưu đãi có thời hạn này.
                     </p>
                  </div>
               </div>
            </div>
            <div className="h-[500px]">
               <img
                  src="/images/banner-2.png"
                  alt=""
                  className="w-full h-full object-cover"
               />
            </div>
         </div>
      </section>
   );
};
export default Banner;
