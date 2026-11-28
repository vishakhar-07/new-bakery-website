
import { useEffect, useState } from "react";
import api from "../api";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    image: "",
    sortOrder: 0,
  });

  const [subCategoryForm, setSubCategoryForm] = useState({
    name: "",
    slug: "",
    category: "",
    description: "",
    image: "",
    sortOrder: 0,
  });

  const [editingCategory, setEditingCategory] = useState(null);
  const [editingSubCategory, setEditingSubCategory] = useState(null);

  const inputClass =
    "w-full rounded-xl border border-[#E8DED3] bg-[#FFFCF8] px-4 py-3 text-sm outline-none focus:border-[#806A58]";

  const makeSlug = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const fetchData = async () => {
    try {
      setLoading(true);

      const [categoryResponse, subCategoryResponse] = await Promise.all([
        api.get("/categories/admin/all"),
        api.get("/subcategories/admin/all"),
      ]);

      setCategories(categoryResponse.data);
      setSubCategories(subCategoryResponse.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load categories"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // CATEGORY SAVE
  const handleCategorySubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...categoryForm,
        slug: makeSlug(categoryForm.slug || categoryForm.name),
        sortOrder: Number(categoryForm.sortOrder) || 0,
      };

      if (editingCategory) {
        await api.put(`/categories/${editingCategory}`, data);
        alert("Category updated successfully!");
      } else {
        await api.post("/categories", data);
        alert("Category added successfully!");
      }

      setCategoryForm({
        name: "",
        slug: "",
        description: "",
        image: "",
        sortOrder: 0,
      });

      setEditingCategory(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to save category");
    }
  };

  // CATEGORY EDIT
  const handleEditCategory = (category) => {
    setCategoryForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      image: category.image || "",
      sortOrder: category.sortOrder || 0,
    });

    setEditingCategory(category._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // CATEGORY STATUS
  const toggleCategory = async (category) => {
    try {
      await api.put(`/categories/${category._id}`, {
        isActive: !category.isActive,
      });

      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update category");
    }
  };

  // CATEGORY DELETE
  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      await api.delete(`/categories/${id}`);
      alert("Category deleted successfully!");
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete category");
    }
  };

  // SUBCATEGORY SAVE
  const handleSubCategorySubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...subCategoryForm,
        slug: makeSlug(subCategoryForm.slug || subCategoryForm.name),
        sortOrder: Number(subCategoryForm.sortOrder) || 0,
      };

      if (editingSubCategory) {
        await api.put(`/subcategories/${editingSubCategory}`, data);
        alert("Subcategory updated successfully!");
      } else {
        await api.post("/subcategories", data);
        alert("Subcategory added successfully!");
      }

      setSubCategoryForm({
        name: "",
        slug: "",
        category: "",
        description: "",
        image: "",
        sortOrder: 0,
      });

      setEditingSubCategory(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to save subcategory");
    }
  };

  // SUBCATEGORY EDIT
  const handleEditSubCategory = (item) => {
    setSubCategoryForm({
      name: item.name || "",
      slug: item.slug || "",
      category: item.category?._id || item.category || "",
      description: item.description || "",
      image: item.image || "",
      sortOrder: item.sortOrder || 0,
    });

    setEditingSubCategory(item._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // SUBCATEGORY STATUS
  const toggleSubCategory = async (item) => {
    try {
      await api.put(`/subcategories/${item._id}`, {
        isActive: !item.isActive,
      });

      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update subcategory");
    }
  };

  const cancelCategoryEdit = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      slug: "",
      description: "",
      image: "",
      sortOrder: 0,
    });
  };

  const cancelSubCategoryEdit = () => {
    setEditingSubCategory(null);
    setSubCategoryForm({
      name: "",
      slug: "",
      category: "",
      description: "",
      image: "",
      sortOrder: 0,
    });
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-[#806A58]">
        Loading categories...
      </div>
    );
  }

  if (error) {
    return <p className="text-red-600 p-6">{error}</p>;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[3px] uppercase text-[#A1846B] mb-2">
          Sweet Oven / Inventory
        </p>

        <h1 className="text-3xl md:text-4xl font-bold text-[#35251E]">
          Categories
        </h1>

        <p className="text-sm text-[#806A58] mt-2">
          Manage your product categories and subcategories.
        </p>
      </div>

      {/* CATEGORY FORM */}
      <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold text-[#35251E] mb-5">
          {editingCategory ? "Edit Category" : "Add New Category"}
        </h2>

        <form onSubmit={handleCategorySubmit} className="grid md:grid-cols-2 gap-4">
          <input
            className={inputClass}
            placeholder="Category Name"
            value={categoryForm.name}
            onChange={(e) =>
              setCategoryForm({ ...categoryForm, name: e.target.value })
            }
            required
          />

          <input
            className={inputClass}
            placeholder="Slug (example: cakes)"
            value={categoryForm.slug}
            onChange={(e) =>
              setCategoryForm({ ...categoryForm, slug: e.target.value })
            }
          />

          <input
            className={inputClass}
            placeholder="Image URL (optional)"
            value={categoryForm.image}
            onChange={(e) =>
              setCategoryForm({ ...categoryForm, image: e.target.value })
            }
          />

          <input
            className={inputClass}
            type="number"
            placeholder="Sort Order"
            value={categoryForm.sortOrder}
            onChange={(e) =>
              setCategoryForm({ ...categoryForm, sortOrder: e.target.value })
            }
          />

          <textarea
            className={`${inputClass} md:col-span-2`}
            rows="3"
            placeholder="Category description"
            value={categoryForm.description}
            onChange={(e) =>
              setCategoryForm({ ...categoryForm, description: e.target.value })
            }
          />

          <div className="md:col-span-2 flex gap-3">
            <button className="bg-[#400000] text-white px-7 py-3 rounded-xl font-semibold">
              {editingCategory ? "Update Category" : "Add Category"}
            </button>

            {editingCategory && (
              <button
                type="button"
                onClick={cancelCategoryEdit}
                className="bg-[#F2EDE5] px-6 py-3 rounded-xl"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* SUBCATEGORY FORM */}
      <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold text-[#35251E] mb-5">
          {editingSubCategory ? "Edit Subcategory" : "Add New Subcategory"}
        </h2>

        <form onSubmit={handleSubCategorySubmit} className="grid md:grid-cols-2 gap-4">
          <input
            className={inputClass}
            placeholder="Subcategory Name"
            value={subCategoryForm.name}
            onChange={(e) =>
              setSubCategoryForm({ ...subCategoryForm, name: e.target.value })
            }
            required
          />

          <input
            className={inputClass}
            placeholder="Slug (example: birthday)"
            value={subCategoryForm.slug}
            onChange={(e) =>
              setSubCategoryForm({ ...subCategoryForm, slug: e.target.value })
            }
          />

          <select
            className={inputClass}
            value={subCategoryForm.category}
            onChange={(e) =>
              setSubCategoryForm({ ...subCategoryForm, category: e.target.value })
            }
            required
          >
            <option value="">Select Parent Category</option>

            {categories
              .filter((category) => category.isActive)
              .map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
          </select>

          <input
            className={inputClass}
            type="number"
            placeholder="Sort Order"
            value={subCategoryForm.sortOrder}
            onChange={(e) =>
              setSubCategoryForm({ ...subCategoryForm, sortOrder: e.target.value })
            }
          />

          <input
            className={inputClass}
            placeholder="Image URL (optional)"
            value={subCategoryForm.image}
            onChange={(e) =>
              setSubCategoryForm({ ...subCategoryForm, image: e.target.value })
            }
          />

          <textarea
            className={inputClass}
            rows="2"
            placeholder="Subcategory description"
            value={subCategoryForm.description}
            onChange={(e) =>
              setSubCategoryForm({
                ...subCategoryForm,
                description: e.target.value,
              })
            }
          />

          <div className="md:col-span-2 flex gap-3">
            <button className="bg-[#400000] text-white px-7 py-3 rounded-xl font-semibold">
              {editingSubCategory ? "Update Subcategory" : "Add Subcategory"}
            </button>

            {editingSubCategory && (
              <button
                type="button"
                onClick={cancelSubCategoryEdit}
                className="bg-[#F2EDE5] px-6 py-3 rounded-xl"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* CATEGORY LIST */}
      <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden mb-8">
        <div className="p-5 border-b border-[#E8DED3]">
          <h2 className="text-xl font-bold text-[#35251E]">
            All Categories ({categories.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[650px]">
            <thead className="bg-[#FBF8F4]">
              <tr className="text-xs uppercase text-[#806A58]">
                <th className="px-5 py-4">Name</th>
                <th className="px-5 py-4">Slug</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((category) => (
                <tr key={category._id} className="border-t border-[#F0EAE2]">
                  <td className="px-5 py-4 font-semibold text-[#35251E]">
                    {category.name}
                  </td>

                  <td className="px-5 py-4 text-sm text-[#806A58]">
                    {category.slug}
                  </td>

                  <td className="px-5 py-4">
                    {category.isActive ? "Active" : "Inactive"}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex gap-3 text-sm">
                      <button
                        onClick={() => handleEditCategory(category)}
                        className="text-blue-600 font-semibold"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => toggleCategory(category)}
                        className="text-orange-600 font-semibold"
                      >
                        {category.isActive ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        onClick={() => handleDeleteCategory(category._id)}
                        className="text-red-600 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SUBCATEGORY LIST */}
      <div className="bg-white rounded-2xl border border-[#E8DED3] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#E8DED3]">
          <h2 className="text-xl font-bold text-[#35251E]">
            All Subcategories ({subCategories.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[650px]">
            <thead className="bg-[#FBF8F4]">
              <tr className="text-xs uppercase text-[#806A58]">
                <th className="px-5 py-4">Name</th>
                <th className="px-5 py-4">Parent Category</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {subCategories.map((item) => (
                <tr key={item._id} className="border-t border-[#F0EAE2]">
                  <td className="px-5 py-4 font-semibold text-[#35251E]">
                    {item.name}
                  </td>

                  <td className="px-5 py-4 text-[#806A58]">
                    {item.category?.name || "—"}
                  </td>

                  <td className="px-5 py-4">
                    {item.isActive ? "Active" : "Inactive"}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex gap-3 text-sm">
                      <button
                        onClick={() => handleEditSubCategory(item)}
                        className="text-blue-600 font-semibold"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => toggleSubCategory(item)}
                        className="text-orange-600 font-semibold"
                      >
                        {item.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {subCategories.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-500">
                    No subcategories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Categories;
