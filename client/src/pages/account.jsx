import { useEffect, useState } from "react";
import { useAuth } from "../auth/authContext";
import { api } from "../api";
import OrderTracking from "./ordertracking";
import { Heart, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function Account() {
  const { user } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setError("");
      const data = await api("/orders");
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || "Could not load your orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openOrderDetails = async (orderId) => {
    try {
      setDetailsLoading(true);
      setError("");

      const data = await api(`/orders/${orderId}`);
      setSelectedOrder(data.order || data);
    } catch (err) {
      setError(err.message || "Could not load order details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const cancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setError("");

      await api(`/orders/${orderId}/cancel`, {
        method: "PATCH",
      });

      await loadOrders();

      if (selectedOrder?.id === orderId) {
        await openOrderDetails(orderId);
      }
    } catch (err) {
      setError(err.message || "Could not cancel this order.");
    } finally {
      setCancelling(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatPrice = (amount) => {
    return `$${Number(amount || 0).toFixed(2)}`;
  };

  const statusStyle = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-green-100 text-green-700";
      case "SHIPPED":
        return "bg-blue-100 text-blue-700";
      case "PAID":
        return "bg-purple-100 text-purple-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const data = await api("/wishlist");
        setFavorites(data.wishlist || []);
      } catch (err) {
        console.error("Could not load favorites:", err);
      } finally {
        setFavoritesLoading(false);
      }
    };

    loadFavorites();
  }, []);

  const removeFavorite = async (productId) => {
    try {
      await api(`/wishlist/${productId}`, {
        method: "DELETE",
      });

      setFavorites((prev) =>
        prev.filter((item) => item.productId !== productId),
      );
    } catch (err) {
      alert(err.message || "Could not remove favorite.");
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-12 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Page Heading */}
        <div className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-[#B18A4B]">
            My Account
          </p>

          <h1 className="text-3xl font-semibold text-[#292929] sm:text-4xl">
            Welcome back, {user?.name || "Customer"}
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Manage your account and keep track of your orders.
          </p>
        </div>

        {/* Account Information */}
        <section className="mb-10 rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-[#292929]">
            Account Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="mt-1 font-medium text-[#292929]">
                {user?.name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-1 font-medium text-[#292929]">
                {user?.email || "Not available"}
              </p>
            </div>
          </div>
        </section>

        {/* My Favorites */}
        <section className="mb-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Heart size={20} className="text-[#B18A4B]" />
                <h2 className="text-2xl font-semibold text-[#292929]">
                  My Favorites
                </h2>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Products you've saved for later.
              </p>
            </div>

            <span className="rounded-full bg-[#EEE8DD] px-4 py-2 text-sm font-medium text-[#8F754F]">
              {favorites.length} Saved
            </span>
          </div>

          {favoritesLoading ? (
            <div className="rounded-2xl border border-[#EAE5DC] bg-white p-8 text-center text-gray-500">
              Loading favorites...
            </div>
          ) : favorites.length === 0 ? (
            <div className="rounded-2xl border border-[#EAE5DC] bg-white p-10 text-center">
              <Heart size={32} className="mx-auto text-gray-300" />

              <h3 className="mt-4 font-semibold text-[#292929]">
                No favorites yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Save products you love and find them here.
              </p>

              <Link
                to="/products"
                className="mt-5 inline-block rounded-full bg-[#292929] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#B18A4B]"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((item) => {
                const product = item.product;

                if (!product) return null;

                const image =
                  product.images?.[0]?.url ||
                  product.images?.[0]?.imageUrl ||
                  product.imageUrl ||
                  "";

                return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-sm"
                  >
                    <Link
                      to={`/products/${product.id}`}
                      className="block aspect-[4/3] bg-[#F5F3EF]"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm font-semibold tracking-widest text-gray-400">
                          SHTERI
                        </div>
                      )}
                    </Link>

                    <div className="p-4">
                      <h3 className="font-semibold text-[#292929]">
                        {product.name}
                      </h3>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-semibold text-[#8F754F]">
                          ${Number(product.price).toFixed(2)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeFavorite(item.productId)}
                          aria-label="Remove from favorites"
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8F5F0] text-gray-500 transition hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <Link
                        to={`/products/${product.id}`}
                        className="mt-4 block rounded-full border border-[#D7B377] py-2.5 text-center text-sm font-medium text-[#8F754F] transition hover:bg-[#D7B377] hover:text-white"
                      >
                        View Product
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Orders */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-[#292929]">
                My Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View and manage your purchases.
              </p>
            </div>

            <span className="rounded-full bg-[#EEE8DD] px-4 py-2 text-sm font-medium text-[#8F754F]">
              {orders.length} Orders
            </span>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-[#EAE5DC] bg-white p-10 text-center text-gray-500">
              Loading your orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-[#EAE5DC] bg-white px-6 py-14 text-center">
              <h3 className="text-lg font-semibold text-[#292929]">
                No orders yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Your purchases will appear here once you place an order.
              </p>
              <a
                href="/products"
                className="mt-6 inline-block rounded-full bg-[#292929] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#B18A4B]"
              >
                Start Shopping
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-gray-400">
                        Order Number
                      </p>
                      <h3 className="mt-1 font-semibold text-[#292929]">
                        #{order.id}
                      </h3>
                      <p className="mt-2 text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Total</p>
                      <p className="mt-1 text-lg font-semibold text-[#292929]">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>

                    <div>
                      <span
                        className={`inline-block rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(
                          order.status,
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openOrderDetails(order.id)}
                      className="rounded-full border border-[#D7B377] px-5 py-2.5 text-sm font-medium text-[#8F754F] transition hover:bg-[#D7B377] hover:text-white"
                    >
                      View Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Selected Order Details */}
        {selectedOrder && (
          <section className="mt-10 rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#B18A4B]">
                  Order Details
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#292929]">
                  Order #{selectedOrder.id}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-sm text-gray-500 transition hover:text-[#B18A4B]"
              >
                Close
              </button>
            </div>

            {detailsLoading ? (
              <p className="text-sm text-gray-500">Loading details...</p>
            ) : (
              <>
                <div className="mb-8">
                  <OrderTracking
                    status={selectedOrder.status}
                    paymentMethod={selectedOrder.payments?.[0]?.provider}
                    paymentStatus={selectedOrder.payments?.[0]?.status}
                  />
                </div>
                {/* Shipping Information */}
                <div className="mb-8">
                  <h3 className="mb-4 font-semibold text-[#292929]">
                    Shipping Information
                  </h3>

                  <div className="grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-gray-400">Full Name</p>
                      <p className="mt-1 text-[#292929]">
                        {selectedOrder.shippingFullName}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Phone</p>
                      <p className="mt-1 text-[#292929]">
                        {selectedOrder.shippingPhone}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Street</p>
                      <p className="mt-1 text-[#292929]">
                        {selectedOrder.shippingStreet}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">City</p>
                      <p className="mt-1 text-[#292929]">
                        {selectedOrder.shippingCity}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Country</p>
                      <p className="mt-1 text-[#292929]">
                        {selectedOrder.shippingCountry}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Postal Code</p>
                      <p className="mt-1 text-[#292929]">
                        {selectedOrder.shippingPostalCode || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Purchased Products */}
                <div className="border-t border-[#EAE5DC] pt-6">
                  <h3 className="mb-4 font-semibold text-[#292929]">
                    Purchased Products
                  </h3>

                  <div className="space-y-4">
                    {selectedOrder.items?.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 border-b border-[#F0EDE7] pb-4 last:border-0"
                      >
                        <div>
                          <p className="font-medium text-[#292929]">
                            {item.product?.name || "Product"}
                          </p>
                          <p className="mt-1 text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="font-medium text-[#292929]">
                          {formatPrice(
                            Number(item.price ?? item.product?.price ?? 0) *
                              item.quantity,
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Total */}
                <div className="mt-6 flex items-center justify-between border-t border-[#EAE5DC] pt-5">
                  <span className="font-semibold text-[#292929]">
                    Order Total
                  </span>
                  <span className="text-xl font-semibold text-[#292929]">
                    {formatPrice(selectedOrder.totalAmount)}
                  </span>
                </div>

                {/* Cancel Order */}
                {selectedOrder.status === "PENDING" && (
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={() => cancelOrder(selectedOrder.id)}
                    className="mt-6 rounded-full border border-red-200 px-6 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {cancelling ? "Cancelling..." : "Cancel Order"}
                  </button>
                )}
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
