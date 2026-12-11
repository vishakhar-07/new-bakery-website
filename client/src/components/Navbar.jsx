
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import SearchBar from "./SearchBar";
import { cachedGet, getCachedData, prefetchGet } from "../utils/storeCache";

const staticLinks = [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
  { name: "About Us", path: "/about" },
  { name: "Contact Us", path: "/contact" },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showCategories, setShowCategories] = useState(false);
  const [customer, setCustomer] = useState(null);

  const navigate = useNavigate();

  const [siteSettings, setSiteSettings] = useState({
    siteName: "Sweet Oven",
    tagline: "Freshly Baked Happiness",
    logo: "",
  });

  const { totalItems } = useCart();
  const { wishlist } = useWishlist();
  const wishlistCount = wishlist.length;

  // Customer login status
  useEffect(() => {
    const loadCustomer = () => {
      try {
        const token = localStorage.getItem("customerToken");
        const savedUser = localStorage.getItem("customerUser");

        if (token && savedUser) {
          const user = JSON.parse(savedUser);
          setCustomer(user.role === "customer" ? user : null);
        } else {
          setCustomer(null);
        }
      } catch {
        setCustomer(null);
      }
    };

    loadCustomer();

    window.addEventListener("storage", loadCustomer);
    window.addEventListener("customer-auth-changed", loadCustomer);

    return () => {
      window.removeEventListener("storage", loadCustomer);
      window.removeEventListener("customer-auth-changed", loadCustomer);
    };
  }, []);

  // Customer logout
  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerUser");

    setCustomer(null);
    setOpen(false);

    window.dispatchEvent(new Event("customer-auth-changed"));

    navigate("/");
  };

  // Load categories and prefetch storefront data in the background
  useEffect(() => {
    let cancelled = false;
    let idleTimer = null;
    let idleId = null;

    const cachedCategories = getCachedData("/categories");
    if (Array.isArray(cachedCategories)) {
      setCategories(
        cachedCategories.filter((category) => category.isActive !== false)
      );
    }

    cachedGet("/categories")
      .then((data) => {
        if (cancelled) return;
        const activeCategories = Array.isArray(data)
          ? data.filter((category) => category.isActive !== false)
          : [];
        setCategories(activeCategories);

        const runPrefetch = () => {
          if (cancelled) return;
          prefetchGet("/subcategories");
          activeCategories.forEach((cat) => {
            if (cat.slug) {
              prefetchGet("/products", { params: { category: cat.slug } });
            }
          });
        };

        if (typeof window.requestIdleCallback === "function") {
          idleId = window.requestIdleCallback(runPrefetch, { timeout: 1200 });
        } else {
          idleTimer = setTimeout(runPrefetch, 250);
        }
      })
      .catch((err) => {
        console.error("Navbar categories error:", err);
        if (!cancelled) setCategories([]);
      });

    return () => {
      cancelled = true;
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (idleTimer !== null) clearTimeout(idleTimer);
    };
  }, []);

  // Load website settings
  useEffect(() => {
    let cancelled = false;

    const cachedSettings = getCachedData("/website-settings");
    if (cachedSettings) {
      setSiteSettings((prev) => ({
        ...prev,
        siteName: cachedSettings.siteName || prev.siteName,
        tagline: cachedSettings.tagline || prev.tagline,
        logo: cachedSettings.logo || "",
      }));
    }

    cachedGet("/website-settings")
      .then((data) => {
        if (!cancelled && data) {
          setSiteSettings((prev) => ({
            ...prev,
            siteName: data.siteName || prev.siteName,
            tagline: data.tagline || prev.tagline,
            logo: data.logo || "",
          }));
        }
      })
      .catch((err) => console.error("Navbar settings error:", err));

    return () => {
      cancelled = true;
    };
  }, []);

  const prefetchLink = (path) => {
    if (path === "/blog") {
      prefetchGet("/blogs");
      return;
    }

    const slug =
      path === "/cakes" || path === "/pastry" || path === "/chocolates"
        ? path.slice(1)
        : path.startsWith("/category/")
          ? path.replace("/category/", "")
          : "";

    if (slug) {
      prefetchGet("/subcategories");
      prefetchGet("/products", { params: { category: slug } });
    }
  };

  const categoryPath = (category) => {
    if (["cakes", "pastry", "chocolates"].includes(category.slug)) {
      return `/${category.slug}`;
    }

    return `/category/${category.slug}`;
  };

  const navLinks = [
    staticLinks[0],
    ...categories.map((category) => ({
      name: category.name,
      path: categoryPath(category),
    })),
    ...staticLinks.slice(1),
  ];

  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-white shadow-md">
      <div className="bg-[#FFFCF8]">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10 py-3 lg:py-4">
          <div className="flex items-center justify-between gap-4">

            {/* Mobile Menu Button */}
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden text-[#75432B] text-2xl"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? "✕" : "☰"}
            </button>

            {/* Website Logo */}
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="shrink-0 flex flex-col items-center leading-none"
            >
              {siteSettings.logo ? (
                <img
                  src={siteSettings.logo}
                  alt={siteSettings.siteName}
                  className="max-h-14 max-w-[180px] object-contain"
                />
              ) : (
                <span className="font-serif italic font-bold text-[#75432B] text-2xl sm:text-3xl lg:text-[34px] tracking-tight">
                  {siteSettings.siteName}
                </span>
              )}

              <span className="text-[8px] sm:text-[9px] tracking-[3px] text-[#A8754D] mt-1 uppercase">
                {siteSettings.tagline}
              </span>
            </Link>

            {/* Search */}
            <div className="hidden md:block flex-1 max-w-xl mx-4">
              <SearchBar className="w-full" />
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3 sm:gap-5">

              {/* Customer Account - Desktop */}
              {customer ? (
                <div className="hidden sm:flex items-center gap-3 text-sm">
                  <Link
                    to="/my-orders"
                    className="text-[#75432B] hover:text-[#C16D35] font-semibold transition"
                  >
                    My Orders
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs text-[#A65327] hover:underline"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-3 text-sm">
                  <Link
                    to="/login"
                    className="font-semibold text-[#75432B] hover:text-[#C16D35] transition"
                  >
                    Login
                  </Link>

                  <Link
                    to="/signup"
                    className="font-semibold text-[#A65327] hover:underline transition"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {/* Wishlist */}
              <Link
                to="/wishlist"
                aria-label={`Wishlist ${wishlistCount} items`}
                className="relative text-[#75432B] hover:text-[#C16D35] transition"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="w-6 h-6"
                >
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                </svg>

                {wishlistCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#B85C36] text-white text-[10px] rounded-full min-w-4 h-4 flex items-center justify-center px-1">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                aria-label={`Cart ${totalItems} items`}
                className="relative text-[#75432B] hover:text-[#C16D35] transition"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6"
                >
                  <path d="M6 7h12l1 13H5L6 7z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                </svg>

                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#B85C36] text-white text-[10px] rounded-full min-w-4 h-4 flex items-center justify-center px-1">
                    {totalItems}
                  </span>
                )}
              </Link>

              {/* Order Now */}
              <Link
                to="/cakes"
                className="hidden lg:block bg-[#A65327] text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-[#80401F] transition"
              >
                Order Now
              </Link>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="md:hidden mt-3">
            <SearchBar className="w-full" />
          </div>
        </div>
      </div>

      {/* Desktop Navigation */}
      <div className="bg-[#4A3525]">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10">
          <nav className="hidden lg:flex relative items-center justify-center min-h-[48px]">

            {/* All Categories Dropdown */}
            <div
              className="absolute left-0 h-[48px] flex items-center"
              onMouseEnter={() => setShowCategories(true)}
              onMouseLeave={() => setShowCategories(false)}
            >
              <button
                type="button"
                onClick={() => setShowCategories((prev) => !prev)}
                aria-expanded={showCategories}
                className="flex items-center gap-2 text-white text-xs font-bold tracking-wide pr-6 border-r border-white/30 h-[48px] hover:text-[#FFE2BD] transition"
              >
                <span className="text-lg">☰</span>
                ALL CATEGORIES
              </button>

              {showCategories && (
                <div className="absolute top-full left-0 w-64 bg-white shadow-xl rounded-b-lg overflow-hidden z-50">
                  {categories.length > 0 ? (
                    categories.map((category) => (
                      <Link
                        key={category._id || category.slug}
                        to={categoryPath(category)}
                        onMouseEnter={() => prefetchLink(categoryPath(category))}
                        onFocus={() => prefetchLink(categoryPath(category))}
                        onClick={() => setShowCategories(false)}
                        className="block px-5 py-3 text-sm text-[#4A3525] hover:bg-[#FFF1E3] hover:text-[#A65327] transition border-b border-orange-50 last:border-0"
                      >
                        {category.name}
                      </Link>
                    ))
                  ) : (
                    <p className="px-5 py-3 text-sm text-gray-500">
                      No categories available
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Main Links */}
            <div className="flex items-center justify-center gap-7">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  onMouseEnter={() => prefetchLink(link.path)}
                  onFocus={() => prefetchLink(link.path)}
                  className={({ isActive }) =>
                    `relative h-[48px] flex items-center text-xs font-semibold tracking-wide transition-colors duration-300 ${
                      isActive
                        ? "text-[#FFE0B7]"
                        : "text-white hover:text-[#FFE0B7]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {link.name.toUpperCase()}
                      <span
                        className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#FFE0B7] transition-transform duration-300 ${
                          isActive ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>

          {/* Mobile Navigation */}
          {open && (
            <nav className="lg:hidden flex flex-col py-4 gap-4">
              <p className="text-[#FFE0B7] text-xs font-bold tracking-wider">
                ALL CATEGORIES
              </p>

              {categories.map((category) => (
                <NavLink
                  key={category._id || category.slug}
                  to={categoryPath(category)}
                  onClick={() => setOpen(false)}
                  className="text-white text-sm pl-3"
                >
                  {category.name}
                </NavLink>
              ))}

              <div className="border-t border-white/20 my-2" />

              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setOpen(false)}
                  className="text-white text-sm font-semibold"
                >
                  {link.name}
                </NavLink>
              ))}

              <div className="border-t border-white/20 my-2" />

              {/* Mobile Customer Account */}
              {customer ? (
                <>
                  <Link
                    to="/my-orders"
                    onClick={() => setOpen(false)}
                    className="text-white text-sm font-semibold"
                  >
                    My Orders
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left text-[#FFE0B7] text-sm font-semibold"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="text-white text-sm font-semibold"
                  >
                    Customer Login
                  </Link>

                  <Link
                    to="/signup"
                    onClick={() => setOpen(false)}
                    className="text-white text-sm font-semibold"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
