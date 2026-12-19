import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  TicketPercent,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  CalendarDays,
  Tag,
  AlertCircle,
  Save,
  Percent,
  DollarSign,
  Users,
  TrendingUp,
  ChevronDown,
  Power,
} from "lucide-react";
import { api } from "../../api";

// ============================================================
// HELPERS
// ============================================================

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "No expiration";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Invalid date";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatDateInput = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isExpired = (coupon) =>
  coupon.expiresAt && new Date(coupon.expiresAt) <= new Date();

const isUsedUp = (coupon) =>
  coupon.usageLimit !== null &&
  coupon.usageLimit !== undefined &&
  coupon.usageCount >= coupon.usageLimit;

const getCouponStatus = (coupon) => {
  if (!coupon.isActive) return "INACTIVE";
  if (isExpired(coupon)) return "EXPIRED";
  if (isUsedUp(coupon)) return "USED UP";
  return "ACTIVE";
};

const STATUS_STYLES = {
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-100",
  INACTIVE: "bg-gray-100 text-gray-600 border-gray-200",
  EXPIRED: "bg-red-50 text-red-700 border-red-100",
  "USED UP": "bg-amber-50 text-amber-700 border-amber-100",
};

const StatusBadge = ({ coupon }) => {
  const status = getCouponStatus(coupon);

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
};

const emptyForm = {
  code: "",
  description: "",
  discountType: "PERCENTAGE",
  discountValue: "",
  minOrderAmount: "",
  maxDiscount: "",
  usageLimit: "",
  expiresAt: "",
};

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

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [confirmAction, setConfirmAction] = useState(null);
  const [saving, setSaving] = useState(false);

  const [notice, setNotice] = useState(null);
  const [error, setError] = useState("");

  // ==========================================================
  // FETCH COUPONS AND ANALYTICS
  // ==========================================================

  const fetchData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [couponResponse, analyticsResponse] = await Promise.all([
        api("/coupons"),
        api("/coupons/admin/analytics"),
      ]);

      setCoupons(couponResponse.coupons || []);
      setAnalytics(analyticsResponse.analytics || null);
    } catch (err) {
      setError(err.message || "Could not load coupons.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================================================
  // FILTER COUPONS
  // ==========================================================

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const matchesSearch = [
        coupon.code,
        coupon.description,
        coupon.discountType,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(search.toLowerCase()),
        );

      const status = getCouponStatus(coupon);

      const matchesFilter = activeFilter === "ALL" || status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [coupons, search, activeFilter]);

  // ==========================================================
  // OPEN CREATE FORM
  // ==========================================================

  const openCreateForm = () => {
    setEditingCoupon(null);
    setForm(emptyForm);
    setNotice(null);
    setShowForm(true);
  };

  // ==========================================================
  // OPEN EDIT FORM
  // ==========================================================

  const openEditForm = (coupon) => {
    setEditingCoupon(coupon);

    setForm({
      code: coupon.code || "",
      description: coupon.description || "",
      discountType: coupon.discountType || "PERCENTAGE",
      discountValue: String(coupon.discountValue ?? ""),
      minOrderAmount:
        coupon.minOrderAmount !== null && coupon.minOrderAmount !== undefined
          ? String(coupon.minOrderAmount)
          : "",
      maxDiscount:
        coupon.maxDiscount !== null && coupon.maxDiscount !== undefined
          ? String(coupon.maxDiscount)
          : "",
      usageLimit:
        coupon.usageLimit !== null && coupon.usageLimit !== undefined
          ? String(coupon.usageLimit)
          : "",
      expiresAt: formatDateInput(coupon.expiresAt),
    });

    setNotice(null);
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingCoupon(null);
    setForm(emptyForm);
  };

  // ==========================================================
  // FORM INPUT
  // ==========================================================

  const handleChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ==========================================================
  // BUILD PAYLOAD
  // ==========================================================

  const buildPayload = () => {
    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
    };

    // Optional fields are only sent when entered.
    // This avoids sending null values through route validators.

    if (form.minOrderAmount !== "") {
      payload.minOrderAmount = Number(form.minOrderAmount);
    }

    if (form.maxDiscount !== "") {
      payload.maxDiscount = Number(form.maxDiscount);
    }

    if (form.usageLimit !== "") {
      payload.usageLimit = Number(form.usageLimit);
    }

    if (form.expiresAt) {
      payload.expiresAt = new Date(`${form.expiresAt}T12:00:00`).toISOString();
    }

    return payload;
  };

  // ==========================================================
  // VALIDATE FORM
  // ==========================================================

  const validateForm = () => {
    if (!form.code.trim()) {
      return "Please enter a coupon code.";
    }

    if (!/^[A-Za-z0-9_-]+$/.test(form.code.trim())) {
      return "Coupon code can only contain letters, numbers, hyphens, and underscores.";
    }

    if (form.code.trim().length < 3 || form.code.trim().length > 50) {
      return "Coupon code must contain between 3 and 50 characters.";
    }

    if (form.description.length > 500) {
      return "Description cannot exceed 500 characters.";
    }

    if (
      form.discountValue === "" ||
      !Number.isFinite(Number(form.discountValue)) ||
      Number(form.discountValue) <= 0
    ) {
      return "Discount value must be greater than zero.";
    }

    if (
      form.discountType === "PERCENTAGE" &&
      Number(form.discountValue) > 100
    ) {
      return "Percentage discount cannot exceed 100%.";
    }

    if (
      form.minOrderAmount !== "" &&
      (!Number.isFinite(Number(form.minOrderAmount)) ||
        Number(form.minOrderAmount) < 0)
    ) {
      return "Minimum order amount cannot be negative.";
    }

    if (
      form.maxDiscount !== "" &&
      (!Number.isFinite(Number(form.maxDiscount)) ||
        Number(form.maxDiscount) <= 0)
    ) {
      return "Maximum discount must be greater than zero.";
    }

    if (
      form.usageLimit !== "" &&
      (!Number.isInteger(Number(form.usageLimit)) ||
        Number(form.usageLimit) <= 0)
    ) {
      return "Usage limit must be a positive whole number.";
    }

    if (form.expiresAt) {
      const expiration = new Date(`${form.expiresAt}T23:59:59`);

      if (Number.isNaN(expiration.getTime())) {
        return "Please enter a valid expiration date.";
      }

      if (!editingCoupon && expiration <= new Date()) {
        return "Expiration date must be in the future.";
      }
    }

    return null;
  };

  // ==========================================================
  // REQUEST SAVE CONFIRMATION
  // ==========================================================

  const requestSave = (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setNotice({
        type: "error",
        message: validationError,
      });
      return;
    }

    setNotice(null);

    setConfirmAction({
      type: editingCoupon ? "UPDATE" : "CREATE",
      payload: buildPayload(),
      couponId: editingCoupon?.id,
    });
  };

  // ==========================================================
  // SAVE COUPON
  // ==========================================================

  const confirmSave = async () => {
    if (!confirmAction || saving) return;

    try {
      setSaving(true);
      setNotice(null);

      let response;

      if (confirmAction.type === "CREATE") {
        response = await api("/coupons", {
          method: "POST",
          body: confirmAction.payload,
        });
      } else {
        response = await api(`/coupons/${confirmAction.couponId}`, {
          method: "PATCH",
          body: confirmAction.payload,
        });
      }

      const savedCoupon = response.coupon;

      setCoupons((previous) => {
        if (confirmAction.type === "CREATE") {
          return [savedCoupon, ...previous];
        }

        return previous.map((coupon) =>
          coupon.id === savedCoupon.id ? savedCoupon : coupon,
        );
      });

      setShowForm(false);
      setEditingCoupon(null);
      setForm(emptyForm);
      setConfirmAction(null);

      setNotice({
        type: "success",
        message:
          response.message ||
          (confirmAction.type === "CREATE"
            ? "Coupon created successfully."
            : "Coupon updated successfully."),
      });

      // Refresh analytics after a successful operation.
      try {
        const analyticsResponse = await api("/coupons/admin/analytics");
        setAnalytics(analyticsResponse.analytics || null);
      } catch {
        // The coupon itself has already been saved successfully.
      }
    } catch (err) {
      setConfirmAction(null);

      setNotice({
        type: "error",
        message: err.message || "Could not save coupon.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ==========================================================
  // REQUEST ACTIVATE / DEACTIVATE
  // ==========================================================

  const requestToggleStatus = (coupon) => {
    setConfirmAction({
      type: "TOGGLE",
      couponId: coupon.id,
      couponCode: coupon.code,
      nextActive: !coupon.isActive,
    });
  };

  // ==========================================================
  // REQUEST SOFT DELETE
  // ==========================================================

  const requestDelete = (coupon) => {
    setConfirmAction({
      type: "DELETE",
      couponId: coupon.id,
      couponCode: coupon.code,
    });
  };

  // ==========================================================
  // CONFIRM STATUS OR DELETE ACTION
  // ==========================================================

  const confirmActionHandler = async () => {
    if (!confirmAction || saving) return;

    try {
      setSaving(true);
      setNotice(null);

      let response;

      if (confirmAction.type === "TOGGLE") {
        response = await api(`/coupons/${confirmAction.couponId}`, {
          method: "PATCH",
          body: {
            isActive: confirmAction.nextActive,
          },
        });
      } else if (confirmAction.type === "DELETE") {
        // Backend performs a soft delete by setting isActive = false.
        response = await api(`/coupons/${confirmAction.couponId}`, {
          method: "DELETE",
        });
      }

      if (response?.coupon) {
        setCoupons((previous) =>
          previous.map((coupon) =>
            coupon.id === response.coupon.id ? response.coupon : coupon,
          ),
        );
      }

      const message =
        response?.message ||
        (confirmAction.type === "DELETE"
          ? "Coupon deactivated successfully."
          : "Coupon status updated successfully.");

      setConfirmAction(null);

      setNotice({
        type: "success",
        message,
      });

      try {
        const analyticsResponse = await api("/coupons/admin/analytics");
        setAnalytics(analyticsResponse.analytics || null);
      } catch {
        // Keep the successful coupon update visible.
      }
    } catch (err) {
      setConfirmAction(null);

      setNotice({
        type: "error",
        message: err.message || "Could not update coupon.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ==========================================================
  // LOADING STATE
  // ==========================================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw size={30} className="animate-spin text-[#A78345]" />
          <p className="text-sm text-gray-500">Loading coupons...</p>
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
            <TicketPercent className="text-[#A78345]" size={25} />

            <h1 className="text-2xl font-bold text-[#252525]">
              Coupons Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Create, manage, and monitor your store discount coupons.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE6DE] bg-white px-4 py-2.5 text-sm font-semibold text-[#333] transition hover:bg-[#F8F6F2] disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#252525] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3A3A3A]"
          >
            <Plus size={17} />
            Create Coupon
          </button>
        </div>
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
            onClick={() => fetchData(true)}
            className="ml-auto font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Coupons"
          value={analytics?.totalCoupons ?? coupons.length}
          description="All created coupons"
          icon={TicketPercent}
        />

        <StatCard
          title="Active Coupons"
          value={
            analytics?.activeCoupons ??
            coupons.filter((coupon) => getCouponStatus(coupon) === "ACTIVE")
              .length
          }
          description="Currently available"
          icon={CheckCircle2}
        />

        <StatCard
          title="Expired Coupons"
          value={analytics?.expiredCoupons ?? coupons.filter(isExpired).length}
          description="Past expiration date"
          icon={Clock}
        />

        <StatCard
          title="Total Uses"
          value={analytics?.totalUses ?? 0}
          description="Coupon applications"
          icon={TrendingUp}
        />
      </div>

      {/* ADDITIONAL ANALYTICS */}

      <div className="rounded-2xl border border-[#EAE6DE] bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F7F3EB] p-3 text-[#A78345]">
            <DollarSign size={21} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Discounts Given</p>

            <h3 className="mt-1 text-xl font-bold text-[#252525]">
              {formatPrice(analytics?.totalDiscountsGiven || 0)}
            </h3>
          </div>
        </div>
      </div>

      {/* COUPON TABLE */}

      <div className="overflow-hidden rounded-2xl border border-[#EAE6DE] bg-white shadow-sm">
        {/* TABLE HEADER */}

        <div className="flex flex-col gap-4 border-b border-[#EEEAE3] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#252525]">All Coupons</h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredCoupons.length} coupon
              {filteredCoupons.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search coupon codes..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#EAE6DE] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#B18A4B] sm:w-64"
              />
            </div>

            <div className="relative">
              <select
                value={activeFilter}
                onChange={(event) => setActiveFilter(event.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-[#EAE6DE] bg-white px-4 pr-10 text-sm outline-none transition focus:border-[#B18A4B] sm:w-44"
              >
                <option value="ALL">All coupons</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="EXPIRED">Expired</option>
                <option value="USED UP">Used up</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* EMPTY STATE */}

        {filteredCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="rounded-2xl bg-[#F7F3EB] p-5 text-[#A78345]">
              <TicketPercent size={30} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-[#252525]">
              No coupons found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              There are no coupons matching your search or selected filter.
            </p>

            {coupons.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 rounded-xl bg-[#252525] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3A3A3A]"
              >
                Create your first coupon
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-[#FAF9F6]">
                <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4">Coupon</th>
                  <th className="px-5 py-4">Discount</th>
                  <th className="px-5 py-4">Minimum Order</th>
                  <th className="px-5 py-4">Usage</th>
                  <th className="px-5 py-4">Expiration</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EDE7]">
                {filteredCoupons.map((coupon) => (
                  <tr key={coupon.id} className="transition hover:bg-[#FCFBF9]">
                    {/* CODE */}

                    <td className="px-5 py-4">
                      <p className="font-bold tracking-wide text-[#252525]">
                        {coupon.code}
                      </p>

                      <p className="mt-1 max-w-[200px] truncate text-xs text-gray-400">
                        {coupon.description || "No description"}
                      </p>
                    </td>

                    {/* DISCOUNT */}

                    <td className="px-5 py-4">
                      <span className="font-bold text-[#A78345]">
                        {coupon.discountType === "PERCENTAGE"
                          ? `${Number(coupon.discountValue)}%`
                          : formatPrice(coupon.discountValue)}
                      </span>

                      {coupon.maxDiscount !== null &&
                        coupon.maxDiscount !== undefined && (
                          <p className="mt-1 text-xs text-gray-400">
                            Max {formatPrice(coupon.maxDiscount)}
                          </p>
                        )}
                    </td>

                    {/* MINIMUM */}

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {coupon.minOrderAmount !== null &&
                      coupon.minOrderAmount !== undefined
                        ? formatPrice(coupon.minOrderAmount)
                        : "No minimum"}
                    </td>

                    {/* USAGE */}

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-700">
                        {coupon.usageCount || 0} /{" "}
                        {coupon.usageLimit ?? "Unlimited"}
                      </p>

                      {coupon.usageLimit ? (
                        <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-[#B18A4B]"
                            style={{
                              width: `${Math.min(
                                100,
                                ((coupon.usageCount || 0) / coupon.usageLimit) *
                                  100,
                              )}%`,
                            }}
                          />
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-gray-400">
                          No usage limit
                        </p>
                      )}
                    </td>

                    {/* EXPIRATION */}

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(coupon.expiresAt)}
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <StatusBadge coupon={coupon} />
                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="Edit coupon"
                          onClick={() => openEditForm(coupon)}
                          className="rounded-lg border border-[#EAE6DE] p-2.5 text-gray-500 transition hover:border-[#B18A4B] hover:bg-[#F7F3EB] hover:text-[#A78345]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title={
                            coupon.isActive
                              ? "Deactivate coupon"
                              : "Activate coupon"
                          }
                          onClick={() => requestToggleStatus(coupon)}
                          className={`rounded-lg p-2.5 transition ${
                            coupon.isActive
                              ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          <Power size={16} />
                        </button>

                        <button
                          type="button"
                          title="Deactivate coupon"
                          onClick={() => requestDelete(coupon)}
                          disabled={!coupon.isActive}
                          className="rounded-lg bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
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

      {/* ======================================================
          CREATE / EDIT MODAL
      ====================================================== */}

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEEAE3] p-5">
              <div>
                <h2 className="text-xl font-bold text-[#252525]">
                  {editingCoupon ? "Edit Coupon" : "Create Coupon"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {editingCoupon
                    ? `Update ${editingCoupon.code}`
                    : "Set up a new discount for your customers."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={requestSave} className="space-y-5 p-5">
              {/* COUPON CODE */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Coupon Code
                </label>

                <div className="relative">
                  <Tag
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={50}
                    placeholder="e.g. WELCOME10"
                    value={form.code}
                    onChange={(event) =>
                      handleChange("code", event.target.value.toUpperCase())
                    }
                    className="h-12 w-full rounded-xl border border-[#EAE6DE] pl-10 pr-4 text-sm uppercase outline-none transition focus:border-[#B18A4B]"
                  />
                </div>
              </div>

              {/* DESCRIPTION */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  rows={2}
                  maxLength={500}
                  placeholder="Describe this promotion..."
                  value={form.description}
                  onChange={(event) =>
                    handleChange("description", event.target.value)
                  }
                  className="w-full resize-none rounded-xl border border-[#EAE6DE] p-3 text-sm outline-none transition focus:border-[#B18A4B]"
                />
              </div>

              {/* DISCOUNT TYPE AND VALUE */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Discount Type
                  </label>

                  <div className="relative">
                    <select
                      value={form.discountType}
                      onChange={(event) =>
                        handleChange("discountType", event.target.value)
                      }
                      className="h-12 w-full appearance-none rounded-xl border border-[#EAE6DE] bg-white px-4 pr-10 text-sm outline-none transition focus:border-[#B18A4B]"
                    >
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED">Fixed Amount ($)</option>
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Discount Value
                  </label>

                  <div className="relative">
                    {form.discountType === "PERCENTAGE" ? (
                      <Percent
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                    ) : (
                      <DollarSign
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                    )}

                    <input
                      type="number"
                      required
                      min="0.01"
                      max={
                        form.discountType === "PERCENTAGE" ? "100" : undefined
                      }
                      step="0.01"
                      placeholder="Enter value"
                      value={form.discountValue}
                      onChange={(event) =>
                        handleChange("discountValue", event.target.value)
                      }
                      className="h-12 w-full rounded-xl border border-[#EAE6DE] pl-10 pr-4 text-sm outline-none transition focus:border-[#B18A4B]"
                    />
                  </div>
                </div>
              </div>

              {/* MINIMUM AND MAXIMUM */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Minimum Order Amount ($)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Optional"
                    value={form.minOrderAmount}
                    onChange={(event) =>
                      handleChange("minOrderAmount", event.target.value)
                    }
                    className="h-12 w-full rounded-xl border border-[#EAE6DE] px-4 text-sm outline-none transition focus:border-[#B18A4B]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Maximum Discount ($)
                  </label>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Optional"
                    value={form.maxDiscount}
                    onChange={(event) =>
                      handleChange("maxDiscount", event.target.value)
                    }
                    className="h-12 w-full rounded-xl border border-[#EAE6DE] px-4 text-sm outline-none transition focus:border-[#B18A4B]"
                  />

                  <p className="mt-1 text-xs text-gray-400">
                    Mainly useful for percentage coupons.
                  </p>
                </div>
              </div>

              {/* USAGE AND EXPIRATION */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Usage Limit
                  </label>

                  <div className="relative">
                    <Users
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="number"
                      min="1"
                      step="1"
                      placeholder="Unlimited"
                      value={form.usageLimit}
                      onChange={(event) =>
                        handleChange("usageLimit", event.target.value)
                      }
                      className="h-12 w-full rounded-xl border border-[#EAE6DE] pl-10 pr-4 text-sm outline-none transition focus:border-[#B18A4B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Expiration Date
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="date"
                      value={form.expiresAt}
                      onChange={(event) =>
                        handleChange("expiresAt", event.target.value)
                      }
                      className="h-12 w-full rounded-xl border border-[#EAE6DE] pl-10 pr-3 text-sm outline-none transition focus:border-[#B18A4B]"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8F6F2] p-4 text-sm text-gray-600">
                <p className="font-semibold text-[#333]">Optional settings</p>

                <p className="mt-1 leading-6">
                  Leave the usage limit or expiration date empty for an
                  unlimited coupon. When editing, empty optional fields keep
                  their existing values.
                </p>
              </div>

              {/* FORM ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-[#EEEAE3] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-[#EAE6DE] px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#252525] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3A3A3A] disabled:opacity-50"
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
              {confirmAction.type === "DELETE" ? (
                <Trash2 size={26} />
              ) : confirmAction.type === "TOGGLE" ? (
                <Power size={26} />
              ) : (
                <TicketPercent size={27} />
              )}
            </div>

            <h2 className="mt-5 text-center text-xl font-bold text-[#252525]">
              {confirmAction.type === "CREATE"
                ? "Create Coupon?"
                : confirmAction.type === "UPDATE"
                  ? "Save Coupon Changes?"
                  : confirmAction.type === "DELETE"
                    ? "Deactivate Coupon?"
                    : confirmAction.nextActive
                      ? "Activate Coupon?"
                      : "Deactivate Coupon?"}
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              {confirmAction.type === "CREATE"
                ? "Are you sure you want to create this coupon?"
                : confirmAction.type === "UPDATE"
                  ? "Are you sure you want to save these coupon changes?"
                  : confirmAction.type === "DELETE"
                    ? `Are you sure you want to deactivate ${confirmAction.couponCode}?`
                    : confirmAction.nextActive
                      ? `Are you sure you want to activate ${confirmAction.couponCode}?`
                      : `Are you sure you want to deactivate ${confirmAction.couponCode}?`}
            </p>

            {confirmAction.payload && (
              <div className="mt-5 space-y-3 rounded-xl bg-[#F8F6F2] p-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Code</span>
                  <span className="font-bold text-gray-800">
                    {confirmAction.payload.code}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Discount</span>
                  <span className="font-semibold text-gray-800">
                    {confirmAction.payload.discountType === "PERCENTAGE"
                      ? `${confirmAction.payload.discountValue}%`
                      : formatPrice(confirmAction.payload.discountValue)}
                  </span>
                </div>
              </div>
            )}

            {confirmAction.type === "DELETE" && (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                This action deactivates the coupon. It does not permanently
                delete the coupon or its usage history.
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmAction(null)}
                className="flex-1 rounded-xl border border-[#EAE6DE] px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Go Back
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={
                  confirmAction.type === "CREATE" ||
                  confirmAction.type === "UPDATE"
                    ? confirmSave
                    : confirmActionHandler
                }
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  confirmAction.type === "DELETE" ||
                  (confirmAction.type === "TOGGLE" && !confirmAction.nextActive)
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-[#252525] hover:bg-[#3A3A3A]"
                }`}
              >
                {saving ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Confirm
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
