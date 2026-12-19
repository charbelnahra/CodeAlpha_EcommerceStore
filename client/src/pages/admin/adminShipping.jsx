import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Truck,
  Package,
  Clock,
  CheckCircle2,
  MapPin,
  UserRound,
  X,
  Pencil,
  CalendarDays,
  Hash,
  Phone,
  Mail,
  AlertCircle,
  Save,
  ChevronDown,
} from "lucide-react";
import { api } from "../../api";

// ============================================================
// HELPERS
// ============================================================

const formatDate = (date) => {
  if (!date) return "Not provided";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatDateInput = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount || 0));

const formatStatus = (status) =>
  status?.charAt(0) + status?.slice(1).toLowerCase();

const STATUS_STYLES = {
  PAID: "bg-blue-50 text-blue-700 border-blue-100",
  SHIPPED: "bg-amber-50 text-amber-700 border-amber-100",
  DELIVERED: "bg-emerald-50 text-emerald-700 border-emerald-100",
  CANCELLED: "bg-red-50 text-red-700 border-red-100",
  PENDING: "bg-gray-100 text-gray-600 border-gray-200",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
      STATUS_STYLES[status] || STATUS_STYLES.PENDING
    }`}
  >
    {formatStatus(status)}
  </span>
);

// ============================================================
// STAT CARD
// ============================================================

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#EAE6DE] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>

          <h3 className="mt-2 text-2xl font-bold text-[#252525]">{value}</h3>

          <p className="mt-1 text-xs text-gray-400">{description}</p>
        </div>

        <div className="rounded-xl bg-[#F7F3EB] p-3 text-[#A78345]">
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function AdminShipping() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);

  const [shippingForm, setShippingForm] = useState({
    shippingCarrier: "",
    trackingNumber: "",
    estimatedDelivery: "",
  });

  const [confirmAction, setConfirmAction] = useState(null);
  const [updating, setUpdating] = useState(false);

  const [notice, setNotice] = useState(null);
  const [error, setError] = useState("");

  // ==========================================================
  // FETCH ORDERS
  // ==========================================================

  const fetchOrders = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api("/orders/admin/all");

      const allOrders = response.orders || [];

      // PENDING and CANCELLED orders cannot receive shipping info.
      const eligibleOrders = allOrders.filter((order) =>
        ["PAID", "SHIPPED", "DELIVERED"].includes(order.status),
      );

      setOrders(eligibleOrders);
    } catch (err) {
      setError(err.message || "Could not load shipping information.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ==========================================================
  // FILTERS
  // ==========================================================

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const customerName = order.shippingFullName || order.user?.name || "";

      const matchesSearch = [
        String(order.id),
        customerName,
        order.user?.email,
        order.shippingCarrier,
        order.trackingNumber,
        order.shippingCity,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(search.toLowerCase()),
        );

      const matchesFilter =
        activeFilter === "ALL" || order.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, activeFilter]);

  // ==========================================================
  // STATISTICS
  // ==========================================================

  const stats = useMemo(() => {
    return {
      total: orders.length,
      awaitingShipment: orders.filter((order) => order.status === "PAID")
        .length,
      shipped: orders.filter((order) => order.status === "SHIPPED").length,
      delivered: orders.filter((order) => order.status === "DELIVERED").length,
    };
  }, [orders]);

  // ==========================================================
  // OPEN SHIPPING EDITOR
  // ==========================================================

  const openEditor = (order) => {
    setEditingOrder(order);

    setShippingForm({
      shippingCarrier: order.shippingCarrier || "",
      trackingNumber: order.trackingNumber || "",
      estimatedDelivery: formatDateInput(order.estimatedDelivery),
    });

    setNotice(null);
  };

  const closeEditor = () => {
    if (updating) return;

    setEditingOrder(null);
    setConfirmAction(null);
  };

  // ==========================================================
  // FORM HANDLING
  // ==========================================================

  const handleFormChange = (field, value) => {
    setShippingForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const requestShippingUpdate = (event) => {
    event.preventDefault();

    if (!editingOrder) return;

    if (!shippingForm.shippingCarrier.trim()) {
      setNotice({
        type: "error",
        message: "Please enter a shipping carrier.",
      });
      return;
    }

    if (!shippingForm.trackingNumber.trim()) {
      setNotice({
        type: "error",
        message: "Please enter a tracking number.",
      });
      return;
    }

    setNotice(null);

    setConfirmAction({
      orderId: editingOrder.id,
      shippingCarrier: shippingForm.shippingCarrier.trim(),
      trackingNumber: shippingForm.trackingNumber.trim(),
      estimatedDelivery: shippingForm.estimatedDelivery,
    });
  };

  // ==========================================================
  // CONFIRM SHIPPING UPDATE
  // ==========================================================

  const confirmShippingUpdate = async () => {
    if (!confirmAction || updating) return;

    try {
      setUpdating(true);
      setNotice(null);

      const payload = {
        shippingCarrier: confirmAction.shippingCarrier,
        trackingNumber: confirmAction.trackingNumber,
      };

      // Only send the date when one has been entered.
      // An empty field leaves the existing estimated date unchanged.
      if (confirmAction.estimatedDelivery) {
        payload.estimatedDelivery = new Date(
          `${confirmAction.estimatedDelivery}T12:00:00`,
        ).toISOString();
      }

      const response = await api(`/shipping/${confirmAction.orderId}`, {
        method: "PATCH",
        body: payload,
      });

      const updatedShipment = response.shipment;

      setOrders((previous) =>
        previous.map((order) =>
          order.id === confirmAction.orderId
            ? {
                ...order,
                ...updatedShipment,
              }
            : order,
        ),
      );

      setSelectedOrder((previous) =>
        previous?.id === confirmAction.orderId
          ? {
              ...previous,
              ...updatedShipment,
            }
          : previous,
      );

      setEditingOrder(null);
      setConfirmAction(null);

      setNotice({
        type: "success",
        message:
          response.message || "Shipping information updated successfully.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        message: err.message || "Could not update shipping information.",
      });

      setConfirmAction(null);
    } finally {
      setUpdating(false);
    }
  };

  // ==========================================================
  // ORDER DETAILS
  // ==========================================================

  const openDetails = (order) => {
    setSelectedOrder(order);
  };

  const closeDetails = () => {
    setSelectedOrder(null);
  };

  // ==========================================================
  // LOADING STATE
  // ==========================================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="animate-spin text-[#A78345]" size={30} />
          <p className="text-sm text-gray-500">
            Loading shipping information...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="space-y-7">
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Truck className="text-[#A78345]" size={25} />

            <h1 className="text-2xl font-bold text-[#252525]">
              Shipping Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Manage shipment details, tracking numbers, and estimated delivery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE6DE] bg-white px-4 py-2.5 text-sm font-semibold text-[#333] transition hover:bg-[#F8F6F2] disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* NOTICE */}

      {notice && (
        <div
          className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertCircle size={19} />
          )}

          <span>{notice.message}</span>

          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-auto rounded-lg p-1 hover:bg-black/5"
            aria-label="Dismiss notice"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ERROR */}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={19} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => fetchOrders(true)}
            className="ml-auto font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Shipments"
          value={stats.total}
          description="Eligible orders"
          icon={Package}
        />

        <StatCard
          title="Awaiting Shipment"
          value={stats.awaitingShipment}
          description="Paid orders"
          icon={Clock}
        />

        <StatCard
          title="In Transit"
          value={stats.shipped}
          description="Currently shipped"
          icon={Truck}
        />

        <StatCard
          title="Delivered"
          value={stats.delivered}
          description="Successfully delivered"
          icon={CheckCircle2}
        />
      </div>

      {/* SHIPPING TABLE */}

      <div className="overflow-hidden rounded-2xl border border-[#EAE6DE] bg-white shadow-sm">
        {/* TABLE HEADER */}

        <div className="flex flex-col gap-4 border-b border-[#EEEAE3] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#252525]">Shipments</h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredOrders.length} shipment
              {filteredOrders.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* SEARCH */}

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search shipments..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#EAE6DE] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#B18A4B] sm:w-64"
              />
            </div>

            {/* FILTER */}

            <div className="relative">
              <select
                value={activeFilter}
                onChange={(event) => setActiveFilter(event.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-[#EAE6DE] bg-white px-4 pr-10 text-sm outline-none transition focus:border-[#B18A4B] sm:w-44"
              >
                <option value="ALL">All shipments</option>
                <option value="PAID">Awaiting shipment</option>
                <option value="SHIPPED">In transit</option>
                <option value="DELIVERED">Delivered</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* TABLE */}

        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="rounded-2xl bg-[#F7F3EB] p-5 text-[#A78345]">
              <Truck size={30} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-[#252525]">
              No shipments found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              There are no shipments matching your search or selected filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[#FAF9F6]">
                <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Carrier</th>
                  <th className="px-5 py-4">Tracking Number</th>
                  <th className="px-5 py-4">Estimated Delivery</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EDE7]">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-[#FCFBF9]">
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => openDetails(order)}
                        className="font-bold text-[#A78345] hover:underline"
                      >
                        #{order.id}
                      </button>

                      <p className="mt-1 text-xs text-gray-400">
                        {formatDate(order.createdAt)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#333]">
                        {order.shippingFullName ||
                          order.user?.name ||
                          "Customer"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {order.user?.email || "No email"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-700">
                        {order.shippingCarrier || "Not assigned"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-mono text-sm text-gray-600">
                        {order.trackingNumber || "Not assigned"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-600">
                        {formatDate(order.estimatedDelivery)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(order)}
                          title="View shipment"
                          className="rounded-lg border border-[#EAE6DE] p-2.5 text-gray-500 transition hover:border-[#B18A4B] hover:bg-[#F7F3EB] hover:text-[#A78345]"
                        >
                          <Search size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditor(order)}
                          title="Edit shipping information"
                          className="rounded-lg bg-[#F7F3EB] p-2.5 text-[#A78345] transition hover:bg-[#EEE5D5]"
                        >
                          <Pencil size={16} />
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

      {/* ======================================================
          ORDER DETAILS MODAL
      ====================================================== */}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDetails();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEEAE3] p-5">
              <div>
                <h2 className="text-xl font-bold text-[#252525]">
                  Shipment #{selectedOrder.id}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Order and delivery information
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {/* STATUS */}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusBadge status={selectedOrder.status} />

                <span className="text-sm text-gray-500">
                  Ordered {formatDate(selectedOrder.createdAt)}
                </span>
              </div>

              {/* CUSTOMER */}

              <div className="rounded-xl border border-[#EEEAE3] p-4">
                <h3 className="mb-4 flex items-center gap-2 font-bold text-[#333]">
                  <UserRound size={18} className="text-[#A78345]" />
                  Customer Information
                </h3>

                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Full Name</p>
                    <p className="mt-1 font-medium text-gray-700">
                      {selectedOrder.shippingFullName ||
                        selectedOrder.user?.name ||
                        "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="mt-1 font-medium text-gray-700">
                      {selectedOrder.user?.email || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Phone</p>
                    <p className="mt-1 font-medium text-gray-700">
                      {selectedOrder.shippingPhone || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>

              {/* ADDRESS */}

              <div className="rounded-xl border border-[#EEEAE3] p-4">
                <h3 className="mb-4 flex items-center gap-2 font-bold text-[#333]">
                  <MapPin size={18} className="text-[#A78345]" />
                  Delivery Address
                </h3>

                <p className="text-sm leading-6 text-gray-600">
                  {selectedOrder.shippingStreet || "Street not provided"}
                  <br />
                  {selectedOrder.shippingCity || ""}
                  {selectedOrder.shippingPostalCode
                    ? `, ${selectedOrder.shippingPostalCode}`
                    : ""}
                  <br />
                  {selectedOrder.shippingCountry || ""}
                </p>
              </div>

              {/* SHIPPING */}

              <div className="rounded-xl border border-[#EEEAE3] p-4">
                <h3 className="mb-4 flex items-center gap-2 font-bold text-[#333]">
                  <Truck size={18} className="text-[#A78345]" />
                  Shipping Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-400">Carrier</p>
                    <p className="mt-1 font-semibold text-gray-700">
                      {selectedOrder.shippingCarrier || "Not assigned"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Tracking Number</p>
                    <p className="mt-1 font-semibold text-gray-700">
                      {selectedOrder.trackingNumber || "Not assigned"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Estimated Delivery</p>
                    <p className="mt-1 font-semibold text-gray-700">
                      {formatDate(selectedOrder.estimatedDelivery)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Shipped At</p>
                    <p className="mt-1 font-semibold text-gray-700">
                      {formatDate(selectedOrder.shippedAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Delivered At</p>
                    <p className="mt-1 font-semibold text-gray-700">
                      {formatDate(selectedOrder.deliveredAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* ORDER TOTAL */}

              <div className="flex items-center justify-between rounded-xl bg-[#F8F6F2] p-4">
                <span className="text-sm font-semibold text-gray-600">
                  Order Total
                </span>

                <span className="text-lg font-bold text-[#A78345]">
                  {formatPrice(selectedOrder.totalAmount)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  closeDetails();
                  openEditor(selectedOrder);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#252525] px-4 py-3 font-semibold text-white transition hover:bg-[#3A3A3A]"
              >
                <Pencil size={17} />
                Edit Shipping Information
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          EDIT SHIPPING MODAL
      ====================================================== */}

      {editingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEditor();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEEAE3] p-5">
              <div>
                <h2 className="text-xl font-bold text-[#252525]">
                  Update Shipment
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Order #{editingOrder.id}
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditor}
                disabled={updating}
                className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={requestShippingUpdate} className="space-y-5 p-5">
              <div className="rounded-xl bg-[#F8F6F2] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#333]">
                      Shipment status
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Status is managed from the Orders page.
                    </p>
                  </div>

                  <StatusBadge status={editingOrder.status} />
                </div>
              </div>

              {/* CARRIER */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Shipping Carrier
                </label>

                <div className="relative">
                  <Truck
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="e.g. Aramex, DHL, LibanPost"
                    value={shippingForm.shippingCarrier}
                    onChange={(event) =>
                      handleFormChange("shippingCarrier", event.target.value)
                    }
                    className="h-12 w-full rounded-xl border border-[#EAE6DE] pl-10 pr-4 text-sm outline-none transition focus:border-[#B18A4B]"
                  />
                </div>
              </div>

              {/* TRACKING NUMBER */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Tracking Number
                </label>

                <div className="relative">
                  <Hash
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="Enter tracking number"
                    value={shippingForm.trackingNumber}
                    onChange={(event) =>
                      handleFormChange("trackingNumber", event.target.value)
                    }
                    className="h-12 w-full rounded-xl border border-[#EAE6DE] pl-10 pr-4 text-sm outline-none transition focus:border-[#B18A4B]"
                  />
                </div>
              </div>

              {/* ESTIMATED DELIVERY */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Estimated Delivery Date
                </label>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="date"
                    value={shippingForm.estimatedDelivery}
                    onChange={(event) =>
                      handleFormChange("estimatedDelivery", event.target.value)
                    }
                    className="h-12 w-full rounded-xl border border-[#EAE6DE] pl-10 pr-4 text-sm outline-none transition focus:border-[#B18A4B]"
                  />
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  Leave empty to keep the current estimated delivery date
                  unchanged.
                </p>
              </div>

              {/* BUTTONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-[#EEEAE3] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={updating}
                  className="rounded-xl border border-[#EAE6DE] px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updating}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#252525] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3A3A3A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={17} />
                  Review Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================
          CONFIRMATION MODAL
      ====================================================== */}

      {confirmAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F3EB] text-[#A78345]">
              <Truck size={27} />
            </div>

            <h2 className="mt-5 text-center text-xl font-bold text-[#252525]">
              Confirm Shipping Update
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              Are you sure you want to update the shipping information for order
              #{confirmAction.orderId}?
            </p>

            <div className="mt-5 space-y-3 rounded-xl bg-[#F8F6F2] p-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Carrier</span>
                <span className="text-right font-semibold text-gray-800">
                  {confirmAction.shippingCarrier}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Tracking number</span>
                <span className="break-all text-right font-semibold text-gray-800">
                  {confirmAction.trackingNumber}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Estimated delivery</span>
                <span className="text-right font-semibold text-gray-800">
                  {confirmAction.estimatedDelivery
                    ? formatDate(`${confirmAction.estimatedDelivery}T12:00:00`)
                    : "Unchanged"}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                disabled={updating}
                onClick={() => setConfirmAction(null)}
                className="flex-1 rounded-xl border border-[#EAE6DE] px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Go Back
              </button>

              <button
                type="button"
                disabled={updating}
                onClick={confirmShippingUpdate}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#252525] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3A3A3A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updating ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Confirm Update
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
