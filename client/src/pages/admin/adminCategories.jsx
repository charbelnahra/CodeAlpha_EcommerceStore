import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Tags,
  X,
  Package,
} from "lucide-react";
import { api } from "../../api";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState("");

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api("/categories");
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Open Add modal
  const openAddModal = () => {
    setEditingCategory(null);
    setFormError("");
    setShowModal(true);
  };

  // Open Edit modal
  const openEditModal = (category) => {
    setEditingCategory(category);
    setFormError("");
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCategory(null);
    setFormError("");
  };

  // Create category
  const handleCreateCategory = async (e) => {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const categoryData = {
      name: form.get("name").trim(),
    };

    try {
      setSaving(true);
      setFormError("");

      await api("/categories", {
        method: "POST",
        body: categoryData,
      });

      setShowModal(false);
      setEditingCategory(null);

      await fetchCategories();
    } catch (err) {
      setFormError(err.message || "Failed to create category.");
    } finally {
      setSaving(false);
    }
  };

  // Update category
  const handleUpdateCategory = async (e) => {
    e.preventDefault();

    if (!editingCategory) return;

    const form = new FormData(e.currentTarget);

    const categoryData = {
      name: form.get("name").trim(),
    };

    try {
      setSaving(true);
      setFormError("");

      await api(`/categories/${editingCategory.id}`, {
        method: "PUT",
        body: categoryData,
      });

      setShowModal(false);
      setEditingCategory(null);

      await fetchCategories();
    } catch (err) {
      setFormError(err.message || "Failed to update category.");
    } finally {
      setSaving(false);
    }
  };

  // Delete category
  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await api(`/categories/${categoryToDelete.id}`, {
        method: "DELETE",
      });

      setCategoryToDelete(null);
      await fetchCategories();
    } catch (err) {
      setError(err.message || "Failed to delete category.");
      setCategoryToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  // Search
  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(search.toLowerCase()),
  );

  const totalProducts = categories.reduce(
    (total, category) => total + Number(category._count?.products || 0),
    0,
  );

  return (
    <div className="space-y-7">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Store Management</p>
          <h1 className="mt-1 text-2xl font-semibold text-[#252525]">
            Categories
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Organize and manage your store categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#B18A4B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#96713B]"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Categories</p>
            <Tags size={20} className="text-[#B18A4B]" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#252525]">
            {categories.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Products Categorized</p>
            <Package size={20} className="text-[#B18A4B]" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#252525]">
            {totalProducts}
          </p>
        </div>
      </div>

      {/* Categories table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-[#252525]">All Categories</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredCategories.length} categories found
            </p>
          </div>

          <div className="flex gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3">
              <Search size={17} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full py-2.5 text-sm outline-none sm:w-52"
              />
            </div>

            <button
              type="button"
              onClick={fetchCategories}
              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-50"
              title="Refresh categories"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-12 text-center">
            <Tags size={35} className="mx-auto text-gray-300" />
            <p className="mt-3 font-medium text-gray-600">
              No categories found
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Add a category or try another search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Products</th>
                  <th className="px-5 py-4 font-medium">Slug</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCategories.map((category) => (
                  <tr key={category.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F0E8]">
                          <Tags size={19} className="text-[#B18A4B]" />
                        </div>
                        <span className="font-medium text-[#252525]">
                          {category.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        {category._count?.products || 0}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">{category.slug}</td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(category)}
                          title="Edit category"
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-amber-50 hover:text-[#B18A4B]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setCategoryToDelete(category)}
                          title="Delete category"
                          className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-[#252525]">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {editingCategory
                    ? "Update the category information."
                    : "Enter the new category information."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-full p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              key={editingCategory?.id ?? "new-category"}
              onSubmit={
                editingCategory ? handleUpdateCategory : handleCreateCategory
              }
              className="space-y-5"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Category Name
                </label>
                <input
                  name="name"
                  type="text"
                  defaultValue={editingCategory?.name || ""}
                  placeholder="e.g. Electronics"
                  required
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#B18A4B]"
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#B18A4B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#96713B] disabled:opacity-50"
                >
                  {saving
                    ? editingCategory
                      ? "Saving Changes..."
                      : "Creating Category..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Professional delete confirmation */}
      {categoryToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <Trash2 size={24} className="text-red-500" />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-[#252525]">
              Delete Category?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#252525]">
                {categoryToDelete.name}
              </span>
              ? Categories containing products cannot be deleted.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setCategoryToDelete(null)}
                className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteCategory}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
