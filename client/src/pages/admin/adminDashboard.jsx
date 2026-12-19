import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  TrendingUp,
  RefreshCw,
  ArrowUpRight,
  Clock,
  CreditCard,
  Tag,
} from "lucide-react";
import { api } from "../../api";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount || 0));

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  PAID: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-purple-50 text-purple-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-600",
};

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-xl border border-[#EAE6DD] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className="rounded-lg bg-[#F5F0E7] p-2.5 text-[#A17A3E]">
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold text-[#292929]">{value}</h3>

      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}

function AnalyticsBarChart({
  title,
  description,
  data,
  labelKey,
  valueKey,
  formatValue,
}) {
  const maxValue = Math.max(
    ...data.map((item) => Number(item[valueKey] || 0)),
    1,
  );

  return (
    <section className="rounded-xl border border-[#EAE6DD] bg-white p-5">
      <h2 className="font-bold text-[#292929]">{title}</h2>
      <p className="mt-1 text-xs text-gray-400">{description}</p>

      {data.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-400">
          No data available yet.
        </p>
      ) : (
        <div className="mt-7 flex h-56 items-end gap-2 overflow-x-auto pb-2">
          {data.map((item, index) => {
            const value = Number(item[valueKey] || 0);
            const height = (value / maxValue) * 100;

            return (
              <div
                key={`${item[labelKey]}-${index}`}
                className="group flex min-w-[34px] flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="relative flex h-44 w-full items-end justify-center">
                  <div className="flex h-44 w-full flex-col items-center justify-end">
                    <span className="mb-2 whitespace-nowrap text-[10px] font-semibold text-[#292929]">
                      {formatValue ? formatValue(value) : value}
                    </span>

                    <div
                      title={`${item[labelKey]}: ${
                        formatValue ? formatValue(value) : value
                      }`}
                      className="w-full max-w-12 rounded-t-md bg-[#C69B55] transition-all duration-300 hover:bg-[#A17A3E]"
                      style={{
                        height: `${Math.max(height, value > 0 ? 3 : 0)}%`,
                      }}
                    />
                  </div>
                </div>

                <span className="max-w-full truncate text-[10px] text-gray-400">
                  {item[labelKey]}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function AnalyticsList({
  title,
  description,
  data,
  labelKey,
  valueKey,
  formatValue,
}) {
  const maxValue = Math.max(
    ...data.map((item) => Number(item[valueKey] || 0)),
    1,
  );

  return (
    <section className="rounded-xl border border-[#EAE6DD] bg-white p-5">
      <h2 className="font-bold text-[#292929]">{title}</h2>
      <p className="mt-1 text-xs text-gray-400">{description}</p>

      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-400">
          No data available yet.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          {data.map((item, index) => {
            const value = Number(item[valueKey] || 0);

            return (
              <div key={`${item[labelKey]}-${index}`}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium text-gray-600">
                    {item[labelKey]}
                  </span>
                  <span className="shrink-0 text-sm font-bold text-[#292929]">
                    {formatValue ? formatValue(value) : value}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#F0EDE7]">
                  <div
                    className="h-full rounded-full bg-[#C69B55]"
                    style={{
                      width: `${(value / maxValue) * 100}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api("/admin/dashboard/stats");
      console.log(
        "FULL ADMIN DASHBOARD RESPONSE:",
        JSON.stringify(data, null, 2),
      );
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Could not load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-[#A17A3E]"
            size={30}
          />
          <p className="mt-4 text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <p className="font-semibold text-red-600">Unable to load dashboard</p>
        <p className="mt-2 text-sm text-gray-500">{error}</p>
        <button
          onClick={fetchDashboard}
          className="mt-5 rounded-lg bg-[#292929] px-5 py-2.5 text-sm text-white hover:bg-[#444444]"
        >
          Try Again
        </button>
      </div>
    );
  }

  const stats = dashboard?.statistics || {};
  const orders = dashboard?.recentOrders || [];
  const bestSellers = dashboard?.bestSellingProducts || [];
  const topCustomers = dashboard?.topCustomers || [];
  const analytics = dashboard?.analytics || {};

  const monthlyRevenue = analytics.monthlyRevenue || [];
  const dailyOrders = analytics.dailyOrders || [];
  const orderStatuses = analytics.orderStatusDistribution || [];
  const categoryPerformance = analytics.categoryPerformance || [];
  const customerGrowth = analytics.customerGrowth || [];
  const lowStockProducts = analytics.lowStockProducts || [];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#292929]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="flex items-center gap-2 rounded-lg border border-[#EAE6DD] bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-[#F5F0E7]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Main statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatPrice(stats.revenue?.total)}
          description="From successful payments"
          icon={DollarSign}
        />

        <StatCard
          title="Total Orders"
          value={stats.orders?.total ?? 0}
          description={`${stats.orders?.pending ?? 0} pending orders`}
          icon={ShoppingBag}
        />

        <StatCard
          title="Total Products"
          value={stats.products?.total ?? 0}
          description={`${stats.products?.active ?? 0} active products`}
          icon={Package}
        />

        <StatCard
          title="Total Customers"
          value={stats.customers?.total ?? 0}
          description={`${stats.customers?.newThisMonth ?? 0} new this month`}
          icon={Users}
        />
      </div>

      {/* Sales overview */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#292929]">Sales Overview</h2>
          <p className="mt-1 text-sm text-gray-500">Your revenue performance</p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              title: "Today",
              value: stats.sales?.revenueToday,
              icon: Clock,
            },
            {
              title: "This Week",
              value: stats.sales?.revenueThisWeek,
              icon: TrendingUp,
            },
            {
              title: "This Month",
              value: stats.sales?.revenueThisMonth,
              icon: CreditCard,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between rounded-xl border border-[#EAE6DD] bg-white p-5"
            >
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>
                <h3 className="mt-2 text-xl font-bold text-[#292929]">
                  {formatPrice(item.value)}
                </h3>
              </div>
              <div className="rounded-full bg-[#F5F0E7] p-3 text-[#A17A3E]">
                <item.icon size={20} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Advanced Analytics */}
      <section className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-[#292929]">
            Advanced Analytics
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Understand your store's performance and growth.
          </p>
        </div>

        {/* Revenue and daily orders */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <AnalyticsBarChart
            title="Monthly Revenue"
            description="Successful payment revenue over the last 12 months"
            data={monthlyRevenue}
            labelKey="month"
            valueKey="revenue"
            formatValue={formatPrice}
          />

          <AnalyticsBarChart
            title="Daily Orders"
            description="Orders created over the last 30 days"
            data={dailyOrders}
            labelKey="date"
            valueKey="orders"
          />
        </div>

        {/* Customers and categories */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <AnalyticsBarChart
            title="Customer Growth"
            description="New customer registrations over the last 12 months"
            data={customerGrowth}
            labelKey="month"
            valueKey="customers"
          />

          <AnalyticsList
            title="Category Performance"
            description="Products sold by category"
            data={categoryPerformance}
            labelKey="category"
            valueKey="productsSold"
          />
        </div>

        {/* Order status */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <AnalyticsList
            title="Order Status Distribution"
            description="Current distribution of all orders"
            data={orderStatuses}
            labelKey="status"
            valueKey="count"
          />

          <section className="rounded-xl border border-[#EAE6DD] bg-white p-5">
            <h2 className="font-bold text-[#292929]">Performance Summary</h2>
            <p className="mt-1 text-xs text-gray-400">
              Key sales performance indicators
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <p className="text-sm text-gray-500">Average Order Value</p>
                <p className="mt-1 text-2xl font-bold text-[#292929]">
                  {formatPrice(stats.orders?.averageOrderValue)}
                </p>
              </div>

              <div className="border-t border-[#F0EDE7] pt-4">
                <p className="text-sm text-gray-500">Total Products Sold</p>
                <p className="mt-1 text-2xl font-bold text-[#292929]">
                  {stats.products?.sold ?? 0}
                </p>
              </div>

              <div className="border-t border-[#F0EDE7] pt-4">
                <p className="text-sm text-gray-500">
                  Revenue Change vs Previous Month
                </p>
                {stats.sales?.revenueChangePercentage === null ||
                stats.sales?.revenueChangePercentage === undefined ? (
                  <p className="mt-1 text-sm text-gray-400">
                    Not enough previous-month data
                  </p>
                ) : (
                  <p
                    className={`mt-1 text-2xl font-bold ${
                      stats.sales.revenueChangePercentage >= 0
                        ? "text-green-600"
                        : "text-red-500"
                    }`}
                  >
                    {stats.sales.revenueChangePercentage > 0 ? "+" : ""}
                    {stats.sales.revenueChangePercentage}%
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Low stock */}
        <section className="overflow-hidden rounded-xl border border-[#EAE6DD] bg-white">
          <div className="border-b border-[#EEEAE2] p-5">
            <h2 className="font-bold text-[#292929]">Low Stock Alerts</h2>
            <p className="mt-1 text-xs text-gray-400">
              Active products with five or fewer units remaining
            </p>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="p-8 text-center text-sm text-gray-400">
              No low-stock products.
            </p>
          ) : (
            <div className="divide-y divide-[#F0EDE7]">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-4 p-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F5F0E7]">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package size={19} className="text-[#A17A3E]" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#292929]">
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                    {product.stockQuantity} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </section>

      {/* Orders and additional statistics */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent orders */}
        <section className="overflow-hidden rounded-xl border border-[#EAE6DD] bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-[#EEEAE2] p-5">
            <div>
              <h2 className="font-bold text-[#292929]">Recent Orders</h2>
              <p className="mt-1 text-xs text-gray-400">
                Your latest customer orders
              </p>
            </div>
            <Link
              to="/admin/orders"
              className="group flex items-center gap-1.5 text-sm font-semibold text-[#A17A3E] transition hover:text-[#292929]"
            >
              View all
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="p-8 text-center text-sm text-gray-400">
              No orders found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead className="bg-[#FAF9F6] text-[11px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-">Amount</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE7]">
                  {orders.map((order) => (
                    <tr key={order.id} className="text-sm">
                      <td className="px-5 py-4 font-semibold text-[#292929]">
                        #{order.id}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#292929]">
                          {order.user?.name || "Customer"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {order.user?.email || ""}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 font-medium text-[#292929] text-center">
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                            statusStyles[order.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Quick statistics */}
        <section className="space-y-5">
          <div className="rounded-xl border border-[#EAE6DD] bg-white p-5">
            <h2 className="font-bold text-[#292929]">Store Statistics</h2>

            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <Tag size={16} /> Categories
                </span>
                <span className="font-bold text-[#292929]">
                  {stats.categories?.total ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <CreditCard size={16} /> Successful Payments
                </span>
                <span className="font-bold text-[#292929]">
                  {stats.payments?.successful ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <ShoppingBag size={16} /> Orders Today
                </span>
                <span className="font-bold text-[#292929]">
                  {stats.orders?.today ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <Users size={16} /> New Customers Today
                </span>
                <span className="font-bold text-[#292929]">
                  {stats.customers?.newToday ?? 0}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#EAE6DD] bg-white p-5">
            <h2 className="font-bold text-[#292929]">Coupon Discounts</h2>
            <p className="mt-3 text-2xl font-bold text-[#A17A3E]">
              {formatPrice(stats.discounts?.totalGiven)}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Total discounts given to customers
            </p>
          </div>
        </section>
      </div>

      {/* Best-selling products */}
      <section className="rounded-xl border border-[#EAE6DD] bg-white">
        <div className="border-b border-[#EEEAE2] p-5">
          <h2 className="font-bold text-[#292929]">Best-Selling Products</h2>
          <p className="mt-1 text-xs text-gray-400">
            Top products by quantity sold
          </p>
        </div>

        {bestSellers.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-400">
            No sales data available yet.
          </p>
        ) : (
          <div className="divide-y divide-[#F0EDE7]">
            {bestSellers.map((item) => (
              <div
                key={item.product?.id}
                className="flex items-center justify-between gap-4 p-5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F5F0E7]">
                    {item.product?.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="text-[#A17A3E]" size={20} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#292929]">
                      {item.product?.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {formatPrice(item.product?.price)}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-[#292929]">
                    {item.totalSold} sold
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Stock: {item.product?.stockQuantity ?? 0}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Top customers */}
      <section className="rounded-xl border border-[#EAE6DD] bg-white">
        <div className="border-b border-[#EEEAE2] p-5">
          <h2 className="font-bold text-[#292929]">Top Customers</h2>
          <p className="mt-1 text-xs text-gray-400">
            Customers ranked by total spending
          </p>
        </div>

        {topCustomers.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-400">
            No customer spending data available yet.
          </p>
        ) : (
          <div className="divide-y divide-[#F0EDE7]">
            {topCustomers.map((item) => (
              <div
                key={item.customer?.id}
                className="flex items-center justify-between gap-4 p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] font-semibold text-[#A17A3E]">
                    {item.customer?.name?.charAt(0)?.toUpperCase() || "C"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#292929]">
                      {item.customer?.name || "Customer"}
                    </p>
                    <p className="truncate text-xs text-gray-400">
                      {item.customer?.email || ""}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-[#292929]">
                    {formatPrice(item.totalSpent)}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {item.totalOrders} orders
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
