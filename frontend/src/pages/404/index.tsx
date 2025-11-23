const Page404 = () => {
   return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4 overflow-hidden relative">
         {/* Animated background elements */}
         <div className="absolute inset-0 overflow-hidden">
            <div className="absolute w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob top-0 -left-4"></div>
            <div className="absolute w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000 top-0 -right-4"></div>
            <div className="absolute w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000 bottom-0 left-20"></div>
         </div>

         {/* Main content */}
         <div className="relative z-10 text-center">
            {/* 404 Number with glassmorphism effect */}
            <div className="relative mb-8">
               <div className="text-[12rem] md:text-[16rem] font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 leading-none select-none animate-pulse">
                  404
               </div>
               <div className="absolute inset-0 text-[12rem] md:text-[16rem] font-black text-white opacity-5 blur-sm leading-none select-none">
                  404
               </div>
            </div>

            {/* Glass card */}
            <div className="backdrop-blur-lg bg-white/10 rounded-3xl p-8 md:p-12 border border-white/20 shadow-2xl max-w-2xl mx-auto">
               <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                  Ối! Trang không tồn tại
               </h1>
               <p className="text-gray-200 text-lg md:text-xl mb-8 leading-relaxed">
                  Có vẻ như bạn đã đi lạc vào vũ trụ số. Trang bạn đang tìm kiếm
                  không tồn tại hoặc đã bị di chuyển.
               </p>

               {/* Buttons */}
               <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <button
                     onClick={() => (window.location.href = "/")}
                     className="group relative px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold rounded-xl overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50"
                  >
                     <span className="relative z-10">Về trang chủ</span>
                     <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>

                  <button
                     onClick={() => window.history.back()}
                     className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl border-2 border-white/30 transition-all duration-300 hover:bg-white/20 hover:scale-105"
                  >
                     Quay lại
                  </button>
               </div>

               {/* Decorative elements */}
               <div className="mt-12 flex justify-center space-x-3">
                  <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce"></div>
                  <div
                     className="w-3 h-3 bg-purple-400 rounded-full animate-bounce"
                     style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                     className="w-3 h-3 bg-indigo-400 rounded-full animate-bounce"
                     style={{ animationDelay: "0.2s" }}
                  ></div>
               </div>
            </div>

            {/* Floating elements */}
            <div className="absolute top-20 left-10 w-20 h-20 border-4 border-pink-400/30 rounded-lg rotate-45 animate-spin-slow"></div>
            <div className="absolute bottom-20 right-10 w-16 h-16 border-4 border-purple-400/30 rounded-full animate-ping"></div>
         </div>
      </div>
   );
};

export default Page404;
