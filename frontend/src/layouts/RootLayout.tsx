import { Outlet } from "react-router-dom";
import Header from "./Header";
import Navbar from "./Navbar";
import Footer from "./Footer";

const RootLayout = () => {
   return (
      <>
         <div className="sticky top-0 bg-white shadow-md z-50 animate-slideDown">
            <Header />
            <Navbar />
         </div>
         <Outlet />
         <Footer />
      </>
   );
};
export default RootLayout;
