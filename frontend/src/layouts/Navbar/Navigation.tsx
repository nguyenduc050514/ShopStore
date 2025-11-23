import { Link } from "react-router-dom";

type NavbarItem = {
   to: string;
   title: string;
};

const Navigation: React.FC = () => {
   const navigation: NavbarItem[] = [
      {
         to: "/",
         title: " Trang chủ",
      },
      {
         to: "/products",
         title: "Cửa hàng",
      },
      {
         to: "/contact",
         title: "Trái cây và rau quả",
      },
      {
         to: "/contact",
         title: "Đồ uống",
      },
      {
         to: "/contact",
         title: "Liên hệ",
      },
      {
         to: "/blog",
         title: "Bài viết",
      },
   ];
   return (
      <>
         {(navigation || []).map(({ to, title }) => (
            <Link
               key={title}
               to={to}
               className="px-4 py-3 font-medium first:pl-0"
            >
               {title}
            </Link>
         ))}
      </>
   );
};
export default Navigation;
