
import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import api from "../api";
import { slugify } from "../utils/slugify";
import { SITE_URL } from "../config/site";

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

const initialFormData = {
  title: "",
  slug: "",
  coverImage: "",
  excerpt: "",
  content: "",
  author: "Admin",
  metaTitle: "",
  metaDescription: "",
  isPublished: true,
};

// Sortable Blog Row
function SortableBlogRow({
  blog,
  index,
  selectedIds,
  toggleSelect,
  setPreviewBlog,
  handleEdit,
  handlePublishToggle,
  handleDelete,
  sortingEnabled,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: blog._id,
    disabled: !sortingEnabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: "relative",
    zIndex: isDragging ? 10 : 1,
    backgroundColor: isDragging ? "#FFFCF8" : undefined,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`border-t border-[#F0EAE2] hover:bg-[#FFFCF8] ${
        selectedIds.includes(blog._id) ? "bg-[#FBF8F4]" : ""
      }`}
    >
      <td className="px-5 py-4">
        <input
          type="checkbox"
          checked={selectedIds.includes(blog._id)}
          onChange={() => toggleSelect(blog._id)}
          className="w-4 h-4 accent-[#806A58] cursor-pointer"
          aria-label={`Select ${blog.title}`}
        />
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            disabled={!sortingEnabled}
            title="Drag to change blog order"
            aria-label={`Drag to reorder ${blog.title}`}
            className="cursor-grab active:cursor-grabbing touch-none select-none text-2xl font-bold text-[#A1846B] hover:text-[#400000] px-2 py-2 rounded-lg hover:bg-[#F7F2EC] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ⠿
          </button>

          <span className="w-7 text-sm font-bold text-[#806A58]">
            {index + 1}.
          </span>

          {blog.coverImage ? (
            <img
              src={blog.coverImage}
              alt={blog.title}
              className="w-16 h-12 rounded-lg object-cover bg-[#F2EDE5]"
            />
          ) : (
            <div className="w-16 h-12 rounded-lg bg-[#F2EDE5] flex items-center justify-center text-[#806A58] text-xs">
              No Image
            </div>
          )}

          <div>
            <p className="font-semibold text-[#35251E]">
              {blog.title}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              by {blog.author || "Admin"}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4 text-sm text-gray-500">
        {formatDate(blog.createdAt)}
      </td>

      <td className="px-5 py-4">
        <span
          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
            blog.isPublished
              ? "bg-green-50 text-green-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {blog.isPublished ? "Published" : "Draft"}
        </span>
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-4 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setPreviewBlog(blog)}
            className="text-[#806A58] hover:text-[#35251E]"
          >
            Preview
          </button>

          <button
            type="button"
            onClick={() => handleEdit(blog)}
            className="text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() => handlePublishToggle(blog)}
            className="text-orange-600 hover:text-orange-800"
          >
            {blog.isPublished ? "Unpublish" : "Publish"}
          </button>

          <button
            type="button"
            onClick={() => handleDelete(blog._id)}
            className="text-red-600 hover:text-red-800"
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState("cards");
  const [previewBlog, setPreviewBlog] = useState(null);
  const [slugEdited, setSlugEdited] = useState(false);

  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  // Drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch blogs
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await api.get("/blogs/admin/all");
        setBlogs(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to fetch blogs"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Add blog
  const handleAdd = () => {
    setFormData(initialFormData);
    setSlugEdited(false);
    setEditingId(null);
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Edit blog
  const handleEdit = (blog) => {
    setFormData({
      title: blog.title || "",
      slug: blog.slug || "",
      coverImage: blog.coverImage || "",
      excerpt: blog.excerpt || "",
      content: blog.content || "",
      author: blog.author || "Admin",
      isPublished: blog.isPublished,
      metaTitle: blog.metaTitle || "",
      metaDescription: blog.metaDescription || "",
    });

    setSlugEdited(true);
    setEditingId(blog._id);
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cancel form
  const handleCancel = () => {
    setFormData(initialFormData);
    setSlugEdited(false);
    setEditingId(null);
    setShowForm(false);
  };

  // Title change
  const handleTitleChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      title: value,
      slug: slugEdited ? prev.slug : slugify(value),
    }));
  };

  // Save blog
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let response;

      if (editingId) {
        response = await api.put(`/blogs/${editingId}`, formData);

        setBlogs((prev) =>
          prev.map((blog) =>
            blog._id === editingId ? response.data : blog
          )
        );

        alert("Blog updated successfully!");
      } else {
        response = await api.post("/blogs", formData);

        setBlogs((prev) => [...prev, response.data]);

        alert("Blog added successfully!");
      }

      setOrderDirty(false);
      handleCancel();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to save blog"
      );
    }
  };

  // Publish / Unpublish
  const handlePublishToggle = async (blog) => {
    try {
      const response = await api.put(`/blogs/${blog._id}`, {
        isPublished: !blog.isPublished,
      });

      setBlogs((prev) =>
        prev.map((item) =>
          item._id === blog._id ? response.data : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to update blog"
      );
    }
  };

  // Delete blog
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this blog permanently?")) return;

    try {
      await api.delete(`/blogs/${id}`);

      setBlogs((prev) => prev.filter((blog) => blog._id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setOrderDirty(false);

      if (previewBlog?._id === id) {
        setPreviewBlog(null);
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to delete blog"
      );
    }
  };

  // Drag and drop
  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;

    setBlogs((prev) => {
      const oldIndex = prev.findIndex(
        (blog) => blog._id === active.id
      );

      const newIndex = prev.findIndex(
        (blog) => blog._id === over.id
      );

      if (oldIndex === -1 || newIndex === -1) {
        return prev;
      }

      return arrayMove(prev, oldIndex, newIndex);
    });

    setOrderDirty(true);
  };

  // Save order in MongoDB
  const handleSaveOrder = async () => {
    try {
      setSavingOrder(true);

      const response = await api.put("/blogs/admin/reorder", {
        blogIds: blogs.map((blog) => blog._id),
      });

      setBlogs(response.data.blogs);
      setOrderDirty(false);

      alert("Blog order saved successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to save blog order"
      );
    } finally {
      setSavingOrder(false);
    }
  };

  // Search and status filter
  const visibleBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const query = search.toLowerCase().trim();

      const matchesSearch = [
        blog.title,
        blog.author,
        blog.excerpt,
      ].some((value) =>
        (value || "").toLowerCase().includes(query)
      );

      const matchesFilter =
        filter === "all" ||
        (filter === "published" && blog.isPublished) ||
        (filter === "draft" && !blog.isPublished);

      return matchesSearch && matchesFilter;
    });
  }, [blogs, search, filter]);

  const publishedCount = blogs.filter(
    (blog) => blog.isPublished
  ).length;

  const draftCount = blogs.length - publishedCount;

  const statCards = [
    {
      label: "Total Blogs",
      value: blogs.length,
      description: "All blog posts",
      key: "all",
      valueColor: "text-[#35251E]",
    },
    {
      label: "Published",
      value: publishedCount,
      description: "Visible on your website",
      key: "published",
      valueColor: "text-green-700",
    },
    {
      label: "Drafts",
      value: draftCount,
      description: "Not published yet",
      key: "draft",
      valueColor: "text-amber-700",
    },
  ];

  // Selection
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const visibleIds = visibleBlogs.map((blog) => blog._id);

  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    } else {
      setSelectedIds((prev) => [
        ...new Set([...prev, ...visibleIds]),
      ]);
    }
  };

  const clearSelection = () => setSelectedIds([]);

  // Bulk delete
  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedIds.length} selected blogs permanently?`
    );

    if (!confirmed) return;

    const results = await Promise.allSettled(
      selectedIds.map((id) => api.delete(`/blogs/${id}`))
    );

    const deletedIds = selectedIds.filter(
      (_, index) => results[index].status === "fulfilled"
    );

    const failedCount = results.length - deletedIds.length;

    setBlogs((prev) =>
      prev.filter((blog) => !deletedIds.includes(blog._id))
    );

    setSelectedIds((prev) =>
      prev.filter((id) => !deletedIds.includes(id))
    );

    setOrderDirty(false);

    if (previewBlog && deletedIds.includes(previewBlog._id)) {
      setPreviewBlog(null);
    }

    if (failedCount === 0) {
      alert(`${deletedIds.length} blogs deleted successfully!`);
    } else {
      alert(
        `${deletedIds.length} blogs deleted. ${failedCount} could not be deleted.`
      );
    }
  };

  // Share selected blogs
  const handleShare = async () => {
    const selectedBlogs = blogs.filter((blog) =>
      selectedIds.includes(blog._id)
    );

    if (!selectedBlogs.length) return;

    const shareText = selectedBlogs
      .map(
        (blog, index) =>
          `${index + 1}. ${blog.title}\nAuthor: ${
            blog.author || "Admin"
          }\nStatus: ${
            blog.isPublished ? "Published" : "Draft"
          }\n${blog.excerpt || ""}`
      )
      .join("\n\n--------------------\n\n");

    const shareData = {
      title: "Sweet Oven Blogs",
      text: shareText,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareText);
        alert("Selected blog details copied!");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(shareText);
          alert("Blog details copied to clipboard!");
        } catch {
          alert("Unable to share blogs on this browser.");
        }
      }
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E8DED3] bg-[#FFFCF8] px-4 py-3 text-sm outline-none focus:border-[#806A58] focus:ring-2 focus:ring-[#806A58]/10";

  if (loading) {
    return <p className="text-[#806A58]">Loading blogs...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  const sortingEnabled =
    search.trim() === "" && filter === "all";

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
        <div>
          <p className="text-xs font-semibold tracking-[3px] uppercase text-[#A1846B] mb-2">
            Sweet Oven / Content
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-[#35251E]">
            Blogs
          </h1>

          <p className="text-sm text-[#806A58] mt-2">
            Write and manage the blog posts shown on your website.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="bg-[#5A4A3E] hover:bg-[#400000] text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-md transition"
        >
          + Write New Blog
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {statCards.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => setFilter(card.key)}
            aria-pressed={filter === card.key}
            className={`text-left bg-white rounded-2xl border p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
              filter === card.key
                ? "border-[#806A58] ring-2 ring-[#806A58]/20"
                : "border-[#E8DED3] hover:border-[#B9A18B]"
            }`}
          >
            <p className="text-sm text-[#806A58]">
              {card.label}
            </p>

            <h2 className={`text-3xl font-bold mt-2 ${card.valueColor}`}>
              {card.value}
            </h2>

            <p className="text-xs text-gray-400 mt-2">
              {card.description}
            </p>

            <p className="text-xs text-[#806A58] mt-3 font-semibold">
              {filter === card.key
                ? "Currently selected"
                : "Click to view"}
            </p>
          </button>
        ))}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm p-6 md:p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#35251E]">
              {editingId ? "Edit Blog" : "Write New Blog"}
            </h2>

            <button
              type="button"
              onClick={handleCancel}
              className="text-gray-500 hover:text-red-600 text-xl"
            >
              ✕
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Title
              </label>

              <input
                id="blogTitle"
                name="title"
                type="text"
                placeholder="e.g. 5 Tips for a Perfect Birthday Cake"
                value={formData.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            {/* Slug */}
            <div>
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Slug (URL name)
              </label>

              <input
                type="text"
                value={formData.slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setFormData({
                    ...formData,
                    slug: slugify(e.target.value),
                  });
                }}
                className={inputClass}
              />

              <p className="text-xs text-[#806A58] mt-1 break-all">
                URL: {SITE_URL}/blog/
                <span className="font-semibold">
                  {formData.slug || "your-blog-slug"}
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSlugEdited(false);
                    setFormData((prev) => ({
                      ...prev,
                      slug: slugify(prev.title),
                    }));
                  }}
                  className="text-xs font-semibold text-[#8A3B2A] hover:underline"
                >
                  Generate from title
                </button>

                <span className="text-xs text-gray-400">
                  {editingId
                    ? "Slug badalne par purana link automatically naye link par redirect hoga."
                    : "Khali chhodo to title se automatically ban jayega."}
                </span>
              </div>
            </div>

            {/* Author */}
            <div>
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Author
              </label>

              <input
                type="text"
                value={formData.author}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    author: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            {/* Cover Image */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Cover Image URL
              </label>

              <input
                type="text"
                placeholder="https://... ya /images/blog/naam.jpg"
                value={formData.coverImage}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    coverImage: e.target.value,
                  })
                }
                className={inputClass}
              />

              {formData.coverImage && (
                <div className="mt-3">
                  <p className="text-xs text-[#806A58] mb-2">
                    Image Preview
                  </p>

                  <img
                    src={formData.coverImage}
                    alt="Blog cover preview"
                    className="w-40 h-28 object-cover rounded-xl border border-[#E8DED3]"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>

            {/* Excerpt */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Short Summary (excerpt)
              </label>

              <textarea
                rows="2"
                placeholder="Blog list me dikhne wali 1-2 line"
                value={formData.excerpt}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    excerpt: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            {/* SEO */}
            <div className="md:col-span-2 rounded-xl border border-[#E8DED3] bg-[#FFFCF9] p-4 md:p-5">
              <h3 className="text-sm font-bold text-[#35251E]">
                SEO (Google search result)
              </h3>

              <p className="text-xs text-gray-400 mt-1">
                Optional. Khali chhodo to title aur summary use hoga.
              </p>

              <div className="mt-4">
                <label className="flex justify-between text-sm font-semibold text-[#49372D] mb-2">
                  <span>Meta Title</span>

                  <span
                    className={`text-xs font-normal ${
                      formData.metaTitle.length > 60
                        ? "text-amber-700"
                        : "text-gray-400"
                    }`}
                  >
                    {formData.metaTitle.length}/60
                  </span>
                </label>

                <input
                  type="text"
                  maxLength={70}
                  placeholder={formData.title || "Page title for Google"}
                  value={formData.metaTitle}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      metaTitle: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div className="mt-4">
                <label className="flex justify-between text-sm font-semibold text-[#49372D] mb-2">
                  <span>Meta Description</span>

                  <span
                    className={`text-xs font-normal ${
                      formData.metaDescription.length > 160
                        ? "text-amber-700"
                        : "text-gray-400"
                    }`}
                  >
                    {formData.metaDescription.length}/160
                  </span>
                </label>

                <textarea
                  rows="2"
                  maxLength={170}
                  placeholder={formData.excerpt || "1-2 line summary for Google"}
                  value={formData.metaDescription}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      metaDescription: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              {/* Google Preview */}
              <div className="mt-4 rounded-lg bg-white border border-[#E8DED3] p-3">
                <p className="text-xs text-gray-400 mb-1">
                  Google preview
                </p>

                <p className="text-xs text-green-800 truncate">
                  {SITE_URL}/blog/{formData.slug || "your-blog-slug"}
                </p>

                <p className="text-lg text-blue-800 leading-snug truncate">
                  {formData.metaTitle || formData.title || "Blog title"}
                </p>

                <p className="text-sm text-gray-600 line-clamp-2">
                  {formData.metaDescription ||
                    formData.excerpt ||
                    "Your meta description will appear here."}
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Content
              </label>

              <textarea
                rows="10"
                placeholder="Poora blog yahan likho..."
                value={formData.content}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: e.target.value,
                  })
                }
                className={inputClass}
                required
              />
            </div>

            {/* Publish */}
            <div className="md:col-span-2 flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    isPublished: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-[#806A58]"
              />

              <label className="text-sm text-[#49372D]">
                Publish on website (uncheck karoge to draft rahega)
              </label>
            </div>

            {/* Form Buttons */}
            <div className="md:col-span-2 flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                className="bg-[#400000] text-white px-7 py-3 rounded-xl font-semibold"
              >
                {editingId ? "Update Blog" : "Save Blog"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="bg-[#F2EDE5] text-[#49372D] px-7 py-3 rounded-xl font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Blog List */}
      <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#E8DED3]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#35251E]">
                All Blogs ({visibleBlogs.length})
              </h2>

              <p className="text-xs text-[#806A58] mt-1">
                Drag blogs using ⠿ to change their display order.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleSaveOrder}
                disabled={
                  !orderDirty ||
                  savingOrder ||
                  !sortingEnabled
                }
                className="px-5 py-2.5 rounded-xl bg-[#400000] text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {savingOrder ? "Saving..." : "Save Order"}
              </button>

              <input
                type="text"
                placeholder="Search title, author, summary..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-[#E8DED3] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#806A58] w-full lg:w-72"
              />
            </div>
          </div>

          {!sortingEnabled && (
            <p className="text-xs text-amber-700 mt-3">
              Clear search and select All to change blog order.
            </p>
          )}

          {/* Filters */}
          <div className="flex flex-wrap gap-2 mt-5">
            {[
              { value: "all", label: `All (${blogs.length})` },
              {
                value: "published",
                label: `Published (${publishedCount})`,
              },
              {
                value: "draft",
                label: `Drafts (${draftCount})`,
              },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  filter === item.value
                    ? "bg-[#5A4A3E] text-white"
                    : "bg-[#F7F2EC] text-[#806A58] hover:bg-[#E8DED3]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Cards / Table Toggle */}
          <div className="flex items-center justify-between gap-3 flex-wrap mt-4">
            <p className="text-sm text-[#806A58]">Choose View:</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                aria-pressed={viewMode === "cards"}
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
                aria-pressed={viewMode === "table"}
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
        </div>

        {/* Bulk Actions */}
        {selectedIds.length > 0 && (
          <div className="px-5 py-4 bg-[#F7F2EC] border-b border-[#E8DED3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#49372D]">
              {selectedIds.length} blog(s) selected
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={clearSelection}
                className="px-4 py-2 rounded-lg bg-white text-[#806A58] text-sm font-semibold border border-[#E8DED3]"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Share Selected
              </button>

              <button
                type="button"
                onClick={handleBulkDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
              >
                Delete Selected
              </button>
            </div>
          </div>
        )}

        {/* Cards View */}
        {viewMode === "cards" && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 p-4">
            {visibleBlogs.length === 0 ? (
              <div className="col-span-full text-center py-12 text-gray-500">
                No blogs found.
              </div>
            ) : (
              visibleBlogs.map((blog, index) => (
                <article
                  key={blog._id}
                  className="bg-white border border-[#E8DED3] rounded-2xl p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(blog._id)}
                      onChange={() => toggleSelect(blog._id)}
                      aria-label={`Select ${blog.title}`}
                      className="w-4 h-4 mt-1 accent-[#806A58] cursor-pointer"
                    />

                    {blog.coverImage ? (
                      <img
                        src={blog.coverImage}
                        alt={blog.title}
                        loading="lazy"
                        decoding="async"
                        className="w-24 h-20 rounded-xl object-cover bg-[#F2EDE5] shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-20 rounded-xl bg-[#F2EDE5] flex items-center justify-center text-[#806A58] text-xs shrink-0">
                        No Image
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs font-bold text-[#806A58]">
                          #{index + 1}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            blog.isPublished
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {blog.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>
                      <h3 className="font-bold text-[#35251E] break-words">
                        {blog.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        By {blog.author || "Admin"} · {formatDate(blog.createdAt)}
                      </p>
                    </div>
                  </div>

                  {blog.excerpt && (
                    <p className="text-sm text-[#806A58] mt-4 whitespace-pre-line break-words">
                      {blog.excerpt}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-[#F0EAE2]">
                    <button
                      type="button"
                      onClick={() => setPreviewBlog(blog)}
                      className="text-[#806A58] hover:text-[#35251E] text-sm font-semibold"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(blog)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePublishToggle(blog)}
                      className="text-orange-600 hover:text-orange-800 text-sm font-semibold"
                    >
                      {blog.isPublished ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(blog._id)}
                      className="text-red-600 hover:text-red-800 text-sm font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Table and Drag Context */}
        {viewMode === "table" && (
        <div className="overflow-x-auto">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <table className="w-full text-left min-w-[850px]">
              <thead className="bg-[#FBF8F4] text-xs uppercase tracking-wider text-[#806A58]">
                <tr>
                  <th className="px-5 py-4 w-12">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 accent-[#806A58] cursor-pointer"
                      aria-label="Select all visible blogs"
                    />
                  </th>

                  <th className="px-5 py-4">Blog / Order</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <SortableContext
                items={visibleBlogs.map((blog) => blog._id)}
                strategy={verticalListSortingStrategy}
              >
                <tbody>
                  {visibleBlogs.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-12 text-gray-500"
                      >
                        No blogs found.
                      </td>
                    </tr>
                  ) : (
                    visibleBlogs.map((blog, index) => (
                      <SortableBlogRow
                        key={blog._id}
                        blog={blog}
                        index={index}
                        selectedIds={selectedIds}
                        toggleSelect={toggleSelect}
                        setPreviewBlog={setPreviewBlog}
                        handleEdit={handleEdit}
                        handlePublishToggle={handlePublishToggle}
                        handleDelete={handleDelete}
                        sortingEnabled={sortingEnabled}
                      />
                    ))
                  )}
                </tbody>
              </SortableContext>
            </table>
          </DndContext>
        </div>
        )}
      </div>

      {/* Blog Preview Modal */}
      {previewBlog && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setPreviewBlog(null)}
        >
          <div
            className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-[#E8DED3] px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#35251E]">
                Blog Preview
              </h2>

              <button
                type="button"
                onClick={() => setPreviewBlog(null)}
                className="text-gray-500 hover:text-red-600 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="p-6 md:p-8">
              {previewBlog.coverImage && (
                <img
                  src={previewBlog.coverImage}
                  alt={previewBlog.title}
                  className="w-full max-h-80 object-cover rounded-xl mb-6"
                />
              )}

              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4 ${
                  previewBlog.isPublished
                    ? "bg-green-50 text-green-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {previewBlog.isPublished ? "Published" : "Draft"}
              </span>

              <h2 className="text-2xl md:text-3xl font-bold text-[#35251E]">
                {previewBlog.title}
              </h2>

              <p className="text-sm text-[#A1846B] mt-3">
                By {previewBlog.author || "Admin"} ·{" "}
                {formatDate(previewBlog.createdAt)}
              </p>

              {previewBlog.excerpt && (
                <p className="text-[#806A58] font-medium mt-6 leading-7">
                  {previewBlog.excerpt}
                </p>
              )}

              <div className="border-t border-[#E8DED3] mt-6 pt-6">
                <p className="text-[#49372D] leading-8 whitespace-pre-wrap">
                  {previewBlog.content}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPreviewBlog(null);
                  handleEdit(previewBlog);
                }}
                className="mt-8 bg-[#5A4A3E] text-white px-6 py-3 rounded-xl font-semibold"
              >
                Edit This Blog
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Blogs;
