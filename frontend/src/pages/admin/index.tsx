import { Outlet } from "react-router-dom";
import ShopStoreHeader from "./Header";
import ShopStoreNavbar from "./Navbar";

const Admin: React.FC = () => {
   return (
      <div className="flex h-screen bg-gray-100 overflow-hidden">
         {/* Sidebar */}
         <ShopStoreNavbar />

         {/* Main content */}
         <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <ShopStoreHeader />
            {/* Content area */}
            <main className="flex-1 overflow-auto p-6 bg-gray-100">
               <Outlet />
            </main>
         </div>
      </div>
   );
};

export default Admin;
