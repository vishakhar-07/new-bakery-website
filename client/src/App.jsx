
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import ProductsPage from "./pages/ProductsPage";
import Checkout from "./pages/Checkout";
import About from "./pages/About";
import Blog from "./pages/Blog";
import BlogDetails from "./pages/BlogDetails";
import SearchResults from "./pages/SearchResults";
import ScrollToTop from "./components/ScrollToTop";
import FAQ from "./pages/FAQ";
import ProductDetails from "./pages/ProductDetails";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import { WishlistProvider } from "./context/WishlistContext";
import Wishlist from "./pages/Wishlist";

import AdminLogin from "./admin/AdminLogin";
import Dashboard from "./admin/Dashboard";
import ProtectedRoute from "./admin/ProtectedRoute";
import AdminLayout from "./admin/AdminLayout";
import Products from "./admin/Products";
import Categories from "./admin/Categories";
import Blogs from "./admin/Blogs";
import Orders from "./admin/Orders";
import Messages from "./admin/Messages";
import Reviews from "./admin/Reviews";
import WebsiteSettings from "./admin/WebsiteSettings";

import PublicLayout from "./components/PublicLayout";
import { useLocation } from "react-router-dom";
import Seo from "./components/Seo";

const NOINDEX_PAGES = [
  { prefix: "/admin", title: "Admin" },
  { prefix: "/cart", title: "Your Cart" },
  { prefix: "/checkout", title: "Checkout" },
  { prefix: "/wishlist", title: "Your Wishlist" },
  { prefix: "/search", title: "Search" },
];

function NoIndexPages() {
  const { pathname } = useLocation();
  const page = NOINDEX_PAGES.find((p) =>
    pathname.startsWith(p.prefix)
  );

  return page ? <Seo noindex title={page.title} /> : null;
}

function App() {
  return (
    <WishlistProvider>
      <ScrollToTop />
      <NoIndexPages />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />

          {/* Existing category URLs */}
          <Route
            path="/cakes"
            element={<ProductsPage category="cakes" title="Our Cakes" />}
          />

          <Route
            path="/pastry"
            element={<ProductsPage category="pastry" title="Our Pastries" />}
          />

          <Route
            path="/chocolates"
            element={<ProductsPage category="chocolates" title="Our Chocolates" />}
          />

          {/* Dynamic categories */}
          <Route
            path="/category/:slug"
            element={<ProductsPage />}
          />

          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetails />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/product/:slug" element={<ProductDetails />} />
          <Route path="/faq" element={<FAQ />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin/reset-password/:token" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="categories" element={<Categories />} />
            <Route path="orders" element={<Orders />} />
            <Route path="messages" element={<Messages />} />
            <Route path="blogs" element={<Blogs />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="website-settings" element={<WebsiteSettings />} />
          </Route>
        </Route>
      </Routes>
    </WishlistProvider>
  );
}

export default App;
