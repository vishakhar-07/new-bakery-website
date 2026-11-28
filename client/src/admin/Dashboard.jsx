
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "";

const statusStyle = {
  new: "bg-blue-50 text-blue-700",
  confirmed: "bg-amber-50 text-amber-700",
  preparing: "bg-purple-50 text-purple-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-600",
  read: "bg-amber-50 text-amber-700",
  replied: "bg-green-50 text-green-700",
};

function Dashboard() {
  const [data, setData] = useState({
    products: [],
    orders: [],
    blogs: [],
    messages: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("adminUser") || "{}");
  const isAdmin = user.role === "admin";

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [productsRes, ordersRes, blogsRes, messagesRes] =
          await Promise.all([
            api.get("/products/admin/all"),
            api.get("/orders"),
            api.get("/blogs/admin/all"),
            api.get("/messages"),
          ]);

       setData({
  products: productsRes.data,
  orders: ordersRes.data,
  blogs: blogsRes.data,
  messages: messagesRes.data,
});
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <p className="text-[#806A58]">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  const newOrders = data.orders.filter(
    (order) => order.status === "new"
  ).length;

  const newMessages = data.messages.filter(
    (message) => message.status === "new"
  ).length;

  const cards = [
    {
      title: "Total Orders",
      value: data.orders.length,
      note: `${newOrders} new`,
      icon: "📦",
      color: "bg-blue-100",
      link: "/admin/orders",
    },
    {
      title: "Messages",
      value: data.messages.length,
      note: `${newMessages} unread`,
      icon: "💬",
      color: "bg-green-100",
      link: "/admin/messages",
    },
    {
      title: "Products",
      value: data.products.length,
      note: `${data.products.filter((p) => p.isAvailable).length} available`,
      icon: "🍰",
      color: "bg-orange-100",
      link: "/admin/products",
    },
    {
      title: "Blogs",
      value: data.blogs.length,
      note: `${data.blogs.filter((b) => b.isPublished).length} published`,
      icon: "📝",
      color: "bg-purple-100",
      link: "/admin/blogs",
    },
  ];

  // Staff ko Products aur Blogs ke cards nahi dikhane
  const visibleCards = isAdmin
    ? cards
    : cards.filter(
        (card) =>
          card.title === "Total Orders" ||
          card.title === "Messages"
      );

  // Latest 5 orders
  const recentOrders = [...data.orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  // Latest 5 messages
  const recentMessages = [...data.messages]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[3px] uppercase text-[#A1846B] mb-2">
          Sweet Oven / Overview
        </p>

        <h1 className="text-3xl md:text-4xl font-bold text-[#35251E]">
          Welcome back{user.name ? `, ${user.name}` : ""}!
        </h1>

        <p className="text-sm text-[#806A58] mt-2">
          Here's what's happening with your bakery today.
        </p>
      </div>

      {/* Alerts */}
      {(newOrders > 0 || newMessages > 0) && (
        <div className="bg-[#FFF7E8] border border-[#F0DDB8] rounded-2xl p-5 mb-8 text-sm text-[#6B4E1F]">
          <p className="font-semibold mb-2">
            Needs your attention
          </p>

          {newOrders > 0 && (
            <p className="mb-1">
              • {newOrders} new order{newOrders > 1 ? "s" : ""} waiting —{" "}
              <Link
                to="/admin/orders?status=new"
                className="underline font-semibold hover:text-[#400000]"
              >
                View new orders
              </Link>
            </p>
          )}

          {newMessages > 0 && (
            <p>
              • {newMessages} unread message{newMessages > 1 ? "s" : ""} —{" "}
              <Link
                to="/admin/messages?status=new"
                className="underline font-semibold hover:text-[#400000]"
              >
                Read unread messages
              </Link>
            </p>
          )}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        {visibleCards.map((item) => (
          <Link
            key={item.title}
            to={item.link}
            className="bg-white rounded-2xl p-6 shadow-sm border border-[#E8DED3] hover:shadow-md hover:-translate-y-1 hover:border-[#BCA58F] transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  {item.title}
                </p>

                <h2 className="text-3xl font-bold text-[#25211E] mt-3">
                  {item.value}
                </h2>

                <p className="text-xs text-[#806A58] mt-2">
                  {item.note}
                </p>
              </div>

              <div className={`${item.color} p-4 rounded-xl text-2xl`}>
                {item.icon}
              </div>
            </div>

            <p className="text-xs text-[#A1846B] mt-4 font-semibold">
              View details →
            </p>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden">
          <div className="p-5 border-b border-[#E8DED3] flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-[#25211E]">
                Recent Orders
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Latest customer orders
              </p>
            </div>

            <Link
              to="/admin/orders"
              className="text-sm font-semibold text-[#806A58] hover:underline"
            >
              View all →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-gray-500">
              No orders yet.
            </p>
          ) : (
            recentOrders.map((order) => (
              <Link
                key={order._id}
                to={`/admin/orders?open=${order._id}`}
                className="px-5 py-4 border-b border-[#F0EAE2] last:border-0 flex items-center justify-between gap-3 hover:bg-[#FFFCF8] transition group"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#35251E] group-hover:text-[#806A58]">
                    #{order.orderNumber || order._id.slice(-6)} ·{" "}
                    {order.customerName}
                  </p>

                  <p className="text-xs text-gray-500 mt-1 truncate">
                    {order.items?.[0]?.productName || "Order"}
                    {order.items?.length > 1 &&
                      ` +${order.items.length - 1} more`}{" "}
                    · {formatDate(order.createdAt)}
                  </p>
                </div>

                <span
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                    statusStyle[order.status] ||
                    "bg-gray-100 text-gray-600"
                  }`}
                >
                  {order.status}
                </span>
              </Link>
            ))
          )}
        </div>

        {/* Recent Messages */}
        <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden">
          <div className="p-5 border-b border-[#E8DED3] flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-[#25211E]">
                Recent Messages
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Latest customer enquiries
              </p>
            </div>

            <Link
              to="/admin/messages"
              className="text-sm font-semibold text-[#806A58] hover:underline"
            >
              View all →
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <p className="p-6 text-sm text-gray-500">
              No messages yet.
            </p>
          ) : (
            recentMessages.map((msg) => (
              <Link
                key={msg._id}
                to={`/admin/messages?open=${msg._id}`}
                className="px-5 py-4 border-b border-[#F0EAE2] last:border-0 flex items-center justify-between gap-3 hover:bg-[#FFFCF8] transition group"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#35251E] group-hover:text-[#806A58]">
                    {msg.name}
                  </p>

                  <p className="text-xs text-gray-500 mt-1 truncate">
                    {msg.subject || msg.message}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {formatDate(msg.createdAt)}
                  </p>
                </div>

                <span
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                    statusStyle[msg.status] ||
                    "bg-gray-100 text-gray-600"
                  }`}
                >
                  {msg.status}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
