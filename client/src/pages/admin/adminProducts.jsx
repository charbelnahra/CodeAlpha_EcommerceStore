import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  RefreshCw,
  X,
} from "lucide-react";
import { api } from "../../api";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api("/products");
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const data = await api("/categories");
      setCategories(data.categories || []);
    } catch (err) {
      setFormError(err.message || "Could not load categories.");
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Open Add Product modal
  const openAddModal = () => {
    setEditingProduct(null);
    setFormError("");
    setShowAddModal(true);
  };

  // Open Edit Product modal
  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormError("");
    setShowAddModal(true);
  };

  // Close modal and reset state
  const closeModal = () => {
    if (saving) return;

    setShowAddModal(false);
    setEditingProduct(null);
    setFormError("");
  };

  // Create product
  const handleCreateProduct = async (e) => {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const productData = {
      name: form.get("name").trim(),
      description: form.get("description").trim(),
      price: Number(form.get("price")),
      stockQuantity: Number(form.get("stockQuantity")),
      categoryId: Number(form.get("categoryId")),
      imageUrl: form.get("imageUrl").trim() || null,
    };

    try {
      setSaving(true);
      setFormError("");

      await api("/products", {
        method: "POST",
        body: productData,
      });

      setShowAddModal(false);
      setEditingProduct(null);

      await fetchProducts();
    } catch (err) {
      setFormError(err.message || "Failed to create product.");
    } finally {
      setSaving(false);
    }
  };

  // Update existing product
  const handleUpdateProduct = async (e) => {
    e.preventDefault();

    if (!editingProduct) return;

    const form = new FormData(e.currentTarget);

    const productData = {
      name: form.get("name").trim(),
      description: form.get("description").trim(),
      price: Number(form.get("price")),
      stockQuantity: Number(form.get("stockQuantity")),
      categoryId: Number(form.get("categoryId")),
      imageUrl: form.get("imageUrl").trim() || null,
    };

    try {
      setSaving(true);
      setFormError("");

      await api(`/products/${editingProduct.id}`, {
        method: "PUT",
        body: productData,
      });

      setShowAddModal(false);
      setEditingProduct(null);

      await fetchProducts();
    } catch (err) {
      setFormError(err.message || "Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await api(`/products/${productToDelete.id}`, {
        method: "DELETE",
      });

      setProductToDelete(null);
      await fetchProducts();
    } catch (err) {
      setError(err.message || "Failed to delete product.");
    } finally {
      setDeleting(false);
    }
  };

  // Search products
  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase()),
  );

  const getStockStatus = (stock) => {
    if (stock <= 0) return "Out of stock";
    if (stock <= 10) return "Low stock";
    return "In stock";
  };

  const stockStyle = (stock) => {
    if (stock <= 0) return "bg-red-50 text-red-600";
    if (stock <= 10) return "bg-amber-50 text-amber-700";
    return "bg-green-50 text-green-700";
  };

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Store Management</p>
          <h1 className="mt-1 text-2xl font-semibold text-[#252525]">
            Products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your store products and inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#B18A4B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#96713B]"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Products</p>
            <Package className="text-[#B18A4B]" size={20} />
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#252525]">
            {products.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Low / Out of Stock</p>
          <p className="mt-3 text-2xl font-semibold text-[#252525]">
            {
              products.filter((product) => Number(product.stockQuantity) <= 10)
                .length
            }
          </p>
        </div>
      </div>

      {/* Products table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-[#252525]">All Products</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredProducts.length} products found
            </p>
          </div>

          <div className="flex gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3">
              <Search size={17} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full py-2.5 text-sm outline-none sm:w-52"
              />
            </div>

            <button
              type="button"
              onClick={fetchProducts}
              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-50"
              title="Refresh products"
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
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto text-gray-300" size={35} />
            <p className="mt-3 font-medium text-gray-600">No products found</p>
            <p className="mt-1 text-sm text-gray-400">Try another search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Product</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Price</th>
                  <th className="px-5 py-4 font-medium">Stock</th>
                  <th className="min-w-[120px] whitespace-nowrap px-5 py-4 font-medium">
                    Status
                  </th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((product) => {
                  const stock = Number(product.stockQuantity ?? 0);

                  return (
                    <tr
                      key={product.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package
                                className="m-auto mt-3 text-gray-400"
                                size={20}
                              />
                            )}
                          </div>
                          <span className="font-medium text-[#252525]">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {product.category?.name || "—"}
                      </td>

                      <td className="px-5 py-4 font-medium text-[#252525]">
                        ${Number(product.price).toFixed(2)}
                      </td>

                      <td className="px-5 py-4 text-gray-600">{stock}</td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${stockStyle(stock)}`}
                        >
                          {getStockStatus(stock)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            title="Edit product"
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-amber-50 hover:text-[#B18A4B]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setProductToDelete(product)}
                            title="Delete product"
                            className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-[#252525]">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {editingProduct
                    ? "Update the selected product information."
                    : "Enter the new product information below."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form
              key={editingProduct?.id ?? "new-product"}
              onSubmit={
                editingProduct ? handleUpdateProduct : handleCreateProduct
              }
              className="space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Product Name
                </label>
                <input
                  name="name"
                  type="text"
                  defaultValue={editingProduct?.name || ""}
                  placeholder="Enter product name"
                  required
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#B18A4B]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  rows="3"
                  defaultValue={editingProduct?.description || ""}
                  placeholder="Describe the product..."
                  required
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#B18A4B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Price ($)
                  </label>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={editingProduct?.price ?? ""}
                    placeholder="0.00"
                    required
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#B18A4B] text-center"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Stock Quantity
                  </label>
                  <input
                    name="stockQuantity"
                    type="number"
                    min="0"
                    defaultValue={editingProduct?.stockQuantity ?? 0}
                    required
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#B18A4B]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Category
                </label>
                <select
                  name="categoryId"
                  defaultValue={editingProduct?.categoryId ?? ""}
                  required
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#B18A4B]"
                >
                  <option value="" disabled>
                    Select a category
                  </option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Image URL
                </label>
                <input
                  name="imageUrl"
                  type="url"
                  defaultValue={editingProduct?.imageUrl || ""}
                  placeholder="https://example.com/image.jpg"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#B18A4B]"
                />
                <p className="mt-1 text-xs text-gray-400">
                  Paste a publicly accessible image URL.
                </p>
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
                  disabled={saving || categories.length === 0}
                  className="rounded-lg bg-[#B18A4B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#96713B] disabled:opacity-50"
                >
                  {saving
                    ? editingProduct
                      ? "Saving Changes..."
                      : "Creating Product..."
                    : editingProduct
                      ? "Save Changes"
                      : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {productToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <Trash2 size={24} className="text-red-500" />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-[#252525]">
              Delete Product?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#252525]">
                {productToDelete.name}
              </span>
              ? This product will no longer be available in your store.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setProductToDelete(null)}
                className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteProduct}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
