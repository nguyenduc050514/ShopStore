import React from "react";

const Footer: React.FC = () => {
   return (
      <footer className="bg-gray-50 border-t border-gray-200">
         <div className="border-t border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-12">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
                  {/* Column 1 - Help */}
                  <div>
                     <h3 className="font-bold text-gray-900 mb-4">
                        Bạn Cần Trợ Giúp?
                     </h3>
                     <p className="text-sm text-gray-600 mb-6">
                        Tự động hoá 5yr. Nek diarask fröbomba. Nör dosm treda
                        nynat. Pressa fånska.
                     </p>
                     <div className="space-y-4">
                        <div className="flex items-start gap-3">
                           <svg
                              className="w-6 h-6 text-gray-700 flex-shrink-0 mt-1"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                           >
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth={2}
                                 d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                              />
                           </svg>
                           <div>
                              <p className="text-xs text-gray-500">
                                 Thứ 2-Thứ 6: 08am-5pm
                              </p>
                              <p className="font-bold text-gray-900">
                                 0 800 300-353
                              </p>
                           </div>
                        </div>
                        <div className="flex items-start gap-3">
                           <svg
                              className="w-6 h-6 text-gray-700 flex-shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                           >
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth={2}
                                 d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                              />
                           </svg>
                           <div>
                              <p className="text-xs text-gray-500">
                                 Cần trợ giúp với đơn hàng?
                              </p>
                              <p className="font-bold text-gray-900">
                                 info@example.com
                              </p>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Column 2 - Make Money */}
                  <div>
                     <h3 className="font-bold text-gray-900 mb-4">
                        Kiếm Tiền Cùng Chúng Tôi
                     </h3>
                     <ul className="space-y-2 text-sm text-gray-600">
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Bán trên Grogin
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Bán Dịch Vụ trên Grogin
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Bán trên Grogin Business
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Bán Ứng Dụng trên Grogin
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Trở thành Đối Tác
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Quảng Cáo Sản Phẩm
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Tự Xuất Bản với Chúng Tôi
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Trở thành Nhà Cung Cấp Biovvve
                           </a>
                        </li>
                     </ul>
                  </div>

                  {/* Column 3 - Let Us Help */}
                  <div>
                     <h3 className="font-bold text-gray-900 mb-4">
                        Hỗ Trợ Bạn
                     </h3>
                     <ul className="space-y-2 text-sm text-gray-600">
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Tuyên Bố Về Khả Năng Tiếp Cận
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Đơn Hàng Của Bạn
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Đổi Trả & Hoàn Tiền
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Chính Sách Vận Chuyển
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Chính Sách Hoàn Trả
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Chính Sách Bảo Mật
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Điều Khoản và Điều Kiện
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Cài Đặt Cookie
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Trung Tâm Trợ Giúp
                           </a>
                        </li>
                     </ul>
                  </div>

                  {/* Column 4 - Get to Know Us */}
                  <div>
                     <h3 className="font-bold text-gray-900 mb-4">
                        Tìm Hiểu Về Chúng Tôi
                     </h3>
                     <ul className="space-y-2 text-sm text-gray-600">
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Nghề Nghiệp cho Grogin
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Về Grogin
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Quan Hệ Nhà Đầu Tư
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Thiết Bị Grogin
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Đánh Giá Khách Hàng
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Trách Nhiệm Xã Hội
                           </a>
                        </li>
                        <li>
                           <a
                              href="#"
                              className="hover:text-indigo-600 transition-colors"
                           >
                              Vị Trí Cửa Hàng
                           </a>
                        </li>
                     </ul>
                  </div>

                  {/* Column 5 - Download App */}
                  <div>
                     <h3 className="font-bold text-gray-900 mb-4">
                        Tải Ứng Dụng
                     </h3>
                     <div className="space-y-3 mb-6">
                        <a
                           href="#"
                           className="block bg-black text-white rounded-lg p-3 hover:bg-gray-800 transition-colors"
                        >
                           <div className="flex items-center gap-3">
                              <svg
                                 className="w-6 h-6"
                                 viewBox="0 0 24 24"
                                 fill="currentColor"
                              >
                                 <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.5,12.92 20.16,13.19L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z" />
                              </svg>
                              <div className="text-left">
                                 <p className="text-xs">TẢI TRÊN</p>
                                 <p className="font-semibold">Google Play</p>
                              </div>
                           </div>
                           <p className="text-xs text-gray-300 mt-1">
                              Giảm giá 20%
                           </p>
                        </a>
                        <a
                           href="#"
                           className="block bg-black text-white rounded-lg p-3 hover:bg-gray-800 transition-colors"
                        >
                           <div className="flex items-center gap-3">
                              <svg
                                 className="w-6 h-6"
                                 viewBox="0 0 24 24"
                                 fill="currentColor"
                              >
                                 <path d="M18.71,19.5C17.88,20.74 17,21.95 15.66,21.97C14.32,22 13.89,21.18 12.37,21.18C10.84,21.18 10.37,21.95 9.1,22C7.79,22.05 6.8,20.68 5.96,19.47C4.25,17 2.94,12.45 4.7,9.39C5.57,7.87 7.13,6.91 8.82,6.88C10.1,6.86 11.32,7.75 12.11,7.75C12.89,7.75 14.37,6.68 15.92,6.84C16.57,6.87 18.39,7.1 19.56,8.82C19.47,8.88 17.39,10.1 17.41,12.63C17.44,15.65 20.06,16.66 20.09,16.67C20.06,16.74 19.67,18.11 18.71,19.5M13,3.5C13.73,2.67 14.94,2.04 15.94,2C16.07,3.17 15.6,4.35 14.9,5.19C14.21,6.04 13.07,6.7 11.95,6.61C11.8,5.46 12.36,4.26 13,3.5Z" />
                              </svg>
                              <div className="text-left">
                                 <p className="text-xs">TẢI TRÊN</p>
                                 <p className="font-semibold">App Store</p>
                              </div>
                           </div>
                           <p className="text-xs text-gray-300 mt-1">
                              Giảm giá 20%
                           </p>
                        </a>
                     </div>

                     <div>
                        <p className="text-sm font-semibold text-gray-900 mb-3">
                           Theo dõi chúng tôi trên:
                        </p>
                        <div className="flex gap-3">
                           <a
                              href="#"
                              className="w-10 h-10 bg-white border border-gray-300 rounded-full flex items-center justify-center hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-colors"
                           ></a>
                           <a
                              href="#"
                              className="w-10 h-10 bg-white border border-gray-300 rounded-full flex items-center justify-center hover:bg-black hover:text-white hover:border-black transition-colors"
                           >
                              <svg
                                 className="w-5 h-5"
                                 fill="currentColor"
                                 viewBox="0 0 24 24"
                              >
                                 <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                              </svg>
                           </a>
                           <a
                              href="#"
                              className="w-10 h-10 bg-white border border-gray-300 rounded-full flex items-center justify-center hover:bg-gradient-to-r hover:from-purple-500 hover:via-pink-500 hover:to-orange-500 hover:text-white hover:border-transparent transition-colors"
                           ></a>
                           <a
                              href="#"
                              className="w-10 h-10 bg-white border border-gray-300 rounded-full flex items-center justify-center hover:bg-blue-700 hover:text-white hover:border-blue-700 transition-colors"
                           ></a>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* Bottom Bar */}
         <div className="border-t border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-6">
               <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                     <p>
                        Bản quyền 2025 © Shopstore WooCommerce WordPress Theme.
                        Mọi quyền được bảo lưu. Được phát triển bởi{" "}
                        <a href="#" className="text-indigo-600 hover:underline">
                           BlackXRise Themes
                        </a>
                        .
                     </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                     <a
                        href="#"
                        className="text-sm text-gray-600 hover:text-indigo-600"
                     >
                        Điều Khoản và Điều Kiện
                     </a>
                     <a
                        href="#"
                        className="text-sm text-gray-600 hover:text-indigo-600"
                     >
                        Chính Sách Bảo Mật
                     </a>
                     <a
                        href="#"
                        className="text-sm text-gray-600 hover:text-indigo-600"
                     >
                        Theo Dõi Đơn Hàng
                     </a>
                  </div>
               </div>
               <div className="flex items-center gap-3 mt-4 justify-center md:justify-start">
                  <img
                     src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='32' viewBox='0 0 50 32'%3E%3Crect fill='%231434CB' width='50' height='32' rx='4'/%3E%3Ctext x='8' y='21' fill='white' font-family='Arial' font-size='14' font-weight='bold'%3EVISA%3C/text%3E%3C/svg%3E"
                     alt="Visa"
                     className="h-8"
                  />
                  <img
                     src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='32' viewBox='0 0 50 32'%3E%3Crect fill='%23EB001B' width='50' height='32' rx='4'/%3E%3Ccircle cx='20' cy='16' r='10' fill='%23FF5F00'/%3E%3Ccircle cx='30' cy='16' r='10' fill='%23F79E1B'/%3E%3C/svg%3E"
                     alt="Mastercard"
                     className="h-8"
                  />
                  <img
                     src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='32' viewBox='0 0 50 32'%3E%3Crect fill='%23003087' width='50' height='32' rx='4'/%3E%3Ctext x='4' y='21' fill='%23009CDE' font-family='Arial' font-size='11' font-weight='bold'%3EPayPal%3C/text%3E%3C/svg%3E"
                     alt="PayPal"
                     className="h-8"
                  />
                  <img
                     src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='32' viewBox='0 0 50 32'%3E%3Crect fill='%23FFB3C7' width='50' height='32' rx='4'/%3E%3Ctext x='6' y='21' fill='black' font-family='Arial' font-size='12' font-weight='bold'%3ESkriill%3C/text%3E%3C/svg%3E"
                     alt="Skrill"
                     className="h-8"
                  />
                  <img
                     src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='32' viewBox='0 0 50 32'%3E%3Crect fill='%23FFB3C0' width='50' height='32' rx='4'/%3E%3Ctext x='4' y='21' fill='black' font-family='Arial' font-size='11' font-weight='bold'%3EKlarna%3C/text%3E%3C/svg%3E"
                     alt="Klarna"
                     className="h-8"
                  />
               </div>
            </div>
         </div>
      </footer>
   );
};

export default Footer;
