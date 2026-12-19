import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  ChevronDown,
  MapPin,
  UserRound,
  CreditCard,
  CalendarDays,
  AlertCircle,
} from "lucide-react";
import { api } from "../../api";

const STATUSES = [
  "ALL",
  "PENDING",
  "PAID",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const STATUS_STYLES = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  PAID: "bg-blue-50 text-blue-700 border-blue-200",
  SHIPPED: "bg-violet-50 text-violet-700 border-violet-200",
  DELIVERED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

const NEXT_STATUSES = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const formatPrice = (amount) => `$${Number(amount || 0).toFixed(2)}`;

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

const formatStatus = (status) =>
  status ? status.charAt(0) + status.slice(1).toLowerCase() : "Unknown";

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        STATUS_STYLES[status] || "bg-gray-50 text-gray-600 border-gray-200"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#77736C]">{title}</p>
        <div className="rounded-xl bg-[#F6F2EA] p-2.5 text-[#A78345]">
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 text-2xl font-semibold text-[#252525]">{value}</p>
      <p className="mt-1 text-xs text-[#96918A]">{description}</p>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingOrder, setUpdatingOrder] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");

  const [newStatus, setNewStatus] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  const fetchOrders = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      const data = await api("/orders/admin/all");
      setOrders(data.orders || []);
    } catch (error) {
      setNotice(error.message || "Failed to load orders.");
      setNoticeType("error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        activeFilter === "ALL" || order.status === activeFilter;

      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        !searchValue ||
        String(order.id).includes(searchValue) ||
        order.user?.name?.toLowerCase().includes(searchValue) ||
        order.user?.email?.toLowerCase().includes(searchValue) ||
        order.shippingFullName?.toLowerCase().includes(searchValue);

      return matchesStatus && matchesSearch;
    });
  }, [orders, activeFilter, search]);

  const statistics = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((o) => o.status === "PENDING").length,
      shipped: orders.filter((o) => o.status === "SHIPPED").length,
      delivered: orders.filter((o) => o.status === "DELIVERED").length,
    }),
    [orders],
  );

  const updateStatus = (order, status) => {
    if (!NEXT_STATUSES[order.status]?.includes(status)) return;

    setNewStatus(status);
    setConfirmAction(order);
  };

  const confirmStatusUpdate = async () => {
    if (!confirmAction || !newStatus) return;

    const order = confirmAction;

    try {
      setUpdatingOrder(true);
      setNotice("");

      const data = await api(`/orders/${order.id}/status`, {
        method: "PATCH",
        body: { status: newStatus },
      });

      const updatedOrder = data.order;

      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id ? { ...item, ...updatedOrder } : item,
        ),
      );

      setSelectedOrder((previous) =>
        previous?.id === order.id ? { ...previous, ...updatedOrder } : previous,
      );

      setNotice(data.message || "Order status updated successfully.");
      setNoticeType("success");
      setConfirmAction(null);
      setNewStatus("");
    } catch (error) {
      setNotice(error.message || "Failed to update order status.");
      setNoticeType("error");
    } finally {
      setUpdatingOrder(false);
    }
  };

  const openOrder = (order) => {
    setSelectedOrder(order);
    setNewStatus("");
    setNotice("");
  };

  const closeOrder = () => {
    if (updatingOrder) return;
    setSelectedOrder(null);
    setNewStatus("");
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px]">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A78345]">
              Store Management
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-[#252525]">
              Orders
            </h1>
            <p className="mt-2 text-sm text-[#858078]">
              Manage customer orders and track their progress.
            </p>
          </div>

          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DFD4] bg-white px-4 py-3 text-sm font-medium text-[#45413B] transition hover:bg-[#F5F1E9] disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Notice */}
        {notice && (
          <div
            className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              noticeType === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-[#E5DFD4] bg-white text-[#555047]"
            }`}
          >
            <span>{notice}</span>
            <button onClick={() => setNotice("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={statistics.total}
            icon={ShoppingBag}
            description="All orders received"
          />
          <StatCard
            title="Pending"
            value={statistics.pending}
            icon={Clock}
            description="Awaiting processing"
          />
          <StatCard
            title="Shipped"
            value={statistics.shipped}
            icon={Truck}
            description="Currently on the way"
          />
          <StatCard
            title="Delivered"
            value={statistics.delivered}
            icon={CheckCircle2}
            description="Successfully completed"
          />
        </div>

        {/* Orders table */}
        <div className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-sm">
          <div className="border-b border-[#EEEAE3] p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-semibold text-[#292723]">
                  All Orders
                </h2>
                <p className="mt-1 text-sm text-[#918B82]">
                  {filteredOrders.length} orders found
                </p>
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999187]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order or customer..."
                  className="w-full rounded-xl border border-[#E7E1D7] bg-[#FCFBF9] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#B18A4B]"
                />
              </div>
            </div>

            {/* Status filters */}
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {STATUSES.map((status) => (
                <button
                  key={status}
                  onClick={() => setActiveFilter(status)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                    activeFilter === status
                      ? "bg-[#2B2925] text-white"
                      : "bg-[#F5F2ED] text-[#777168] hover:bg-[#EDE8DF]"
                  }`}
                >
                  {status === "ALL" ? "All Orders" : formatStatus(status)}
                  {status === "ALL" && ` (${orders.length})`}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <RefreshCw className="animate-spin text-[#A78345]" size={25} />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Package size={35} className="mb-3 text-[#B5ADA1]" />
              <h3 className="font-semibold text-[#37332D]">No orders found</h3>
              <p className="mt-1 text-sm text-[#918B82]">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#8C857A]">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Order</th>
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Items</th>
                    <th className="px-6 py-4 font-semibold">Total</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EDE7]">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-[#FCFBF9]"
                    >
                      <td className="px-6 py-5">
                        <span className="font-semibold text-[#33302B]">
                          #{order.id}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-medium text-[#37332D]">
                          {order.user?.name ||
                            order.shippingFullName ||
                            "Customer"}
                        </p>
                        <p className="mt-1 text-xs text-[#918B82]">
                          {order.user?.email || "—"}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-[#716B62]">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-6 py-5 text-sm text-[#716B62]">
                        {order.items?.length || 0} items
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-[#37332D]">
                        {formatPrice(order.totalAmount)}
                      </td>

                      <td className="px-6 py-5">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          onClick={() => openOrder(order)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E8E1D6] px-3 py-2 text-xs font-semibold text-[#6F5A38] transition hover:bg-[#F6F2EA]"
                        >
                          <Eye size={15} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px] sm:p-6"
          onClick={closeOrder}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EEEAE3] bg-white px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A78345]">
                  Order Details
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#292723]">
                  Order #{selectedOrder.id}
                </h2>
              </div>
              <button
                onClick={closeOrder}
                disabled={updatingOrder}
                className="rounded-full p-2 text-[#777168] transition hover:bg-[#F4F1EB]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Status and date */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusBadge status={selectedOrder.status} />
                <span className="flex items-center gap-2 text-sm text-[#858078]">
                  <CalendarDays size={16} />
                  {formatDate(selectedOrder.createdAt)}
                </span>
              </div>

              {/* Customer and shipping */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#ECE7DE] p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#37332D]">
                    <UserRound size={17} className="text-[#A78345]" />
                    Customer
                  </h3>
                  <p className="text-sm font-medium text-[#37332D]">
                    {selectedOrder.user?.name ||
                      selectedOrder.shippingFullName ||
                      "Customer"}
                  </p>
                  <p className="mt-1 break-all text-sm text-[#858078]">
                    {selectedOrder.user?.email || "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-[#ECE7DE] p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#37332D]">
                    <MapPin size={17} className="text-[#A78345]" />
                    Shipping Address
                  </h3>
                  <p className="text-sm font-medium text-[#37332D]">
                    {selectedOrder.shippingFullName || "—"}
                  </p>
                  <p className="mt-1 text-sm text-[#858078]">
                    {selectedOrder.shippingPhone || "—"}
                  </p>
                  <p className="mt-1 text-sm text-[#858078]">
                    {[
                      selectedOrder.shippingStreet,
                      selectedOrder.shippingCity,
                      selectedOrder.shippingPostalCode,
                      selectedOrder.shippingCountry,
                    ]
                      .filter(Boolean)
                      .join(", ") || "No address provided"}
                  </p>
                </div>
              </div>

              {/* Products */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-[#37332D]">
                  Ordered Products
                </h3>
                <div className="divide-y divide-[#EEEAE3] rounded-xl border border-[#ECE7DE]">
                  {(selectedOrder.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#37332D]">
                          {item.productNameSnapshot ||
                            item.product?.name ||
                            "Product"}
                        </p>
                        <p className="mt-1 text-xs text-[#918B82]">
                          Quantity: {item.quantity} ×{" "}
                          {formatPrice(item.priceAtPurchase)}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-[#37332D]">
                        {formatPrice(
                          Number(item.priceAtPurchase) * item.quantity,
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment and total */}
              <div className="rounded-xl bg-[#FAF9F6] p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#37332D]">
                  <CreditCard size={17} className="text-[#A78345]" />
                  Payment & Summary
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3 text-[#777168]">
                    <span>Coupon</span>
                    <span>{selectedOrder.couponCode || "None"}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-[#777168]">
                    <span>Discount</span>
                    <span>-{formatPrice(selectedOrder.discountAmount)}</span>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-[#E8E1D6] pt-3 font-semibold text-[#292723]">
                    <span>Total</span>
                    <span>{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </div>

                {selectedOrder.payments?.length > 0 ? (
                  <div className="mt-4 border-t border-[#E8E1D6] pt-3">
                    {selectedOrder.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex flex-wrap justify-between gap-2 text-xs text-[#777168]"
                      >
                        <span>
                          {payment.provider || "Payment"} —{" "}
                          {payment.status || "Unknown"}
                        </span>
                        <span>{formatPrice(payment.amount)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-[#918B82]">
                    No payment record found.
                  </p>
                )}
              </div>

              {/* Update status */}
              <div className="border-t border-[#EEEAE3] pt-5">
                <h3 className="mb-3 text-sm font-semibold text-[#37332D]">
                  Update Order Status
                </h3>

                {NEXT_STATUSES[selectedOrder.status]?.length > 0 ? (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        disabled={updatingOrder}
                        className="w-full appearance-none rounded-xl border border-[#E5DFD4] bg-white px-4 py-3 pr-10 text-sm outline-none focus:border-[#A78345]"
                      >
                        <option value="">Select new status</option>
                        {NEXT_STATUSES[selectedOrder.status].map((status) => (
                          <option key={status} value={status}>
                            {formatStatus(status)}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={17}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#858078]"
                      />
                    </div>

                    <button
                      disabled={updatingOrder || !newStatus}
                      onClick={() => updateStatus(selectedOrder, newStatus)}
                      className="rounded-xl bg-[#2B2925] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A78345] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Update Status
                    </button>
                  </div>
                ) : (
                  <p className="rounded-xl bg-[#F6F3EE] p-4 text-sm text-[#858078]">
                    This order has reached its final status. No further status
                    updates are available.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom confirmation modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full ${
                newStatus === "CANCELLED"
                  ? "bg-red-50 text-red-600"
                  : "bg-amber-50 text-amber-600"
              }`}
            >
              <AlertCircle size={24} />
            </div>

            <h2 className="mt-4 text-xl font-semibold text-[#292723]">
              {newStatus === "CANCELLED"
                ? "Cancel this order?"
                : "Confirm status update"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#777168]">
              Are you sure you want to change order{" "}
              <strong>#{confirmAction.id}</strong> from{" "}
              <strong>{formatStatus(confirmAction.status)}</strong> to{" "}
              <strong>{formatStatus(newStatus)}</strong>?
              {newStatus === "CANCELLED" &&
                " This action will cancel the order and restore its stock according to your backend logic."}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setConfirmAction(null);
                  setNewStatus("");
                }}
                disabled={updatingOrder}
                className="rounded-xl border border-[#E5DFD4] px-4 py-2.5 text-sm font-semibold text-[#555047] transition hover:bg-[#F6F3EE] disabled:opacity-50"
              >
                Keep Order
              </button>

              <button
                onClick={confirmStatusUpdate}
                disabled={updatingOrder}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${
                  newStatus === "CANCELLED"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-[#2B2925] hover:bg-[#A78345]"
                }`}
              >
                {updatingOrder ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
