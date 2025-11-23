import Arrivals from "../../components/Arrivals";
import Banner from "../../components/Banner";
import BestSellers from "../../components/BestSellers";
import Categories from "../../components/Categories";
import FeaturedProducts from "../../components/Featured";

const HomePage: React.FC = () => {
   return (
      <>
         <Banner />
         <Categories />
         <FeaturedProducts />
         <Arrivals />
         <BestSellers />
      </>
   );
};
export default HomePage;
