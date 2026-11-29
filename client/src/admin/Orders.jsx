
import { Fragment, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import RecordFilters from "./RecordFilters";
import { isSameLocalDay, inDateRange } from "./dateUtils";

const STATUSES = ["new", "confirmed", "preparing", "delivered", "cancelled"];

const FILTERS = [...STATUSES, "processing"];

const statusStyle = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  confirmed: "bg-amber-50 text-amber-700 border-amber-200",
  preparing: "bg-purple-50 text-purple-700 border-purple-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-600 border-red-200",
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

const formatTime = (date) =>
  date
    ? new Date(date).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();
  const openOrderId = searchParams.get("open");

  const [filter, setFilter] = useState(
    FILTERS.includes(searchParams.get("status"))
      ? searchParams.get("status")
      : "all"
  );

  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);
  const [view, setView] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState("cards");

  const user = JSON.parse(localStorage.getItem("adminUser") || "{}");
  const isAdmin = user.role === "admin";

  // URL status filter update
  useEffect(() => {
    const urlStatus = searchParams.get("status");
    const validStatus = FILTERS.includes(urlStatus) ? urlStatus : "all";

    setFilter(validStatus);
  }, [searchParams]);

  // Fetch orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders");
        setOrders(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Dashboard se selected order automatically open
  useEffect(() => {
    if (!openOrderId || orders.length === 0) return;

    const selectedOrder = orders.find(
      (order) => order._id === openOrderId
    );

    if (selectedOrder) {
      setOpenId(openOrderId);
    }
  }, [openOrderId, orders.length]);

  // Update order status
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, {
        status: newStatus,
      });

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  // Summary card click handler
  const handleCardClick = (key) => {
    setView(key === "today" ? "today" : "all");
    setDateFrom("");
    setDateTo("");

    const nextFilter =
      key === "today" || key === "all" ? "all" : key;

    setFilter(nextFilter);

    setSearchParams(
      nextFilter === "all" ? {} : { status: nextFilter }
    );
  };

  // Individual selection
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // Select all visible orders
  const toggleSelectAll = (visibleIds) => {
    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedIds.includes(id));

    setSelectedIds((prev) =>
      allSelected
        ? prev.filter((id) => !visibleIds.includes(id))
        : [...new Set([...prev, ...visibleIds])]
    );
  };

  // Single delete
  const handleDelete = async (orderId) => {
    if (!isAdmin) return;

    if (!window.confirm("Delete this order permanently?")) return;

    try {
      await api.delete(`/orders/${orderId}`);

      setOrders((prev) =>
        prev.filter((order) => order._id !== orderId)
      );

      setSelectedIds((prev) =>
        prev.filter((id) => id !== orderId)
      );

      if (openId === orderId) {
        setOpenId(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete order");
    }
  };

  // Bulk delete
  const handleBulkDelete = async () => {
    if (!isAdmin || selectedIds.length === 0) return;

    if (
      !window.confirm(
        `Delete ${selectedIds.length} selected orders permanently?`
      )
    ) {
      return;
    }

    const idsToDelete = [...selectedIds];

    const results = await Promise.allSettled(
      idsToDelete.map((id) => api.delete(`/orders/${id}`))
    );

    const deletedIds = idsToDelete.filter(
      (_, index) => results[index].status === "fulfilled"
    );

    setOrders((prev) =>
      prev.filter((order) => !deletedIds.includes(order._id))
    );

    setSelectedIds((prev) =>
      prev.filter((id) => !deletedIds.includes(id))
    );

    if (deletedIds.includes(openId)) {
      setOpenId(null);
    }

    const failedCount = idsToDelete.length - deletedIds.length;

    if (failedCount > 0) {
      alert(
        `${deletedIds.length} orders deleted. ${failedCount} could not be deleted.`
      );
    }
  };

  // Prepare selected order details for sharing
  const getSelectedOrderText = () =>
    orders
      .filter((order) => selectedIds.includes(order._id))
      .map((order) => {
        const items = order.items
          ?.map(
            (item) =>
              `${item.productName} x ${item.quantity}${
                item.size ? ` | Size: ${item.size}` : ""
              }${item.flavour ? ` | Flavour: ${item.flavour}` : ""}${
                item.messageOnCake
                  ? ` | Cake message: ${item.messageOnCake}`
                  : ""
              }${item.customDetails ? ` | Custom: ${item.customDetails}` : ""}`
          )
          .join("\n");

        return `Order #${order.orderNumber}
Customer: ${order.customerName}
Phone: ${order.phone}
Email: ${order.email || "-"}
Address: ${order.address || "-"}
Delivery Date: ${formatDate(order.deliveryDate)}
Delivery Time: ${order.deliveryTimeSlot || "-"}
Status: ${order.status}

Items:
${items || "-"}`;
      })
      .join("\n\n-------------------------\n\n");

  // WhatsApp share
  const shareWhatsApp = () => {
    if (!selectedIds.length) return;

    const text = encodeURIComponent(getSelectedOrderText());

    window.open(
      `https://wa.me/?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // Native share
  const shareNative = async () => {
    if (!selectedIds.length) return;

    const text = getSelectedOrderText();

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Selected Customer Orders",
          text,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          alert("Unable to share orders.");
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        alert("Orders copied. You can now share them.");
      } catch {
        alert("Unable to copy orders.");
      }
    }
  };

  // Counts
  const countOf = (status) =>
    orders.filter((order) => order.status === status).length;

  const todayCount = orders.filter((order) =>
    isSameLocalDay(order.createdAt)
  ).length;

  // Filter orders
  const visibleOrders = orders.filter((order) => {
    const matchesView =
      view === "today"
        ? isSameLocalDay(order.createdAt)
        : inDateRange(order.createdAt, dateFrom, dateTo);

    const matchesStatus =
      filter === "all"
        ? true
        : filter === "processing"
          ? ["confirmed", "preparing"].includes(order.status)
          : order.status === filter;

    const text = search.toLowerCase().trim();

    const matchesSearch =
      !text ||
      String(order.orderNumber).includes(text) ||
      order.customerName?.toLowerCase().includes(text) ||
      order.phone?.includes(text) ||
      order.email?.toLowerCase().includes(text) ||
      order.status?.toLowerCase().includes(text) ||
      order.items?.some((item) =>
        item.productName?.toLowerCase().includes(text)
      );

    return matchesView && matchesStatus && matchesSearch;
  });

  const visibleIds = visibleOrders.map((order) => order._id);

  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  // Stats cards
  const cards = [
    {
      label: "Total Orders",
      value: orders.length,
      key: "all",
      color: "text-[#35251E]",
    },
    {
      label: "Today's Orders",
      value: todayCount,
      key: "today",
      color: "text-[#400000]",
    },
    {
      label: "Pending (New)",
      value: countOf("new"),
      key: "new",
      color: "text-blue-700",
    },
    {
      label: "Processing",
      value: countOf("confirmed") + countOf("preparing"),
      key: "processing",
      color: "text-purple-700",
    },
    {
      label: "Completed",
      value: countOf("delivered"),
      key: "delivered",
      color: "text-green-700",
    },
    {
      label: "Cancelled",
      value: countOf("cancelled"),
      key: "cancelled",
      color: "text-red-600",
    },
  ];

  if (loading) {
    return <p className="text-[#806A58]">Loading orders...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[3px] uppercase text-[#A1846B] mb-2">
          Sweet Oven / Sales
        </p>

        <h1 className="text-3xl md:text-4xl font-bold text-[#35251E]">
          Orders
        </h1>

        <p className="text-sm text-[#806A58] mt-2">
          View customer orders, check details and update their status.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {cards.map((card) => {
          const isActive =
            card.key === "today"
              ? view === "today" && filter === "all"
              : view !== "today" && filter === card.key;

          return (
            <button
              key={card.label}
              type="button"
              onClick={() => handleCardClick(card.key)}
              aria-pressed={isActive}
              className={`text-left bg-white rounded-2xl border p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer ${
                isActive
                  ? "border-[#806A58] ring-2 ring-[#806A58]/20 bg-[#FBF8F4]"
                  : "border-[#E8DED3] hover:border-[#C5AD98]"
              }`}
            >
              <p className="text-sm text-[#806A58]">{card.label}</p>

              <h2 className={`text-3xl font-bold mt-2 ${card.color}`}>
                {card.value}
              </h2>

              <p className="text-xs text-[#A1846B] mt-2">
                Click to view orders
              </p>
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden">

        {/* Filters */}
        <div className="p-5 border-b border-[#E8DED3] space-y-4">
          <RecordFilters
            view={view}
            setView={setView}
            totalCount={orders.length}
            todayCount={todayCount}
            dateFrom={dateFrom}
            dateTo={dateTo}
            setDateFrom={setDateFrom}
            setDateTo={setDateTo}
          />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2">
              {["all", ...STATUSES].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setFilter(s);
                    setView("all");
                    setDateFrom("");
                    setDateTo("");
                    setSearchParams(
                      s === "all" ? {} : { status: s }
                    );
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition ${
                    filter === s && view === "all"
                      ? "bg-[#5A4A3E] text-white"
                      : "bg-[#F7F3ED] text-[#806A58] hover:bg-[#E8DED3]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Search */}
            <input
              type="text"
              placeholder="Search order no., name, phone, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-[#E8DED3] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#806A58] w-full lg:w-80"
            />
          </div>

          <p className="text-sm text-[#806A58]">
            Showing {visibleOrders.length} of {orders.length} orders

            <div className="flex items-center justify-between gap-3 flex-wrap mt-4">
  <p className="text-sm text-[#806A58]">
    Choose View:
  </p>

  <div className="flex gap-2">
    <button
      type="button"
      onClick={() => setViewMode("cards")}
      className={`px-4 py-2 rounded-lg text-sm font-semibold ${
        viewMode === "cards"
          ? "bg-[#5A4A3E] text-white"
          : "bg-[#F7F3ED] text-[#806A58]"
      }`}
    >
      Cards
    </button>

    <button
      type="button"
      onClick={() => setViewMode("table")}
      className={`px-4 py-2 rounded-lg text-sm font-semibold ${
        viewMode === "table"
          ? "bg-[#5A4A3E] text-white"
          : "bg-[#F7F3ED] text-[#806A58]"
      }`}
    >
      Table
    </button>
  </div>
</div>
          </p>
        </div>

        {/* Bulk Action Toolbar */}
        {selectedIds.length > 0 && (
          <div className="p-4 bg-[#FBF8F4] border-b border-[#E8DED3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#35251E]">
                {selectedIds.length} order(s) selected
              </p>

              <button
                onClick={() => setSelectedIds([])}
                className="text-xs text-[#806A58] underline mt-1"
              >
                Clear selection
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={shareWhatsApp}
                className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700"
              >
                Share WhatsApp
              </button>

              <button
                onClick={shareNative}
                className="px-4 py-2 rounded-lg bg-[#5A4A3E] text-white text-sm font-semibold hover:bg-[#400000]"
              >
                Share
              </button>

              {isAdmin && (
                <button
                  onClick={handleBulkDelete}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
                >
                  Delete Selected
                </button>
              )}
            </div>
          </div>
        )}

        {/* Table */}


        {/* Cards View */}
        {viewMode === "cards" && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 p-4">
            {visibleOrders.length === 0 ? (
              <p className="text-center py-10 text-gray-500">
                No orders found.
              </p>
            ) : (
              visibleOrders.map((order) => (
                <div
                  key={order._id}
                  className="border border-[#E8DED3] rounded-2xl p-4 bg-white shadow-sm space-y-3"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex gap-2 items-start">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(order._id)}
                        onChange={() => toggleSelect(order._id)}
                        className="mt-1 accent-[#5A4A3E]"
                      />

                      <div>
                        <h3 className="font-bold text-[#35251E]">
                          Order #{order.orderNumber}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDate(order.createdAt)} · {formatTime(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      className={`border px-2 py-1.5 rounded-full text-xs font-semibold capitalize max-w-[125px] ${statusStyle[order.status] || ""}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="border-t border-[#F0EAE2] pt-3 space-y-2 text-sm">
                    <p>
                      <span className="text-gray-500">Customer: </span>
                      <b>{order.customerName}</b>
                    </p>
                    <p>
                      <span className="text-gray-500">Phone: </span>
                      {order.phone}
                    </p>
                    <p>
                      <span className="text-gray-500">Items: </span>
                      {order.items?.map((item) => item.productName).join(", ") || "-"}
                    </p>
                    <p>
                      <span className="text-gray-500">Delivery: </span>
                      {formatDate(order.deliveryDate)} · {order.deliveryTimeSlot || "-"}
                    </p>
                  </div>

                  <div className="flex gap-4 border-t border-[#F0EAE2] pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenId(openId === order._id ? null : order._id)
                      }
                      className="text-sm font-semibold text-blue-600"
                    >
                      {openId === order._id ? "Hide Details" : "View Details"}
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDelete(order._id)}
                        className="text-sm font-semibold text-red-600"
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  {openId === order._id && (
                    <div className="border-t border-[#E8DED3] pt-3 space-y-4 text-sm">
                      <div>
                        <h4 className="font-bold text-[#A1846B] mb-2">
                          Customer & Delivery
                        </h4>
                        <div className="bg-[#FBF8F4] rounded-xl p-3 space-y-2 break-words">
                          <p><b>Name:</b> {order.customerName}</p>
                          <p><b>Phone:</b> {order.phone}</p>
                          <p><b>Email:</b> {order.email || "-"}</p>
                          <p><b>Address:</b> {order.address || "-"}</p>
                          <p>
                            <b>Delivery:</b> {formatDate(order.deliveryDate)}{" "}
                            {order.deliveryTimeSlot || ""}
                          </p>
                          <p>
                            <b>Ordered:</b> {formatDate(order.createdAt)}{" "}
                            {formatTime(order.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-[#A1846B] mb-2">
                          Ordered Items ({order.items?.length || 0})
                        </h4>

                        <div className="space-y-2">
                          {order.items?.map((item, index) => (
                            <div
                              key={index}
                              className="bg-[#FBF8F4] rounded-xl p-3 space-y-2"
                            >
                              <div className="flex justify-between gap-2">
                                <b>{item.productName}</b>
                                <b>× {item.quantity}</b>
                              </div>

                              {item.size && <p>Size: {item.size}</p>}
                              {item.flavour && <p>Flavour: {item.flavour}</p>}

                              {item.messageOnCake && (
                                <p className="break-words">
                                  <b>Message on cake:</b> {item.messageOnCake}
                                </p>
                              )}

                              {item.customDetails && (
                                <p className="break-words">
                                  <b>Custom details:</b> {item.customDetails}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

       {/* Table View */}
{viewMode === "table" && (
  <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[950px]">
            <thead className="bg-[#FBF8F4] text-xs uppercase tracking-wider text-[#806A58]">
              <tr>
                <th className="px-6 py-4">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={() => toggleSelectAll(visibleIds)}
                    disabled={visibleIds.length === 0}
                    aria-label="Select all visible orders"
                    className="w-4 h-4 accent-[#5A4A3E] cursor-pointer"
                  />
                </th>

                <th className="px-6 py-4">Order</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Delivery</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {visibleOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-gray-500">
                    {view === "today"
                      ? "No orders received today."
                      : "No orders found."}
                  </td>
                </tr>
              ) : (
                visibleOrders.map((order) => (
                  <Fragment key={order._id}>
                    <tr className="border-t border-[#F0EAE2] hover:bg-[#FFFCF8] transition">

                      {/* Checkbox */}
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(order._id)}
                          onChange={() => toggleSelect(order._id)}
                          aria-label={`Select order ${order.orderNumber}`}
                          className="w-4 h-4 accent-[#5A4A3E] cursor-pointer"
                        />
                      </td>

                      {/* Order */}
                      <td className="px-6 py-4">
                        <p className="font-bold text-[#35251E]">
                          #{order.orderNumber}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {formatDate(order.createdAt)} ·{" "}
                          {formatTime(order.createdAt)}
                        </p>
                      </td>

                      {/* Customer */}
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#35251E]">
                          {order.customerName}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {order.phone}
                        </p>
                      </td>

                      {/* Items */}
                      <td className="px-6 py-4 text-sm text-[#49372D]">
                        {order.items?.[0]?.productName}

                        {order.items?.length > 1 &&
                          ` +${order.items.length - 1} more`}
                      </td>

                      {/* Delivery */}
                      <td className="px-6 py-4 text-sm">
                        <p className="text-[#35251E]">
                          {formatDate(order.deliveryDate)}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {order.deliveryTimeSlot || "-"}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                          className={`border px-3 py-1.5 rounded-full text-xs font-semibold capitalize outline-none cursor-pointer ${
                            statusStyle[order.status] || ""
                          }`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4 text-sm font-semibold">
                          <button
                            onClick={() =>
                              setOpenId(
                                openId === order._id ? null : order._id
                              )
                            }
                            className="text-blue-600 hover:text-blue-800"
                          >
                            {openId === order._id ? "Hide" : "View Details"}
                          </button>

                          {isAdmin && (
                            <button
                              onClick={() => handleDelete(order._id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {/* Expanded Order Details */}
                    {openId === order._id && (
                      <tr className="bg-[#FBF8F4]">
                        <td colSpan="7" className="px-6 py-6">
                          <div className="grid md:grid-cols-2 gap-8">

                            {/* Customer & Delivery */}
                            <div>
                              <h3 className="text-sm font-bold uppercase tracking-wider text-[#A1846B] mb-3">
                                Customer & Delivery
                              </h3>

                              <div className="bg-white rounded-xl border border-[#E8DED3] p-4 text-sm space-y-2">
                                <p>
                                  <span className="text-gray-500">Name: </span>
                                  {order.customerName}
                                </p>

                                <p>
                                  <span className="text-gray-500">Phone: </span>
                                  {order.phone}
                                </p>

                                {order.email && (
                                  <p>
                                    <span className="text-gray-500">Email: </span>
                                    {order.email}
                                  </p>
                                )}

                                <p>
                                  <span className="text-gray-500">Address: </span>
                                  {order.address}
                                </p>

                                <p>
                                  <span className="text-gray-500">Delivery: </span>
                                  {formatDate(order.deliveryDate)}{" "}
                                  {order.deliveryTimeSlot &&
                                    `(${order.deliveryTimeSlot})`}
                                </p>

                                <p>
                                  <span className="text-gray-500">Ordered on: </span>
                                  {formatDate(order.createdAt)},{" "}
                                  {formatTime(order.createdAt)}
                                </p>
                              </div>
                            </div>

                            {/* Ordered Items */}
                            <div>
                              <h3 className="text-sm font-bold uppercase tracking-wider text-[#A1846B] mb-3">
                                Ordered Items ({order.items?.length || 0})
                              </h3>

                              <div className="space-y-3">
                                {order.items?.map((item, index) => (
                                  <div
                                    key={index}
                                    className="bg-white rounded-xl border border-[#E8DED3] p-4 text-sm"
                                  >
                                    <div className="flex justify-between gap-3">
                                      <p className="font-semibold text-[#35251E]">
                                        {item.productName}
                                      </p>

                                      <p className="font-semibold text-[#806A58]">
                                        × {item.quantity}
                                      </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2 mt-2">
                                      {item.size && (
                                        <span className="bg-[#F7F3ED] text-[#806A58] px-2.5 py-1 rounded-md text-xs">
                                          Size: {item.size}
                                        </span>
                                      )}

                                      {item.flavour && (
                                        <span className="bg-[#F7F3ED] text-[#806A58] px-2.5 py-1 rounded-md text-xs">
                                          Flavour: {item.flavour}
                                        </span>
                                      )}
                                    </div>

                                    {item.messageOnCake && (
                                      <p className="mt-3 text-gray-600">
                                        <span className="font-medium">
                                          Message on cake:
                                        </span>{" "}
                                        "{item.messageOnCake}"
                                      </p>
                                    )}

                                    {item.customDetails && (
                                      <p className="mt-2 text-gray-600">
                                        <span className="font-medium">
                                          Custom details:
                                        </span>{" "}
                                        {item.customDetails}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))
              )}
            </tbody>
          </table>
  </div>
)}
      </div>
      
    </div>
  );
}

export default Orders;
