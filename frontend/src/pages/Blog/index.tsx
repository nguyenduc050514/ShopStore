import React, { useState } from "react";
import type { ChangeEvent } from "react";

interface BlogPost {
   id: number;
   title: string;
   excerpt: string;
   image: string;
   author: string;
   date: string;
   category: string;
   readTime: string;
}

const Blog: React.FC = () => {
   const [searchQuery, setSearchQuery] = useState<string>("");
   const [selectedCategory, setSelectedCategory] = useState<string>("all");

   const categories = [
      "Tất cả",
      "Mẹo nấu ăn",
      "Sức khỏe",
      "Công thức",
      "Tin tức",
   ];

   const blogPosts: BlogPost[] = [
      {
         id: 1,
         title: "10 Lợi ích tuyệt vời của thực phẩm hữu cơ",
         excerpt:
            "Khám phá những lợi ích sức khỏe và môi trường khi chọn thực phẩm hữu cơ cho gia đình bạn.",
         image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&q=80",
         author: "Nguyễn Thị Mai",
         date: "15/03/2025",
         category: "Sức khỏe",
         readTime: "5 phút",
      },
      {
         id: 2,
         title: "Cách bảo quản rau củ tươi lâu hơn",
         excerpt:
            "Chia sẻ những mẹo đơn giản giúp rau củ luôn tươi ngon và giữ được dinh dưỡng lâu hơn.",
         image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80",
         author: "Trần Văn An",
         date: "12/03/2025",
         category: "Mẹo nấu ăn",
         readTime: "4 phút",
      },
      {
         id: 3,
         title: "Công thức salad dưa lưới thanh mát cho mùa hè",
         excerpt:
            "Món salad dưa lưới đơn giản, thanh mát, giàu dinh dưỡng cho những ngày nóng bức.",
         image: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=800&q=80",
         author: "Lê Thị Hoa",
         date: "10/03/2025",
         category: "Công thức",
         readTime: "3 phút",
      },
      {
         id: 4,
         title: "Xu hướng ăn uống xanh đang thịnh hành",
         excerpt:
            "Tìm hiểu về phong trào ăn uống bền vững và những lợi ích cho sức khỏe cộng đồng.",
         image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80",
         author: "Phạm Minh Tuấn",
         date: "08/03/2025",
         category: "Tin tức",
         readTime: "6 phút",
      },
      {
         id: 5,
         title: "5 Món ăn sáng healthy từ trái cây tươi",
         excerpt:
            "Khởi đầu ngày mới tràn đầy năng lượng với những món ăn sáng giàu vitamin từ trái cây.",
         image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&q=80",
         author: "Nguyễn Thị Mai",
         date: "05/03/2025",
         category: "Công thức",
         readTime: "5 phút",
      },
      {
         id: 6,
         title: "Vì sao nên chọn nông sản địa phương?",
         excerpt:
            "Những lý do thuyết phục để ưu tiên sản phẩm từ nông trại địa phương trong bữa ăn hàng ngày.",
         image: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&q=80",
         author: "Trần Văn An",
         date: "02/03/2025",
         category: "Tin tức",
         readTime: "4 phút",
      },
   ];

   const filteredPosts = blogPosts.filter((post) => {
      const matchesSearch =
         post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
         post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
         selectedCategory === "all" ||
         selectedCategory === "Tất cả" ||
         post.category === selectedCategory;
      return matchesSearch && matchesCategory;
   });

   const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
   };

   return (
      <div className="min-h-screen bg-gray-50">
         <div className="max-w-6xl mx-auto px-4 py-12">
            {/* Search & Filter */}
            <div className="mb-8 space-y-4">
               {/* Search */}
               <div className="relative">
                  <input
                     type="text"
                     placeholder="🔍 Tìm kiếm bài viết..."
                     value={searchQuery}
                     onChange={handleSearchChange}
                     className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  />
               </div>

               {/* Categories */}
               <div className="flex flex-wrap gap-3">
                  {categories.map((category) => (
                     <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-5 py-2 rounded-full font-medium transition-all ${
                           selectedCategory === category ||
                           (selectedCategory === "all" && category === "Tất cả")
                              ? "bg-green-600 text-white shadow-md"
                              : "bg-white text-gray-700 hover:bg-green-50"
                        }`}
                     >
                        {category}
                     </button>
                  ))}
               </div>
            </div>

            {/* Featured Post */}
            {filteredPosts.length > 0 && (
               <div className="mb-12 bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="grid md:grid-cols-2">
                     <img
                        src={filteredPosts[0].image}
                        alt={filteredPosts[0].title}
                        className="w-full h-64 md:h-full object-cover"
                     />
                     <div className="p-8">
                        <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-4">
                           ⭐ Nổi bật
                        </span>
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">
                           {filteredPosts[0].title}
                        </h2>
                        <p className="text-gray-600 mb-6">
                           {filteredPosts[0].excerpt}
                        </p>
                        <div className="flex items-center gap-6 text-sm text-gray-500 mb-6">
                           <span>👤 {filteredPosts[0].author}</span>
                           <span>📅 {filteredPosts[0].date}</span>
                           <span>⏱️ {filteredPosts[0].readTime}</span>
                        </div>
                        <button className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium">
                           Đọc tiếp →
                        </button>
                     </div>
                  </div>
               </div>
            )}

            {/* Blog Grid */}
            {filteredPosts.length > 0 ? (
               <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPosts.slice(1).map((post) => (
                     <div
                        key={post.id}
                        className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow"
                     >
                        <img
                           src={post.image}
                           alt={post.title}
                           className="w-full h-48 object-cover"
                        />
                        <div className="p-6">
                           <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium mb-3">
                              {post.category}
                           </span>
                           <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2">
                              {post.title}
                           </h3>
                           <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                              {post.excerpt}
                           </p>
                           <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                              <span>👤 {post.author}</span>
                              <span>⏱️ {post.readTime}</span>
                           </div>
                           <div className="flex items-center justify-between pt-4 border-t">
                              <span className="text-sm text-gray-500">
                                 📅 {post.date}
                              </span>
                              <button className="text-green-600 hover:text-green-700 font-medium text-sm">
                                 Đọc thêm →
                              </button>
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            ) : (
               <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔍</div>
                  <p className="text-gray-500 text-lg">
                     Không tìm thấy bài viết nào phù hợp
                  </p>
               </div>
            )}

            {/* Newsletter */}
            <div className="mt-16 bg-gradient-to-r from-green-600 to-green-500 rounded-2xl p-8 md:p-12 text-white text-center">
               <h2 className="text-3xl font-bold mb-4">Đăng ký nhận bản tin</h2>
               <p className="text-green-100 mb-6 max-w-2xl mx-auto">
                  Nhận những bài viết mới nhất về dinh dưỡng, công thức nấu ăn
                  và lối sống xanh ngay trong hộp thư của bạn
               </p>
               <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <input
                     type="email"
                     placeholder="Nhập email của bạn"
                     className="flex-1 px-4 py-3 rounded-lg text-gray-800 outline-none"
                  />
                  <button className="bg-white text-green-600 px-6 py-3 rounded-lg hover:bg-green-50 transition-colors font-medium">
                     Đăng ký
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Blog;
