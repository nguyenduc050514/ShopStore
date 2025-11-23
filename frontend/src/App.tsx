import {
   createBrowserRouter,
   RouterProvider,
   type RouteObject,
} from "react-router-dom";
import "./index.css";
import RootLayout from "./layouts/RootLayout";
import HomePage from "./pages/Home";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import CategorySlug from "./components/Categories/CategorySlug";
import ProductDetail from "./pages/Detail";
import Cart from "./pages/cart";
import Wishlist from "./pages/Wishlist";
import AuthTabs from "./pages/AuthTabs";
import Page404 from "./pages/404";
import Admin from "./pages/admin";
import ProductsAdmin from "./pages/admin/Products";
import Dashboard from "./pages/admin/Dashboard";
import Category from "./pages/admin/Category";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/Checkout/OrderSuccess";
import Orders from "./pages/admin/Orders";
import OrderDetail from "./pages/admin/OrderDetail";
import ProtectedAdminRoute from "./layouts/ProtectedAdminRoute";
import Users from "./pages/admin/Users";
import ProductsPage from "./pages/Products";
import Profile from "./pages/Profile";

const routes: RouteObject[] = [
   {
      element: <RootLayout />,
      children: [
         {
            path: "/",
            element: <HomePage />,
         },
         {
            path: "/contact",
            element: <Contact />,
         },
         {
            path: "/blog",
            element: <Blog />,
         },
         {
            path: "/profile",
            element: <Profile />,
         },
         {
            path: "/category/:categorySlug",
            element: <CategorySlug />,
         },
         {
            path: "/products",
            element: <ProductsPage />,
         },
         {
            path: "/products/slug/:slug",
            element: <ProductDetail />,
         },
         {
            path: "/auth/login",
            element: <AuthTabs />,
         },
         {
            path: "/auth/register",
            element: <AuthTabs />,
         },
         {
            path: "/cart",
            element: <Cart />,
         },
         {
            path: "/order-success",
            element: <OrderSuccess />,
         },
         {
            path: "/checkout",
            element: <Checkout />,
         },
         {
            path: "/wishlist",
            element: <Wishlist />,
         },
         {
            path: "*",
            element: <Page404 />,
         },
      ],
   },
   {
      element: (
         <ProtectedAdminRoute>
            <Admin />
         </ProtectedAdminRoute>
      ),
      children: [
         {
            path: "/admin/products",
            element: <ProductsAdmin />,
         },
         {
            path: "/admin/dashboard",
            element: <Dashboard />,
         },
         {
            path: "/admin/category",
            element: <Category />,
         },
         {
            path: "/admin/orders",
            element: <Orders />,
         },
         {
            path: "/admin/orders/:id",
            element: <OrderDetail />,
         },
         {
            path: "/admin/users",
            element: <Users />,
         },
      ],
   },
];

const router = createBrowserRouter(routes);
export default function App() {
   return <RouterProvider router={router} />;
}
