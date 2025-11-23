import Navigation from "./Navigation";

const Navbar: React.FC = () => {
   return (
      <nav>
         <div className="container">
            <div className="flex items-center gap-2">
               <Navigation />
            </div>
         </div>
      </nav>
   );
};
export default Navbar;
