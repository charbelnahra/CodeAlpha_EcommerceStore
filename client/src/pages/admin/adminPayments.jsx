import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  Search,
  RefreshCw,
  Eye,
  X,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import { api } from "../../api";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString();
};

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  SUCCEEDED: "bg-green-50 text-green-700 border-green-200",
  FAILED: "bg-red-50 text-red-700 border-red-200",
  REFUNDED: "bg-purple-50 text-purple-700 border-purple-200",
};

const getAvailableStatuses = (status) => {
  const transitions = {
    PENDING: ["SUCCEEDED", "FAILED"],
    FAILED: ["SUCCEEDED"],
    SUCCEEDED: ["REFUNDED"],
    REFUNDED: [],
  };

  return transitions[status] || [];
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || "bg-gray-50 text-gray-600 border-gray-200"
      }`}
    >
      {status || "UNKNOWN"}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className="rounded-xl bg-[#f5f0e8] p-3 text-[#9b7947]">
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api("/payments/admin/all");
      setPayments(data.payments || []);
    } catch (err) {
      setError(err.message || "Failed to load payments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const statistics = useMemo(() => {
    const succeeded = payments.filter(
      (payment) => payment.status === "SUCCEEDED",
    );
    const pending = payments.filter((payment) => payment.status === "PENDING");
    const failed = payments.filter((payment) => payment.status === "FAILED");
    const refunded = payments.filter(
      (payment) => payment.status === "REFUNDED",
    );

    return {
      total: payments.length,
      succeeded: succeeded.length,
      pending: pending.length,
      failed: failed.length,
      refunded: refunded.length,
      successfulAmount: succeeded.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0,
      ),
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const customerName = payment.order?.user?.name || "";
      const customerEmail = payment.order?.user?.email || "";
      const orderId = String(payment.orderId || payment.order?.id || "");
      const paymentId = String(payment.id || "");
      const provider = payment.provider || "";

      const matchesSearch =
        !term ||
        paymentId.toLowerCase().includes(term) ||
        orderId.toLowerCase().includes(term) ||
        customerName.toLowerCase().includes(term) ||
        customerEmail.toLowerCase().includes(term) ||
        provider.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" || payment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  const updateStatus = (payment, newStatus) => {
    const allowedStatuses = getAvailableStatuses(payment.status);

    if (!allowedStatuses.includes(newStatus)) return;

    setConfirmAction({ payment, newStatus });
  };

  const confirmStatusUpdate = async () => {
    if (!confirmAction) return;

    const { payment, newStatus } = confirmAction;

    try {
      setUpdatingId(payment.id);
      setError("");

      const data = await api(`/payments/admin/${payment.id}/status`, {
        method: "PATCH",
        body: { status: newStatus },
      });

      setPayments((previous) =>
        previous.map((item) => (item.id === payment.id ? data.payment : item)),
      );

      setSelectedPayment((previous) =>
        previous?.id === payment.id ? data.payment : previous,
      );

      setConfirmAction(null);
    } catch (err) {
      setError(err.message || "Failed to update payment status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getCustomerName = (payment) =>
    payment.order?.user?.name || "Unknown customer";

  const getCustomerEmail = (payment) => payment.order?.user?.email || "—";

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#9b7947]">STORE MANAGEMENT</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">Payments</h1>
          <p className="mt-2 text-sm text-gray-500">
            Monitor transactions and manage payment statuses.
          </p>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Payments"
          value={statistics.total}
          icon={CreditCard}
          description="All recorded transactions"
        />
        <StatCard
          title="Successful Payments"
          value={statistics.succeeded}
          icon={CheckCircle2}
          description={
            formatCurrency(statistics.successfulAmount) + " successful"
          }
        />
        <StatCard
          title="Pending Payments"
          value={statistics.pending}
          icon={Clock}
          description="Awaiting payment confirmation"
        />
        <StatCard
          title="Failed / Refunded"
          value={statistics.failed + statistics.refunded}
          icon={RotateCcw}
          description={`${statistics.failed} failed · ${statistics.refunded} refunded`}
        />
      </div>

      {/* Payment table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Transactions
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredPayments.length} payment
              {filteredPayments.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search payments..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#b08d57] sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#b08d57]"
            >
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="SUCCEEDED">Succeeded</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw className="animate-spin text-[#9b7947]" size={28} />
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <CreditCard size={38} className="text-gray-300" />
            <h3 className="mt-4 font-semibold text-gray-800">
              No payments found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Payments will appear here when customers place orders.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Payment</th>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Order</th>
                  <th className="px-5 py-4 font-semibold">Provider</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-900">
                      #{payment.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-800">
                        {getCustomerName(payment)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {getCustomerEmail(payment)}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-gray-700">
                      #{payment.orderId || payment.order?.id}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {payment.provider?.replaceAll("_", " ") || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-gray-900">
                      {formatCurrency(payment.amount)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={payment.status} />
                    </td>

                    <td className="px-5 py-4 text-xs text-gray-500">
                      {formatDate(payment.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedPayment(payment)}
                          title="View details"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100"
                        >
                          <Eye size={17} />
                        </button>

                        {getAvailableStatuses(payment.status).length > 0 && (
                          <select
                            value=""
                            disabled={updatingId === payment.id}
                            onChange={(e) => {
                              if (e.target.value) {
                                updateStatus(payment, e.target.value);
                              }
                            }}
                            className="max-w-36 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#b08d57] disabled:opacity-50"
                          >
                            <option value="">
                              {updatingId === payment.id
                                ? "Updating..."
                                : "Update status"}
                            </option>
                            {getAvailableStatuses(payment.status).map(
                              (status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ),
                            )}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment details modal */}
      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <p className="text-sm text-gray-500">Transaction details</p>
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  Payment #{selectedPayment.id}
                </h2>
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              <div className="flex flex-col gap-4 rounded-xl bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-500">Payment amount</p>
                  <p className="mt-1 text-3xl font-bold text-gray-900">
                    {formatCurrency(selectedPayment.amount)}
                  </p>
                </div>
                <StatusBadge status={selectedPayment.status} />
              </div>

              <div>
                <h3 className="mb-3 font-bold text-gray-900">
                  Payment information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Payment ID</p>
                    <p className="mt-1 text-sm font-semibold">
                      #{selectedPayment.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Order ID</p>
                    <p className="mt-1 text-sm font-semibold">
                      #{selectedPayment.orderId || selectedPayment.order?.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Provider</p>
                    <p className="mt-1 text-sm font-semibold">
                      {selectedPayment.provider?.replaceAll("_", " ") || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Created at</p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatDate(selectedPayment.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 font-bold text-gray-900">
                  Customer information
                </h3>
                <p className="text-sm font-semibold text-gray-800">
                  {getCustomerName(selectedPayment)}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {getCustomerEmail(selectedPayment)}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 font-bold text-gray-900">
                  Order information
                </h3>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">Order status</span>
                  <StatusBadge
                    status={selectedPayment.order?.status || "UNKNOWN"}
                  />
                </div>

                {selectedPayment.order?.items?.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {selectedPayment.order.items.map((item, index) => (
                      <div
                        key={item.id || index}
                        className="flex justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="font-medium text-gray-800">
                            {item.productNameSnapshot ||
                              item.product?.name ||
                              `Product #${item.productId}`}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>
                        <p className="font-semibold text-gray-800">
                          {formatCurrency(
                            Number(item.priceAtPurchase || 0) *
                              Number(item.quantity || 0),
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {getAvailableStatuses(selectedPayment.status).length > 0 && (
                <div className="border-t border-gray-100 pt-5">
                  <h3 className="mb-3 font-bold text-gray-900">
                    Update payment status
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {getAvailableStatuses(selectedPayment.status).map(
                      (status) => (
                        <button
                          key={status}
                          disabled={updatingId === selectedPayment.id}
                          onClick={() => updateStatus(selectedPayment, status)}
                          className="rounded-xl bg-[#26364a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#344c67] disabled:opacity-50"
                        >
                          {updatingId === selectedPayment.id
                            ? "Updating..."
                            : `Mark as ${status}`}
                        </button>
                      ),
                    )}
                  </div>
                  <p className="mt-2 text-xs text-gray-400">
                    Only valid payment status transitions are available.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {confirmAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertCircle size={24} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Confirm payment update
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to change payment #
              {confirmAction.payment.id} from{" "}
              <strong>{confirmAction.payment.status}</strong> to{" "}
              <strong>{confirmAction.newStatus}</strong>?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                disabled={updatingId !== null}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmStatusUpdate}
                disabled={updatingId !== null}
                className="rounded-xl bg-[#26364a] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#344c67] disabled:opacity-50"
              >
                {updatingId !== null ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
