
import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import ScrollToTop from "./components/ScrollToTop";
import PublicLayout from "./components/PublicLayout";
import Seo from "./components/Seo";

import { WishlistProvider } from "./context/WishlistContext";

const Home = lazy(() => import("./pages/Home"));
const Contact = lazy(() => import("./pages/Contact"));
const Cart = lazy(() => import("./pages/Cart"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const Checkout = lazy(() => import("./pages/Checkout"));
const About = lazy(() => import("./pages/About"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogDetails = lazy(() => import("./pages/BlogDetails"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const FAQ = lazy(() => import("./pages/FAQ"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Wishlist = lazy(() => import("./pages/Wishlist"));

// Customer pages
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const Invoice = lazy(() => import("./pages/Invoice"));

const CustomerProtectedRoute = lazy(
  () => import("./components/CustomerProtectedRoute")
);

// Admin pages
const AdminLogin = lazy(() => import("./admin/AdminLogin"));
const Dashboard = lazy(() => import("./admin/Dashboard"));
const ProtectedRoute = lazy(() => import("./admin/ProtectedRoute"));
const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const Products = lazy(() => import("./admin/Products"));
const Categories = lazy(() => import("./admin/Categories"));
const Blogs = lazy(() => import("./admin/Blogs"));
const Orders = lazy(() => import("./admin/Orders"));
const Messages = lazy(() => import("./admin/Messages"));
const Reviews = lazy(() => import("./admin/Reviews"));
const WebsiteSettings = lazy(() => import("./admin/WebsiteSettings"));

const NOINDEX_PAGES = [
  { prefix: "/admin", title: "Admin" },
  { prefix: "/cart", title: "Your Cart" },
  { prefix: "/checkout", title: "Checkout" },
  { prefix: "/wishlist", title: "Your Wishlist" },
  { prefix: "/search", title: "Search" },
  { prefix: "/login", title: "Customer Login" },
  { prefix: "/signup", title: "Customer Signup" },
  { prefix: "/my-orders", title: "My Orders" },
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

      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            Loading...
          </div>
        }
      >
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />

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
              element={
                <ProductsPage category="chocolates" title="Our Chocolates" />
              }
            />

            <Route path="/category/:slug" element={<ProductsPage />} />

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

            {/* Customer authentication */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Customer protected pages */}
            <Route element={<CustomerProtectedRoute />}>
              <Route path="/my-orders" element={<MyOrders />} />
              <Route
                path="/my-orders/:id/invoice"
                element={<Invoice />}
              />
            </Route>
          </Route>

          {/* Admin authentication */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/forgot-password"
            element={<ForgotPassword />}
          />
          <Route
            path="/admin/reset-password/:token"
            element={<ResetPassword />}
          />

          {/* Admin protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="categories" element={<Categories />} />
              <Route path="orders" element={<Orders />} />
              <Route path="messages" element={<Messages />} />
              <Route path="blogs" element={<Blogs />} />
              <Route path="reviews" element={<Reviews />} />
              <Route
                path="website-settings"
                element={<WebsiteSettings />}
              />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </WishlistProvider>
  );
}

export default App;
