
import { useState, useEffect } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
  Link,
} from "react-router-dom";

const menuItems = [
  { name: "Dashboard", path: "/admin/dashboard" },
  { name: "Products", path: "/admin/products" },
  { name: "Categories", path: "/admin/categories" },
  { name: "Orders", path: "/admin/orders" },
  { name: "Messages", path: "/admin/messages" },
  { name: "Blogs", path: "/admin/blogs" },
  { name: "Reviews", path: "/admin/reviews" },
  { name: "Website Settings", path: "/admin/website-settings" },
];

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const currentPage =
    menuItems.find((item) => location.pathname.startsWith(item.path))
      ?.name || "Admin Panel";

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F3ED]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-[#25211E] text-white flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="px-6 py-6 border-b border-white/10 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold font-heading">
              Sweet Oven
            </h1>

            <p className="text-xs text-[#C7B5A5] mt-1 tracking-widest uppercase">
              Admin Dashboard
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-2xl leading-none text-white hover:text-orange-200"
            aria-label="Close menu"
          >
            &times;
          </button>
        </div>

        <div className="px-4 py-6 flex-1 overflow-y-auto">
          <p className="text-[11px] text-[#A99B8E] font-semibold tracking-widest uppercase px-3 mb-4">
            Main Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#806A58] text-white shadow-lg"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="mb-4 px-2">
            <p className="text-sm font-semibold">Sweet Oven</p>
            <p className="text-xs text-gray-400 mt-1">
              Administrator
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full bg-[#964444] hover:bg-red-800 px-4 py-2.5 rounded-lg text-sm font-semibold transition"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-64">
        <header className="h-[68px] bg-white border-b border-stone-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex lg:hidden items-center justify-center w-10 h-10 text-2xl font-bold text-[#25211E] bg-[#F7F3ED] rounded-lg hover:bg-[#EDE4D9] transition"
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
            >
              ☰
            </button>

            <div>
              <h2 className="text-base sm:text-xl font-bold text-[#25211E]">
                {currentPage}
              </h2>

              <p className="text-xs text-stone-500 hidden sm:block">
                Sweet Oven / Admin / {currentPage}
              </p>
            </div>
          </div>

          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="bg-[#F7F3ED] hover:bg-[#EDE4D9] text-[#3B2418] px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition"
          >
            <span className="hidden sm:inline">View Website</span>
            <span className="sm:hidden">Website</span>
          </Link>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
