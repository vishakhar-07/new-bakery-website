
import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import ScrollToTop from "./components/ScrollToTop";
import PublicLayout from "./components/PublicLayout";
import Seo from "./components/Seo";

import { WishlistProvider } from "./context/WishlistContext";

import Home from "./pages/Home";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import ProductsPage from "./pages/ProductsPage";
import Checkout from "./pages/Checkout";
import About from "./pages/About";
import Blog from "./pages/Blog";
import BlogDetails from "./pages/BlogDetails";
import SearchResults from "./pages/SearchResults";
import FAQ from "./pages/FAQ";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";

// Customer pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MyOrders from "./pages/MyOrders";
import Invoice from "./pages/Invoice";
import CustomerProtectedRoute from "./components/CustomerProtectedRoute";

// Admin pages (kept lazy so public visitors do not download admin code)
const AdminLogin = lazy(() => import("./admin/AdminLogin"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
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

function AdminRouteSuspense({ children }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function App() {
  return (
    <WishlistProvider>
      <ScrollToTop />
      <NoIndexPages />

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
          <Route
            path="/admin/login"
            element={
              <AdminRouteSuspense>
                <AdminLogin />
              </AdminRouteSuspense>
            }
          />
          <Route
            path="/admin/forgot-password"
            element={
              <AdminRouteSuspense>
                <ForgotPassword />
              </AdminRouteSuspense>
            }
          />
          <Route
            path="/admin/reset-password/:token"
            element={
              <AdminRouteSuspense>
                <ResetPassword />
              </AdminRouteSuspense>
            }
          />

          {/* Admin protected routes */}
          <Route
            element={
              <AdminRouteSuspense>
                <ProtectedRoute />
              </AdminRouteSuspense>
            }
          >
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
    </WishlistProvider>
  );
}

export default App;
