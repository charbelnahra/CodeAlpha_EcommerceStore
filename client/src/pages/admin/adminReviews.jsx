import { useCallback, useEffect, useState } from "react";
import {
  MessageSquareText,
  Star,
  Trash2,
  Search,
  RefreshCw,
  Package,
  UserRound,
  AlertCircle,
} from "lucide-react";
import { api } from "../../api";

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function Rating({ value }) {
  const rating = Number(value) || 0;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={15}
          className={
            star <= rating ? "fill-[#C69B55] text-[#C69B55]" : "text-gray-200"
          }
        />
      ))}
      <span className="ml-1 text-xs font-semibold text-gray-600">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api("/reviews/admin/all");

      setReviews(response.reviews || []);
    } catch (err) {
      setError(err.message || "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this review?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(reviewId);
      setError("");
      setMessage("");

      await api(`/reviews/admin/${reviewId}`, {
        method: "DELETE",
      });

      setReviews((current) =>
        current.filter((review) => review.id !== reviewId),
      );

      setMessage("Review deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredReviews = reviews.filter((review) => {
    const query = search.toLowerCase();

    const matchesSearch =
      review.user?.name?.toLowerCase().includes(query) ||
      review.user?.email?.toLowerCase().includes(query) ||
      review.product?.name?.toLowerCase().includes(query) ||
      review.comment?.toLowerCase().includes(query);

    const matchesRating =
      ratingFilter === "all" || Number(review.rating) === Number(ratingFilter);

    return matchesSearch && matchesRating;
  });

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /
      reviews.length
    : 0;

  const fiveStarReviews = reviews.filter(
    (review) => Number(review.rating) === 5,
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B18A4B]">
            Customer Feedback
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#292929]">
            Product Reviews
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage customer feedback across your store.
          </p>
        </div>

        <button
          onClick={loadReviews}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#EAE6DD] bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-[#F8F7F4] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-[#EAE6DD] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Reviews</p>
              <h2 className="mt-2 text-3xl font-bold text-[#292929]">
                {reviews.length}
              </h2>
            </div>
            <div className="rounded-xl bg-[#F5F0E7] p-3 text-[#A17A3E]">
              <MessageSquareText size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#EAE6DD] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Average Rating</p>
              <h2 className="mt-2 text-3xl font-bold text-[#292929]">
                {averageRating.toFixed(1)}
                <span className="ml-1 text-base font-medium text-gray-400">
                  / 5
                </span>
              </h2>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-[#C69B55]">
              <Star size={22} className="fill-current" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#EAE6DD] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">5-Star Reviews</p>
              <h2 className="mt-2 text-3xl font-bold text-[#292929]">
                {fiveStarReviews}
              </h2>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <Star size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Reviews table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE6DD] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EEEAE2] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#292929]">
              All Customer Reviews
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              {filteredReviews.length} reviews found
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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reviews..."
                className="w-full rounded-lg border border-[#EAE6DD] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#C69B55] sm:w-64"
              />
            </div>

            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="rounded-lg border border-[#EAE6DD] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C69B55]"
            >
              <option value="all">All ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <RefreshCw className="animate-spin text-[#C69B55]" size={28} />
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <MessageSquareText size={35} className="text-gray-300" />
            <h3 className="mt-4 font-semibold text-gray-700">
              No reviews found
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              Customer reviews will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#FAF9F6] text-[11px] uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Rating</th>
                  <th className="px-6 py-4">Comment</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EDE7]">
                {filteredReviews.map((review) => (
                  <tr key={review.id} className="transition hover:bg-[#FCFBF9]">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] text-[#A17A3E]">
                          <UserRound size={17} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#292929]">
                            {review.user?.name || "Unknown customer"}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {review.user?.email || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Package size={16} className="text-[#B18A4B]" />
                        {review.product?.name || "Unknown product"}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <Rating value={review.rating} />
                    </td>

                    <td className="max-w-[260px] px-6 py-5">
                      <p className="line-clamp-3 text-sm leading-6 text-gray-600">
                        {review.comment || "No comment provided."}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-sm text-gray-500">
                      {formatDate(review.createdAt)}
                    </td>

                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => handleDelete(review.id)}
                        disabled={deletingId === review.id}
                        title="Delete review"
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === review.id ? (
                          <RefreshCw size={17} className="animate-spin" />
                        ) : (
                          <Trash2 size={17} />
                        )}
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
  );
}
