import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  UserRound,
  ShieldCheck,
  ShoppingBag,
  DollarSign,
  Eye,
  X,
  Mail,
  CalendarDays,
  Package,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
} from "lucide-react";
import { api } from "../../api";

const formatPrice = (value) => `$${Number(value || 0).toFixed(2)}`;

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  PAID: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-violet-50 text-violet-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
};

const statusIcons = {
  PENDING: Clock,
  PAID: CheckCircle2,
  SHIPPED: Truck,
  DELIVERED: CheckCircle2,
  CANCELLED: XCircle,
};

function StatCard({ title, value, icon: Icon, subtitle }) {
  return (
    <div className="rounded-2xl border border-[#eae7e0] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className="rounded-xl bg-[#f5f1e9] p-2.5 text-[#967b4e]">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold text-[#252525]">{value}</p>

      {subtitle && <p className="mt-1 text-xs text-gray-400">{subtitle}</p>}
    </div>
  );
}

function RoleBadge({ role }) {
  const isAdmin = role === "ADMIN";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        isAdmin ? "bg-violet-50 text-violet-700" : "bg-[#f5f1e9] text-[#967b4e]"
      }`}
    >
      {isAdmin ? <ShieldCheck size={13} /> : <UserRound size={13} />}
      {role}
    </span>
  );
}

function StatusBadge({ status }) {
  const Icon = statusIcons[status] || Clock;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
        statusStyles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      <Icon size={12} />
      {status}
    </span>
  );
}

export default function AdminUsers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api("/users/admin/all");

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message || "Failed to load customers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesRole = roleFilter === "ALL" || customer.role === roleFilter;

      const matchesSearch =
        customer.name.toLowerCase().includes(search.toLowerCase()) ||
        customer.email.toLowerCase().includes(search.toLowerCase()) ||
        String(customer.id).includes(search.trim());

      return matchesRole && matchesSearch;
    });
  }, [customers, roleFilter, search]);

  const statistics = useMemo(() => {
    const customerUsers = customers.filter((user) => user.role === "CUSTOMER");

    return {
      total: customerUsers.length,
      admins: customers.filter((user) => user.role === "ADMIN").length,
      orders: customerUsers.reduce((sum, user) => sum + user.totalOrders, 0),
      spending: customerUsers.reduce((sum, user) => sum + user.totalSpent, 0),
    };
  }, [customers]);

  const openCustomer = async (customer) => {
    try {
      setDetailsLoading(true);
      setError("");

      setSelectedCustomer(customer);

      const data = await api(`/users/admin/${customer.id}`);

      setSelectedCustomer(data.customer);
    } catch (err) {
      setError(err.message || "Failed to load customer details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a18a62]">
            Store management
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#252525]">
            Customers
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View your customers, their activity, and purchase history.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e6e1d7] bg-white px-4 py-3 text-sm font-semibold text-[#333] transition hover:bg-[#f8f6f1] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Customers"
          value={statistics.total}
          icon={Users}
        />

        <StatCard
          title="Administrators"
          value={statistics.admins}
          icon={ShieldCheck}
        />

        <StatCard
          title="Total Orders"
          value={statistics.orders}
          icon={ShoppingBag}
        />

        <StatCard
          title="Customer Spending"
          value={formatPrice(statistics.spending)}
          icon={DollarSign}
          subtitle="Paid, shipped and delivered orders"
        />
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-2xl border border-[#eae7e0] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#eeeae3] p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-bold text-[#292929]">Customer Directory</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredCustomers.length} accounts found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative sm:w-72">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                placeholder="Search name, email or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-[#e9e6df] bg-[#fcfbf9] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#b49a6a]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-[#e9e6df] bg-[#fcfbf9] px-4 py-3 text-sm outline-none focus:border-[#b49a6a]"
            >
              <option value="ALL">All Accounts</option>
              <option value="CUSTOMER">Customers</option>
              <option value="ADMIN">Administrators</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <RefreshCw className="animate-spin text-[#a18a62]" size={26} />
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-16 text-center">
            <Users size={35} className="mx-auto text-gray-300" />
            <p className="mt-4 font-semibold text-gray-700">
              No accounts found
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#faf9f6] text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Joined</th>
                  <th className="px-5 py-4 font-semibold">Orders</th>
                  <th className="px-5 py-4 font-semibold">Total Spent</th>
                  <th className="px-5 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#f0eee9]">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-[#fcfbf9]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f1e9] font-bold text-[#967b4e]">
                          {customer.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-[#333]">
                            {customer.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {customer.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <RoleBadge role={customer.role} />
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {formatDate(customer.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#333]">
                      {customer.totalOrders}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#967b4e]">
                      {formatPrice(customer.totalSpent)}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => openCustomer(customer)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#e7e2d8] px-3 py-2 text-xs font-semibold text-[#4a4a4a] transition hover:border-[#b49a6a] hover:bg-[#f8f6f1]"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eeeae3] bg-white px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#a18a62]">
                  Account details
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#292929]">
                  {selectedCustomer.name}
                </h2>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex justify-center py-20">
                <RefreshCw className="animate-spin text-[#a18a62]" size={26} />
              </div>
            ) : (
              <div className="space-y-6 p-6">
                {/* Profile */}
                <div className="flex flex-col gap-4 rounded-xl border border-[#eeeae3] p-5 sm:flex-row sm:items-center">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#f5f1e9] text-2xl font-bold text-[#967b4e]">
                    {selectedCustomer.name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-[#333]">
                      {selectedCustomer.name}
                    </h3>

                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                      <Mail size={14} />
                      {selectedCustomer.email}
                    </p>

                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={14} />
                      Joined {formatDate(selectedCustomer.createdAt)}
                    </p>
                  </div>

                  <RoleBadge role={selectedCustomer.role} />
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#faf9f6] p-4">
                    <p className="text-xs text-gray-500">Total Orders</p>
                    <p className="mt-2 text-xl font-bold text-[#333]">
                      {selectedCustomer.statistics?.totalOrders ??
                        selectedCustomer.totalOrders}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#faf9f6] p-4">
                    <p className="text-xs text-gray-500">Pending Orders</p>
                    <p className="mt-2 text-xl font-bold text-[#333]">
                      {selectedCustomer.statistics?.pendingOrders ??
                        selectedCustomer.pendingOrders}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#faf9f6] p-4">
                    <p className="text-xs text-gray-500">Total Spent</p>
                    <p className="mt-2 text-xl font-bold text-[#967b4e]">
                      {formatPrice(
                        selectedCustomer.statistics?.totalSpent ??
                          selectedCustomer.totalSpent,
                      )}
                    </p>
                  </div>
                </div>

                {/* Addresses */}
                <div>
                  <h3 className="mb-3 font-bold text-[#333]">
                    Saved Addresses
                  </h3>

                  {selectedCustomer.addresses?.length ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {selectedCustomer.addresses.map((address) => (
                        <div
                          key={address.id}
                          className="rounded-xl border border-[#eeeae3] p-4"
                        >
                          <p className="flex items-center gap-2 font-semibold text-[#333]">
                            <MapPin size={15} className="text-[#a18a62]" />
                            {address.fullName}
                          </p>
                          <p className="mt-2 text-sm leading-6 text-gray-500">
                            {address.street}, {address.city}
                            <br />
                            {address.country}
                          </p>
                          <p className="mt-2 text-xs text-gray-400">
                            {address.phone}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl bg-[#faf9f6] p-4 text-sm text-gray-500">
                      No saved addresses.
                    </p>
                  )}
                </div>

                {/* Order History */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-bold text-[#333]">Order History</h3>

                    <span className="text-xs text-gray-400">
                      {selectedCustomer.orders?.length || 0} orders
                    </span>
                  </div>

                  {selectedCustomer.orders?.length ? (
                    <div className="space-y-3">
                      {selectedCustomer.orders.map((order) => (
                        <div
                          key={order.id}
                          className="rounded-xl border border-[#eeeae3] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="font-semibold text-[#333]">
                                Order #{order.id}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                {formatDate(order.createdAt)}
                              </p>
                            </div>

                            <StatusBadge status={order.status} />
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-[#eeeae3] pt-3">
                            <span className="text-sm text-gray-500">
                              Order total
                            </span>
                            <span className="font-bold text-[#967b4e]">
                              {formatPrice(order.totalAmount)}
                            </span>
                          </div>

                          {order.items?.length > 0 && (
                            <div className="mt-3 space-y-2">
                              {order.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex justify-between gap-3 text-xs text-gray-500"
                                >
                                  <span>
                                    {item.productNameSnapshot ||
                                      item.product?.name ||
                                      `Product #${item.productId}`}{" "}
                                    × {item.quantity}
                                  </span>
                                  <span>
                                    {formatPrice(
                                      Number(
                                        item.priceAtPurchase ??
                                          item.product?.price ??
                                          0,
                                      ) * item.quantity,
                                    )}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#faf9f6] p-8 text-center">
                      <Package size={30} className="mx-auto text-gray-300" />
                      <p className="mt-3 text-sm text-gray-500">
                        This customer hasn't placed any orders yet.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
