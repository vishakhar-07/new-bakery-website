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
  const [viewMode, setViewMode] = useState("cards");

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

      {/* Recent Activity Heading + Cards/Table Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-bold text-[#35251E]">
            Recent Activity
          </h2>
          <p className="text-xs text-[#806A58] mt-1">
            Switch between card and table view
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-[#F5F0EA] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode("cards")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              viewMode === "cards"
                ? "bg-white text-[#4A3024] shadow-sm"
                : "text-[#806A58] hover:bg-white/60"
            }`}
          >
            ▦ Cards
          </button>

          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              viewMode === "table"
                ? "bg-white text-[#4A3024] shadow-sm"
                : "text-[#806A58] hover:bg-white/60"
            }`}
          >
            ☷ Table
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden min-w-0">
          <div className="p-5 border-b border-[#E8DED3] flex justify-between items-center gap-3">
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
              className="text-sm font-semibold text-[#806A58] hover:underline shrink-0"
            >
              View all →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-gray-500">
              No orders yet.
            </p>
          ) : viewMode === "cards" ? (
            <div className="p-4 grid grid-cols-1 gap-3">
              {recentOrders.map((order) => (
                <Link
                  key={order._id}
                  to={`/admin/orders?open=${order._id}`}
                  className="block rounded-xl border border-[#F0EAE2] p-4 hover:bg-[#FFFCF8] hover:border-[#D8C7B6] transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-[#35251E] break-words">
                        {order.customerName || "Customer"}
                      </p>
                      <p className="text-xs text-[#806A58] mt-1">
                        Order #{order.orderNumber || order._id.slice(-6)}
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
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#F0EAE2]">
                    <p className="text-sm text-[#51443B] break-words">
                      {order.items?.length
                        ? order.items
                            .map((item) => item.productName || "Product")
                            .join(", ")
                        : "Order details"}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Order date: {formatDate(order.createdAt)}
                    </p>
                    <p className="text-xs font-semibold text-[#A1846B] mt-3">
                      View order details →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-[#FFFCF8] text-xs uppercase tracking-wide text-[#806A58]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Items</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-t border-[#F0EAE2] hover:bg-[#FFFCF8]"
                    >
                      <td className="px-4 py-3">
                        <Link
                          to={`/admin/orders?open=${order._id}`}
                          className="font-semibold text-[#806A58] hover:underline"
                        >
                          #{order.orderNumber || order._id.slice(-6)}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-[#35251E]">
                        {order.customerName || "Customer"}
                      </td>
                      <td className="px-4 py-3 text-[#51443B] max-w-[180px]">
                        <span className="line-clamp-2">
                          {order.items?.length
                            ? order.items
                                .map((item) => item.productName || "Product")
                                .join(", ")
                            : "Order details"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                            statusStyle[order.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Messages */}
        <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden min-w-0">
          <div className="p-5 border-b border-[#E8DED3] flex justify-between items-center gap-3">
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
              className="text-sm font-semibold text-[#806A58] hover:underline shrink-0"
            >
              View all →
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <p className="p-6 text-sm text-gray-500">
              No messages yet.
            </p>
          ) : viewMode === "cards" ? (
            <div className="p-4 grid grid-cols-1 gap-3">
              {recentMessages.map((msg) => (
                <Link
                  key={msg._id}
                  to={`/admin/messages?open=${msg._id}`}
                  className="block rounded-xl border border-[#F0EAE2] p-4 hover:bg-[#FFFCF8] hover:border-[#D8C7B6] transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-[#35251E] break-words">
                        {msg.name || "Customer"}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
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
                  </div>

                  <p className="text-sm font-semibold text-[#51443B] mt-3 break-words">
                    {msg.subject || "No subject"}
                  </p>
                  <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap break-words">
                    {msg.message || "No message content"}
                  </p>
                  <p className="text-xs font-semibold text-[#A1846B] mt-3">
                    View message →
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="bg-[#FFFCF8] text-xs uppercase tracking-wide text-[#806A58]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Subject / Message</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentMessages.map((msg) => (
                    <tr
                      key={msg._id}
                      className="border-t border-[#F0EAE2] hover:bg-[#FFFCF8]"
                    >
                      <td className="px-4 py-3 text-[#35251E]">
                        <Link
                          to={`/admin/messages?open=${msg._id}`}
                          className="font-semibold hover:text-[#806A58] hover:underline"
                        >
                          {msg.name || "Customer"}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-[#51443B] max-w-[220px]">
                        <span className="line-clamp-2">
                          {msg.subject || msg.message || "No message"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(msg.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                            statusStyle[msg.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {msg.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
