import React, { useState, type ChangeEvent, type FormEvent } from "react";

interface FormData {
   name: string;
   email: string;
   phone: string;
   subject: string;
   message: string;
}

const Contact: React.FC = () => {
   const [formData, setFormData] = useState<FormData>({
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
   });

   const [submitted, setSubmitted] = useState<boolean>(false);

   const handleChange = (
      e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
   ) => {
      setFormData({
         ...formData,
         [e.target.name]: e.target.value,
      });
   };

   const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setSubmitted(true);
      setTimeout(() => {
         setSubmitted(false);
         setFormData({
            name: "",
            email: "",
            phone: "",
            subject: "",
            message: "",
         });
      }, 3000);
   };

   return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
         <div className="max-w-6xl mx-auto px-4 py-12">
            <div className="grid md:grid-cols-2 gap-8">
               {/* Contact Information */}
               <div className="space-y-6">
                  <div className="bg-white rounded-2xl shadow-lg p-8 border-t-4 border-green-500">
                     <h2 className="text-2xl font-bold text-gray-800 mb-6">
                        Thông tin liên hệ
                     </h2>

                     <div className="space-y-4">
                        <div className="flex items-start space-x-4 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                           <div>
                              <h3 className="font-semibold text-gray-800">
                                 Địa chỉ
                              </h3>
                              <p className="text-gray-600">
                                 123 Đường Nguyễn Văn Linh, Quận 7, TP. Hồ Chí
                                 Minh
                              </p>
                           </div>
                        </div>

                        <div className="flex items-start space-x-4 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                           <div>
                              <h3 className="font-semibold text-gray-800">
                                 Điện thoại
                              </h3>
                              <p className="text-gray-600">
                                 Hotline: 1900 xxxx
                              </p>
                              <p className="text-gray-600">
                                 Mobile: 0901 xxx xxx
                              </p>
                           </div>
                        </div>

                        <div className="flex items-start space-x-4 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                           <div>
                              <h3 className="font-semibold text-gray-800">
                                 Email
                              </h3>
                              <p className="text-gray-600">
                                 support@freshfarm.vn
                              </p>
                              <p className="text-gray-600">info@freshfarm.vn</p>
                           </div>
                        </div>

                        <div className="flex items-start space-x-4 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                           <div>
                              <h3 className="font-semibold text-gray-800">
                                 Giờ làm việc
                              </h3>
                              <p className="text-gray-600">
                                 Thứ 2 - Thứ 7: 7:00 - 21:00
                              </p>
                              <p className="text-gray-600">
                                 Chủ nhật: 8:00 - 20:00
                              </p>
                           </div>
                        </div>
                     </div>

                     {/* Social Media */}
                     <div className="mt-8 pt-6 border-t border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">
                           Kết nối với chúng tôi
                        </h3>
                        <div className="flex space-x-4">
                           <a
                              href="#"
                              className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-colors"
                              aria-label="Facebook"
                           ></a>
                           <a
                              href="#"
                              className="w-12 h-12 bg-pink-600 rounded-full flex items-center justify-center text-white hover:bg-pink-700 transition-colors"
                              aria-label="Instagram"
                           ></a>
                           <a
                              href="#"
                              className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white hover:bg-green-700 transition-colors"
                              aria-label="Zalo"
                           ></a>
                        </div>
                     </div>
                  </div>

                  {/* Map placeholder */}
                  <div className="bg-white rounded-2xl shadow-lg overflow-hidden h-64">
                     <div className="w-full h-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
                        <div className="text-center">
                           <p className="text-gray-600 font-medium">
                              Google Maps
                           </p>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Contact Form */}
               <div className="bg-white rounded-2xl shadow-lg p-8 border-t-4 border-green-500">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">
                     Gửi tin nhắn cho chúng tôi
                  </h2>

                  {submitted && (
                     <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                        ✓ Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong
                        thời gian sớm nhất.
                     </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                     <div>
                        <label
                           htmlFor="name"
                           className="block text-gray-700 font-medium mb-2"
                        >
                           Họ và tên <span className="text-red-500">*</span>
                        </label>
                        <input
                           type="text"
                           id="name"
                           name="name"
                           value={formData.name}
                           onChange={handleChange}
                           required
                           className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                           placeholder="Nhập họ và tên của bạn"
                        />
                     </div>

                     <div className="grid md:grid-cols-2 gap-4">
                        <div>
                           <label
                              htmlFor="email"
                              className="block text-gray-700 font-medium mb-2"
                           >
                              Email <span className="text-red-500">*</span>
                           </label>
                           <input
                              type="email"
                              id="email"
                              name="email"
                              value={formData.email}
                              onChange={handleChange}
                              required
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                              placeholder="example@email.com"
                           />
                        </div>

                        <div>
                           <label
                              htmlFor="phone"
                              className="block text-gray-700 font-medium mb-2"
                           >
                              Số điện thoại
                           </label>
                           <input
                              type="tel"
                              id="phone"
                              name="phone"
                              value={formData.phone}
                              onChange={handleChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                              placeholder="0901 xxx xxx"
                           />
                        </div>
                     </div>

                     <div>
                        <label
                           htmlFor="subject"
                           className="block text-gray-700 font-medium mb-2"
                        >
                           Chủ đề <span className="text-red-500">*</span>
                        </label>
                        <input
                           type="text"
                           id="subject"
                           name="subject"
                           value={formData.subject}
                           onChange={handleChange}
                           required
                           className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                           placeholder="Tiêu đề câu hỏi của bạn"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="message"
                           className="block text-gray-700 font-medium mb-2"
                        >
                           Nội dung <span className="text-red-500">*</span>
                        </label>
                        <textarea
                           id="message"
                           name="message"
                           value={formData.message}
                           onChange={handleChange}
                           required
                           rows={6}
                           className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all resize-none"
                           placeholder="Viết tin nhắn của bạn tại đây..."
                        />
                     </div>

                     <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-green-600 to-green-500 text-white font-semibold py-4 rounded-lg hover:from-green-700 hover:to-green-600 transition-all transform hover:scale-[1.02] flex items-center justify-center space-x-2 shadow-lg"
                     >
                        <span>Gửi tin nhắn</span>
                     </button>
                  </form>
               </div>
            </div>

            {/* Additional Info */}
            <div className="mt-12 grid md:grid-cols-3 gap-6">
               <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-2xl shadow-lg">
                  <div className="text-4xl mb-3">🌱</div>
                  <h3 className="font-bold text-lg mb-2">Hữu cơ 100%</h3>
                  <p className="text-green-100 text-sm">
                     Sản phẩm từ nông trại hữu cơ đạt chuẩn quốc tế
                  </p>
               </div>

               <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg">
                  <div className="text-4xl mb-3">🚚</div>
                  <h3 className="font-bold text-lg mb-2">Giao hàng nhanh</h3>
                  <p className="text-blue-100 text-sm">
                     Miễn phí giao hàng cho đơn từ 200.000đ
                  </p>
               </div>

               <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-2xl shadow-lg">
                  <div className="text-4xl mb-3">💯</div>
                  <h3 className="font-bold text-lg mb-2">Cam kết chất lượng</h3>
                  <p className="text-orange-100 text-sm">
                     Hoàn tiền 100% nếu không hài lòng
                  </p>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Contact;
