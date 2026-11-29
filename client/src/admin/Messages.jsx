
import { Fragment, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import RecordFilters from "./RecordFilters";
import { isSameLocalDay, inDateRange } from "./dateUtils";

const STATUSES = ["new", "read", "replied"];

const statusStyle = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  read: "bg-amber-50 text-amber-700 border-amber-200",
  replied: "bg-green-50 text-green-700 border-green-200",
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

function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();
  const openMessageId = searchParams.get("open");

  const [filter, setFilter] = useState(
    STATUSES.includes(searchParams.get("status"))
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

  // URL filter update
  useEffect(() => {
    const urlStatus = searchParams.get("status");
    const validStatus = STATUSES.includes(urlStatus) ? urlStatus : "all";
    setFilter(validStatus);
  }, [searchParams]);

  // Fetch messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await api.get("/messages");
        setMessages(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to fetch messages");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  // Update status
  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/messages/${id}/status`, {
        status: newStatus,
      });

      setMessages((prev) =>
        prev.map((m) =>
          m._id === id ? { ...m, status: newStatus } : m
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  // Dashboard selected message auto open
  useEffect(() => {
    if (!openMessageId || messages.length === 0) return;

    const selectedMessage = messages.find(
      (msg) => msg._id === openMessageId
    );

    if (!selectedMessage) return;

    setOpenId(openMessageId);

    if (selectedMessage.status === "new") {
      handleStatusChange(openMessageId, "read");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openMessageId, messages.length]);

  // Open / Close message
  const handleOpen = (msg) => {
    const closing = openId === msg._id;
    setOpenId(closing ? null : msg._id);

    if (!closing && msg.status === "new") {
      handleStatusChange(msg._id, "read");
    }
  };

  // Individual selection
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // Select all visible messages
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

  // Bulk delete
  const handleBulkDelete = async () => {
    if (!isAdmin || selectedIds.length === 0) return;

    if (
      !window.confirm(
        `Delete ${selectedIds.length} selected messages permanently?`
      )
    ) return;

    try {
      const idsToDelete = [...selectedIds];

      const results = await Promise.allSettled(
        idsToDelete.map((id) => api.delete(`/messages/${id}`))
      );

      const deletedIds = idsToDelete.filter(
        (_, index) => results[index].status === "fulfilled"
      );

      setMessages((prev) =>
        prev.filter((msg) => !deletedIds.includes(msg._id))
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
          `${deletedIds.length} messages deleted. ${failedCount} could not be deleted.`
        );
      }
    } catch {
      alert("Failed to delete selected messages");
    }
  };

  // Selected message text
  const getSelectedMessageText = () =>
    messages
      .filter((msg) => selectedIds.includes(msg._id))
      .map(
        (msg) =>
          `Name: ${msg.name}\nPhone: ${msg.phone || "-"}\nEmail: ${
            msg.email || "-"
          }\nSubject: ${msg.subject || "-"}\nMessage: ${msg.message}`
      )
      .join("\n\n--------------------\n\n");

  // WhatsApp share
  const shareWhatsApp = () => {
    if (!selectedIds.length) return;

    const text = encodeURIComponent(getSelectedMessageText());

    window.open(
      `https://wa.me/?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // Native share
  const shareNative = async () => {
    if (!selectedIds.length) return;

    const text = getSelectedMessageText();

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Selected Customer Messages",
          text,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          alert("Unable to share messages.");
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        alert("Messages copied. You can now share them.");
      } catch {
        alert("Unable to copy messages.");
      }
    }
  };

  // Single delete
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    if (!window.confirm("Delete this message permanently?")) return;

    try {
      await api.delete(`/messages/${id}`);

      setMessages((prev) => prev.filter((m) => m._id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));

      if (openId === id) {
        setOpenId(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete message");
    }
  };

  const countOf = (status) =>
    messages.filter((m) => m.status === status).length;

  const todayCount = messages.filter((m) =>
    isSameLocalDay(m.createdAt)
  ).length;

  // Stats card click
  const handleCardClick = (type) => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setView("all");
    setOpenId(null);
    setSelectedIds([]);

    if (type === "today") {
      setFilter("all");
      setView("today");
      setSearchParams({});
      return;
    }

    if (type === "all") {
      setFilter("all");
      setSearchParams({});
    } else {
      setFilter(type);
      setSearchParams({ status: type });
    }
  };

  // Filter messages
  const visible = messages.filter((m) => {
    const matchesView =
      view === "today"
        ? isSameLocalDay(m.createdAt)
        : inDateRange(m.createdAt, dateFrom, dateTo);

    const matchesStatus =
      filter === "all" || m.status === filter;

    const text = search.toLowerCase().trim();

    const matchesSearch =
      !text ||
      m.name?.toLowerCase().includes(text) ||
      m.email?.toLowerCase().includes(text) ||
      m.phone?.includes(text) ||
      m.subject?.toLowerCase().includes(text) ||
      m.message?.toLowerCase().includes(text);

    return matchesView && matchesStatus && matchesSearch;
  });

  const visibleIds = visible.map((msg) => msg._id);

  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  const cards = [
    {
      label: "Total Messages",
      value: messages.length,
      color: "text-[#35251E]",
      type: "all",
    },
    {
      label: "Today's Messages",
      value: todayCount,
      color: "text-[#400000]",
      type: "today",
    },
    {
      label: "Unread (New)",
      value: countOf("new"),
      color: "text-blue-700",
      type: "new",
    },
    {
      label: "Read",
      value: countOf("read"),
      color: "text-amber-700",
      type: "read",
    },
    {
      label: "Replied",
      value: countOf("replied"),
      color: "text-green-700",
      type: "replied",
    },
  ];

  if (loading) {
    return <p className="text-[#806A58]">Loading messages...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[3px] uppercase text-[#A1846B] mb-2">
          Sweet Oven / Inbox
        </p>

        <h1 className="text-3xl md:text-4xl font-bold text-[#35251E]">
          Messages
        </h1>

        <p className="text-sm text-[#806A58] mt-2">
          Messages and enquiries sent by customers from the Contact page.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => handleCardClick(card.type)}
            className={`text-left bg-white rounded-2xl border p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${
              (card.type === "today" && view === "today") ||
              (card.type !== "today" &&
                view === "all" &&
                filter === card.type)
                ? "border-[#806A58] ring-2 ring-[#806A58]/20"
                : "border-[#E8DED3]"
            }`}
          >
            <p className="text-sm text-[#806A58]">{card.label}</p>

            <h2 className={`text-3xl font-bold mt-2 ${card.color}`}>
              {card.value}
            </h2>

            <p className="text-xs text-[#A1846B] mt-2">
              Click to view
            </p>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden">

        {/* Filters */}
        <div className="p-5 border-b border-[#E8DED3] space-y-4">
          <RecordFilters
            view={view}
            setView={setView}
            totalCount={messages.length}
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
                    setSelectedIds([]);
                    setSearchParams(
                      s === "all" ? {} : { status: s }
                    );
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition ${
                    filter === s
                      ? "bg-[#5A4A3E] text-white"
                      : "bg-[#F7F3ED] text-[#806A58] hover:bg-[#E8DED3]"
                  }`}
                >
                  {s === "new" ? "unread" : s}
                </button>
              ))}
            </div>

            {/* Search */}
            <input
              type="text"
              placeholder="Search name, email, phone, subject, message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-[#E8DED3] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#806A58] w-full lg:w-96"
            />
          </div>

          <p className="text-sm text-[#806A58]">
            Showing {visible.length} of {messages.length} messages 

            <div className="flex items-center justify-between gap-3 flex-wrap mt-4">
  <p className="text-sm text-[#806A58]">Choose View:</p>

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
                {selectedIds.length} message(s) selected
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



{/* Cards View */}
{viewMode === "cards" && (
  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 p-4">
    {visible.length === 0 ? (
      <div className="col-span-full text-center py-12 text-gray-500">
        No messages found.
      </div>
    ) : (
      visible.map((msg) => (
        <div
          key={msg._id}
          className="bg-white border border-[#E8DED3] rounded-2xl p-4 shadow-sm"
        >
          <div className="flex justify-between items-start gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <input
                type="checkbox"
                checked={selectedIds.includes(msg._id)}
                onChange={() => toggleSelect(msg._id)}
                className="w-4 h-4 mt-1 accent-[#5A4A3E]"
              />

              <div className="min-w-0">
                <h3 className="font-bold text-[#35251E] break-words">
                  {msg.name}
                </h3>
                <p className="text-sm text-gray-500 break-all">
                  {msg.phone || "-"}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDate(msg.createdAt)} {formatTime(msg.createdAt)}
                </p>
              </div>
            </div>

            <span
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold capitalize border ${
                statusStyle[msg.status] || ""
              }`}
            >
              {msg.status}
            </span>
          </div>

          <div className="mt-4">
            <p className="font-semibold text-sm text-[#49372D]">
              {msg.subject || "No Subject"}
            </p>
            <p className="text-sm text-gray-600 mt-2 whitespace-pre-line break-words">
              {msg.message}
            </p>
          </div>

          <div className="mt-4">
            <label className="text-xs text-gray-500 block mb-1">
              Update Status
            </label>
            <select
              value={msg.status}
              onChange={(e) =>
                handleStatusChange(msg._id, e.target.value)
              }
              className={`border px-3 py-2 rounded-lg text-sm capitalize outline-none ${
                statusStyle[msg.status] || ""
              }`}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {openId === msg._id && (
            <div className="mt-4 p-4 bg-[#FBF8F4] rounded-xl space-y-2 text-sm">
              <p><b>Name:</b> {msg.name}</p>
              <p><b>Phone:</b> {msg.phone || "-"}</p>
              <p className="break-all"><b>Email:</b> {msg.email || "-"}</p>
              <p><b>Subject:</b> {msg.subject || "-"}</p>
              <p><b>Received:</b> {formatDate(msg.createdAt)}, {formatTime(msg.createdAt)}</p>
              <div className="pt-2 border-t border-[#E8DED3]">
                <b>Full Message:</b>
                <p className="mt-2 whitespace-pre-line break-words">
                  {msg.message}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-[#F0EAE2]">
            <button
              onClick={() => handleOpen(msg)}
              className="text-blue-600 text-sm font-semibold"
            >
              {openId === msg._id ? "Close Details" : "Read Details"}
            </button>

            {msg.phone && (
              <a
                href={`tel:${msg.phone}`}
                className="text-[#5A4A3E] text-sm font-semibold"
              >
                Call
              </a>
            )}

            {msg.email && (
              <a
                href={`mailto:${msg.email}`}
                className="text-[#5A4A3E] text-sm font-semibold"
              >
                Email
              </a>
            )}

            {msg.status !== "replied" && (
              <button
                onClick={() => handleStatusChange(msg._id, "replied")}
                className="text-green-600 text-sm font-semibold"
              >
                Mark Replied
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => handleDelete(msg._id)}
                className="text-red-600 text-sm font-semibold"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      ))
    )}
  </div>
)}


        {/* Table */}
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
                    aria-label="Select all visible messages"
                    className="w-4 h-4 accent-[#5A4A3E] cursor-pointer"
                  />
                </th>
                <th className="px-6 py-4">From</th>
                <th className="px-6 py-4">Subject / Message</th>
                <th className="px-6 py-4">Received</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-12 text-gray-500"
                  >
                    {view === "today"
                      ? "No messages received today."
                      : "No messages found."}
                  </td>
                </tr>
              ) : (
                visible.map((msg) => (
                  <Fragment key={msg._id}>
                    <tr className="border-t border-[#F0EAE2] hover:bg-[#FFFCF8] transition">
                      {/* Checkbox */}
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(msg._id)}
                          onChange={() => toggleSelect(msg._id)}
                          aria-label={`Select message from ${msg.name}`}
                          className="w-4 h-4 accent-[#5A4A3E] cursor-pointer"
                        />
                      </td>

                      {/* Customer */}
                      <td className="px-6 py-4">
                        <p
                          className={`text-[#35251E] ${
                            msg.status === "new"
                              ? "font-bold"
                              : "font-semibold"
                          }`}
                        >
                          {msg.name}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {msg.phone}
                        </p>
                      </td>

                      {/* Subject */}
                      <td className="px-6 py-4 text-sm text-[#49372D] max-w-xs">
                        {msg.subject && (
                          <p className="font-semibold truncate">
                            {msg.subject}
                          </p>
                        )}

                        <p className="truncate text-gray-600">
                          {msg.message}
                        </p>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-sm">
                        <p className="text-[#35251E]">
                          {formatDate(msg.createdAt)}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {formatTime(msg.createdAt)}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <select
                          value={msg.status}
                          onChange={(e) =>
                            handleStatusChange(msg._id, e.target.value)
                          }
                          className={`border px-3 py-1.5 rounded-full text-xs font-semibold capitalize outline-none cursor-pointer ${
                            statusStyle[msg.status] || ""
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
                            onClick={() => handleOpen(msg)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            {openId === msg._id ? "Close" : "Read"}
                          </button>

                          {isAdmin && (
                            <button
                              onClick={() => handleDelete(msg._id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {/* Expanded Details */}
                    {openId === msg._id && (
                      <tr className="bg-[#FBF8F4]">
                        <td colSpan="6" className="px-6 py-6">
                          <div className="bg-white rounded-xl border border-[#E8DED3] p-5 max-w-3xl">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#A1846B] mb-3">
                              {msg.subject || "Message"}
                            </p>

                            <p className="text-[#35251E] whitespace-pre-line leading-relaxed">
                              {msg.message}
                            </p>

                            <div className="mt-5 pt-4 border-t border-[#F0EAE2] flex flex-wrap gap-x-8 gap-y-2 text-sm text-gray-600">
                              <p>
                                <span className="text-gray-400">Name: </span>
                                {msg.name}
                              </p>

                              <p>
                                <span className="text-gray-400">Phone: </span>
                                {msg.phone}
                              </p>

                              {msg.email && (
                                <p>
                                  <span className="text-gray-400">Email: </span>
                                  {msg.email}
                                </p>
                              )}

                              <p>
                                <span className="text-gray-400">Received: </span>
                                {formatDate(msg.createdAt)},{" "}
                                {formatTime(msg.createdAt)}
                              </p>
                            </div>

                            {/* Customer Actions */}
                            <div className="flex flex-wrap gap-3 mt-5">
                              {msg.phone && (
                                <a
                                  href={`tel:${msg.phone}`}
                                  className="bg-[#5A4A3E] hover:bg-[#400000] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
                                >
                                  Call Customer
                                </a>
                              )}

                              {msg.email && (
                                <a
                                  href={`mailto:${msg.email}`}
                                  className="border border-[#5A4A3E] text-[#5A4A3E] px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#F7F3ED] transition"
                                >
                                  Send Email
                                </a>
                              )}

                              {msg.status !== "replied" && (
                                <button
                                  onClick={() =>
                                    handleStatusChange(msg._id, "replied")
                                  }
                                  className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
                                >
                                  Mark as Replied
                                </button>
                              )}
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

export default Messages;
