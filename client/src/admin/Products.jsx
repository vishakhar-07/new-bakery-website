import { useEffect, useState } from "react";
import api from "../api";

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [viewMode, setViewMode] = useState("cards");

  const initialFormData = {
    name: "",
    category: "",
    subCategory: "",
    description: "",
    price: "",
    discountPrice: "",
    images: "",
    tags: "",
    isAvailable: true,
  };

  const [formData, setFormData] = useState(initialFormData);

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products/admin/all");
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch products");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const [categoryRes, subCategoryRes] = await Promise.all([
        api.get("/categories/admin/all"),
        api.get("/subcategories/admin/all"),
      ]);

      setCategories(Array.isArray(categoryRes.data) ? categoryRes.data : []);
      setSubCategories(
        Array.isArray(subCategoryRes.data) ? subCategoryRes.data : []
      );
    } catch (err) {
      console.error("Unable to fetch categories:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const handleEdit = (product) => {
    setFormData({
      name: product.name || "",
      category: product.category || "",
      subCategory: product.subCategory || "",
      description: product.description || "",
      price: product.price?.toString() || "",
      discountPrice: product.discountPrice?.toString() || "",
      images: product.images?.[0] || "",
      tags: product.tags?.join(", ") || "",
      isAvailable: product.isAvailable,
    });

    setEditingId(product._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddProduct = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      formData.discountPrice &&
      Number(formData.discountPrice) >= Number(formData.price)
    ) {
      alert("Discount price must be less than the actual price.");
      return;
    }

    try {
      const productData = {
        ...formData,
        price: Number(formData.price),
        discountPrice: formData.discountPrice
          ? Number(formData.discountPrice)
          : null,
        images: formData.images ? [formData.images] : [],
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean),
        subCategory: formData.subCategory || "",
      };

      let response;

      if (editingId) {
        response = await api.put(`/products/${editingId}`, productData);
        setProducts((prev) =>
          prev.map((p) => (p._id === editingId ? response.data : p))
        );
        alert("Product updated successfully!");
      } else {
        response = await api.post("/products", productData);
        setProducts((prev) => [response.data, ...prev]);
        alert("Product added successfully!");
      }

      handleCancel();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to save product");
    }
  };

  const handleDelete = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      alert("Product deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete product");
    }
  };

  const handleAvailability = async (product) => {
    try {
      const response = await api.put(`/products/${product._id}`, {
        isAvailable: !product.isAvailable,
      });

      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? response.data : p))
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update availability");
    }
  };

  const availableCount = products.filter((p) => p.isAvailable).length;
  const unavailableCount = products.length - availableCount;

  const selectedCategory = categories.find(
    (category) => category.slug === formData.category
  );

  const selectedSubCategories = subCategories.filter((item) => {
    const parentId =
      typeof item.category === "object"
        ? item.category?._id
        : item.category;

    return (
      item.category?.slug === formData.category ||
      (selectedCategory && parentId === selectedCategory._id)
    );
  });

  const activeCategories = categories.filter(
    (category) => category.isActive || category.slug === formData.category
  );

  const activeFilterCategories = categories;

  const filteredProducts = products.filter((product) => {
    const text = search.toLowerCase().trim();

    const matchesSearch =
      !text ||
      product.name?.toLowerCase().includes(text) ||
      product.category?.toLowerCase().includes(text) ||
      product.description?.toLowerCase().includes(text) ||
      product.tags?.some((tag) => tag.toLowerCase().includes(text)) ||
      String(product.price).includes(text);

    const matchesStatus =
      filter === "all" ||
      (filter === "available" && product.isAvailable) ||
      (filter === "unavailable" && !product.isAvailable);

    const matchesCategory =
      categoryFilter === "all" || product.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  if (loading) {
    return (
      <div className="p-10 text-center text-[#806A58]">
        Loading products...
      </div>
    );
  }

  if (error) {
    return <p className="text-red-600 p-6">{error}</p>;
  }

  const inputClass =
    "w-full rounded-xl border border-[#E8DED3] bg-[#FFFCF8] px-4 py-3 text-sm outline-none focus:border-[#806A58] focus:ring-2 focus:ring-[#806A58]/10";

  const statCards = [
    {
      label: "Total Products",
      value: products.length,
      description: "Products in your catalogue",
      key: "all",
      valueColor: "text-[#35251E]",
    },
    {
      label: "Available Products",
      value: availableCount,
      description: "Ready for customers",
      key: "available",
      valueColor: "text-green-700",
    },
    {
      label: "Unavailable Products",
      value: unavailableCount,
      description: "Currently not available",
      key: "unavailable",
      valueColor: "text-red-600",
    },
  ];

  return (
    <div className="p-4 md:p-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
        <div>
          <p className="text-xs font-semibold tracking-[3px] uppercase text-[#A1846B] mb-2">
            Sweet Oven / Inventory
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-[#35251E]">
            Products
          </h1>
          <p className="text-sm text-[#806A58] mt-2">
            Manage your bakery collection and product availability.
          </p>
        </div>

        <button
          onClick={handleAddProduct}
          className="bg-[#5A4A3E] hover:bg-[#400000] text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-md transition"
        >
          + Add New Product
        </button>
      </div>

      {/* Clickable Statistics */}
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
            <p className="text-sm text-[#806A58]">{card.label}</p>
            <h2 className={`text-3xl font-bold mt-2 ${card.valueColor}`}>
              {card.value}
            </h2>
            <p className="text-xs text-gray-400 mt-2">{card.description}</p>
            <p className="text-xs text-[#806A58] mt-3 font-semibold">
              {filter === card.key ? "Currently selected" : "Click to view"}
            </p>
          </button>
        ))}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm p-6 md:p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-xs tracking-widest text-[#A1846B] uppercase mb-1">
                Product Details
              </p>
              <h2 className="text-2xl font-bold text-[#35251E]">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
            </div>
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
            <div>
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Product Name
              </label>
              <input
                type="text"
                placeholder="Enter product name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value,
                    subCategory: "",
                  })
                }
                className={inputClass}
                required
              >
                <option value="">Select Category</option>
                {activeCategories.map((category) => (
                  <option key={category._id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedSubCategories.length > 0 && (
              <div>
                <label className="block text-sm font-semibold text-[#49372D] mb-2">
                  Subcategory
                </label>
                <select
                  value={formData.subCategory}
                  onChange={(e) =>
                    setFormData({ ...formData, subCategory: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="">Select Subcategory</option>
                  {selectedSubCategories
                    .filter(
                      (subCategory) =>
                        subCategory.isActive ||
                        subCategory.slug === formData.subCategory
                    )
                    .map((subCategory) => (
                      <option key={subCategory._id} value={subCategory.slug}>
                        {subCategory.name}
                      </option>
                    ))}
                  {formData.subCategory &&
                    !selectedSubCategories.some(
                      (subCategory) =>
                        subCategory.slug === formData.subCategory
                    ) && (
                      <option value={formData.subCategory}>
                        {formData.subCategory} (existing value)
                      </option>
                    )}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Price (₹)
              </label>
              <input
                type="number"
                min="0"
                placeholder="Enter price"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Discount Price (₹){" "}
                <span className="text-gray-400 font-normal">optional</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="Sale price, if any"
                value={formData.discountPrice}
                onChange={(e) =>
                  setFormData({ ...formData, discountPrice: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Product Image URL
              </label>
              <input
                type="text"
                placeholder="Paste image URL or /images/products/name.jpg"
                value={formData.images}
                onChange={(e) =>
                  setFormData({ ...formData, images: e.target.value })
                }
                className={inputClass}
              />
            </div>

            {formData.images && (
              <div>
                <p className="text-sm font-semibold text-[#49372D] mb-2">
                  Image Preview
                </p>
                <img
                  src={formData.images}
                  alt="Preview"
                  className="w-32 h-32 rounded-xl object-cover border border-[#E8DED3] bg-[#F2EDE5]"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                  onLoad={(e) => (e.currentTarget.style.display = "block")}
                />
              </div>
            )}

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Product Description
              </label>
              <textarea
                rows="4"
                placeholder="Write product description..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className={inputClass}
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#49372D] mb-2">
                Search Keywords / Tags
              </label>
              <input
                type="text"
                placeholder="birthday, anniversary, chocolate, celebration"
                value={formData.tags}
                onChange={(e) =>
                  setFormData({ ...formData, tags: e.target.value })
                }
                className={inputClass}
              />
              <p className="text-xs text-[#A1846B] mt-2">
                Add keywords separated by commas. Customers can find this
                product by searching these words.
              </p>
            </div>

            <div className="md:col-span-2 flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    isAvailable: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-[#806A58]"
              />
              <label className="text-sm text-[#49372D]">
                Product is available for customers
              </label>
            </div>

            <div className="md:col-span-2 flex flex-wrap gap-3 pt-3">
              <button
                type="submit"
                className="bg-[#400000] text-white px-7 py-3 rounded-xl font-semibold transition"
              >
                {editingId ? "Update Product" : "Save Product"}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="bg-[#F2EDE5] hover:bg-[#E8DED3] text-[#49372D] px-7 py-3 rounded-xl font-semibold transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Catalogue Section */}
      <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden">
        <div className="p-5 md:p-6 border-b border-[#E8DED3]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#35251E]">
                Product Catalogue
              </h2>
              <p className="text-sm text-[#806A58] mt-1">
                {filteredProducts.length} products found
              </p>
              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  aria-pressed={viewMode === "cards"}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    viewMode === "cards"
                      ? "bg-[#5A4A3E] text-white"
                      : "bg-[#F2EDE5] text-[#49372D]"
                  }`}
                >
                  ▦ Cards
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  aria-pressed={viewMode === "table"}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    viewMode === "table"
                      ? "bg-[#5A4A3E] text-white"
                      : "bg-[#F2EDE5] text-[#49372D]"
                  }`}
                >
                  ☰ Table
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Search name, category, price..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-[#E8DED3] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#806A58]"
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-[#E8DED3] rounded-xl px-4 py-2.5 text-sm outline-none"
              >
                <option value="all">All Categories</option>
                {activeFilterCategories.map((category) => (
                  <option key={category._id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="border border-[#E8DED3] rounded-xl px-4 py-2.5 text-sm outline-none"
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Cards */}
        {viewMode === "cards" && (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredProducts.length === 0 ? (
              <p className="text-center text-gray-500 py-10 col-span-full">
                No products found.
              </p>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="border border-[#E8DED3] rounded-2xl overflow-hidden bg-white shadow-sm"
                >
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-48 object-cover bg-[#F2EDE5]"
                    />
                  ) : (
                    <div className="w-full h-48 bg-[#F2EDE5] flex items-center justify-center text-[#806A58]">
                      No Image
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-lg text-[#35251E]">
                        {product.name}
                      </h3>
                      <span
                        className={`shrink-0 px-2 py-1 rounded-full text-xs font-semibold ${
                          product.isAvailable
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {product.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    <p className="text-sm text-[#806A58] mt-2">
                      Category:{" "}
                      {categories.find(
                        (category) => category.slug === product.category
                      )?.name || product.category}
                    </p>

                    <p className="text-sm text-[#806A58] mt-1">
                      Subcategory:{" "}
                      {product.subCategory
                        ? subCategories.find(
                            (item) => item.slug === product.subCategory
                          )?.name || product.subCategory
                        : "Bakery product"}
                    </p>

                    <div className="mt-3">
                      {product.discountPrice ? (
                        <>
                          <span className="font-bold text-lg text-[#35251E]">
                            ₹{product.discountPrice}
                          </span>
                          <span className="ml-2 text-sm text-gray-400 line-through">
                            ₹{product.price}
                          </span>
                        </>
                      ) : (
                        <span className="font-bold text-lg text-[#35251E]">
                          ₹{product.price}
                        </span>
                      )}
                    </div>

                    {product.description && (
                      <p className="text-sm text-gray-500 mt-3">
                        {product.description}
                      </p>
                    )}

                    {product.tags?.length > 0 && (
                      <p className="text-xs text-[#A1846B] mt-3">
                        Tags: {product.tags.join(", ")}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-[#F0EAE2]">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleAvailability(product)}
                        className="text-orange-600 hover:text-orange-800 text-sm font-semibold"
                      >
                        {product.isAvailable ? "Hide" : "Show"}
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="text-red-600 hover:text-red-800 text-sm font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Product Table */}
        {viewMode === "table" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[750px]">
              <thead className="bg-[#FBF8F4]">
                <tr className="text-xs uppercase tracking-wider text-[#806A58]">
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-12 text-gray-500">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="border-t border-[#F0EAE2] hover:bg-[#FFFCF8] transition"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              loading="lazy"
                              className="w-14 h-14 rounded-xl object-cover bg-[#F2EDE5]"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-[#F2EDE5] flex items-center justify-center text-[#806A58] text-xs">
                              No Image
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-[#35251E]">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {product.subCategory
                                ? subCategories.find(
                                    (item) => item.slug === product.subCategory
                                  )?.name || product.subCategory
                                : "Bakery product"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="bg-[#F7F3ED] text-[#806A58] px-3 py-1.5 rounded-lg text-xs font-semibold capitalize">
                          {categories.find(
                            (category) => category.slug === product.category
                          )?.name || product.category}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-semibold text-[#35251E]">
                        {product.discountPrice ? (
                          <>
                            ₹{product.discountPrice}
                            <span className="ml-2 text-xs text-gray-400 line-through font-normal">
                              ₹{product.price}
                            </span>
                          </>
                        ) : (
                          <>₹{product.price}</>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                            product.isAvailable
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {product.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleEdit(product)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleAvailability(product)}
                            className="text-orange-600 hover:text-orange-800 text-sm font-semibold"
                          >
                            {product.isAvailable ? "Hide" : "Show"}
                          </button>
                          <button
                            onClick={() => handleDelete(product._id)}
                            className="text-red-600 hover:text-red-800 text-sm font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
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

export default Products;
