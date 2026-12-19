import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  MessageSquareText,
  Pencil,
  Trash2,
  Send,
  UserRound,
  CheckCircle2,
} from "lucide-react";
import { api, getToken } from "../api";
import "./productReviews.css";

/* =========================================================
   HELPERS
========================================================= */

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function Stars({ value = 0, size = 17 }) {
  const rating = Number(value) || 0;

  return (
    <span className="review-stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          fill={star <= Math.round(rating) ? "currentColor" : "none"}
          strokeWidth={1.7}
          className={star <= Math.round(rating) ? "star-filled" : "star-empty"}
        />
      ))}
    </span>
  );
}

/* =========================================================
   PRODUCT REVIEWS
========================================================= */

export default function ProductReviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [total, setTotal] = useState(0);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [myReview, setMyReview] = useState(null);
  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loggedIn = Boolean(getToken());

  /* =======================================================
     LOAD REVIEWS
  ======================================================= */

  const loadReviews = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    setError("");

    try {
      // Get all public reviews for this product
      const data = await api(`/reviews/product/${productId}`);

      const fetchedReviews = data.reviews || [];

      setReviews(fetchedReviews);
      setAverageRating(Number(data.averageRating) || 0);
      setTotal(Number(data.total ?? fetchedReviews.length));

      // Get the current customer's review
      if (getToken()) {
        try {
          const myData = await api("/reviews/my-reviews");

          const ownReview = (myData.reviews || []).find(
            (review) =>
              Number(review.productId ?? review.product?.id) ===
              Number(productId),
          );

          setMyReview(ownReview || null);

          if (ownReview) {
            setRating(Number(ownReview.rating) || 5);
            setComment(ownReview.comment || "");
          } else {
            setRating(5);
            setComment("");
            setEditing(false);
          }
        } catch {
          setMyReview(null);
        }
      } else {
        setMyReview(null);
        setRating(5);
        setComment("");
        setEditing(false);
      }
    } catch (err) {
      setError(err.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    setReviews([]);
    setAverageRating(0);
    setTotal(0);
    setMyReview(null);
    setRating(5);
    setComment("");
    setEditing(false);
    setMessage("");

    loadReviews();
  }, [loadReviews]);

  /* =======================================================
     RATING BREAKDOWN
  ======================================================= */

  const ratingCounts = useMemo(() => {
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((review) => Number(review.rating) === star).length,
    }));
  }, [reviews]);

  /* =======================================================
     SUBMIT / UPDATE REVIEW
  ======================================================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!getToken()) {
      setError("Please log in to write a review.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      if (editing && myReview) {
        await api(`/reviews/${myReview.id}`, {
          method: "PATCH",
          body: {
            rating,
            comment: comment.trim(),
          },
        });

        setMessage("Your review has been updated successfully.");
      } else {
        await api(`/reviews/product/${productId}`, {
          method: "POST",
          body: {
            rating,
            comment: comment.trim(),
          },
        });

        setMessage("Thank you! Your review has been submitted.");
      }

      setEditing(false);

      await loadReviews();
    } catch (err) {
      setError(err.message || "Unable to submit your review.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =======================================================
     EDIT REVIEW
  ======================================================= */

  const handleEdit = () => {
    if (!myReview) return;

    setRating(Number(myReview.rating) || 5);
    setComment(myReview.comment || "");
    setEditing(true);
    setError("");
    setMessage("");

    document.getElementById("write-review")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const cancelEditing = () => {
    setEditing(false);
    setRating(Number(myReview?.rating) || 5);
    setComment(myReview?.comment || "");
    setError("");
    setMessage("");
  };

  /* =======================================================
     DELETE REVIEW
  ======================================================= */

  const handleDelete = async () => {
    if (!myReview) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your review?",
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");
    setMessage("");

    try {
      await api(`/reviews/${myReview.id}`, {
        method: "DELETE",
      });

      setMyReview(null);
      setRating(5);
      setComment("");
      setEditing(false);

      setMessage("Your review has been deleted.");

      await loadReviews();
    } catch (err) {
      setError(err.message || "Unable to delete your review.");
    } finally {
      setDeleting(false);
    }
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="customer-reviews">
      {/* Header */}
      <div className="reviews-heading">
        <div>
          <span className="reviews-eyebrow">CUSTOMER FEEDBACK</span>

          <h2>Reviews & Ratings</h2>

          <p>Discover what customers think about this product.</p>
        </div>

        <div className="reviews-heading-icon">
          <MessageSquareText size={25} strokeWidth={1.4} />
        </div>
      </div>

      {/* Rating Overview */}
      <div className="reviews-overview">
        <div className="reviews-score">
          <span className="reviews-average">{averageRating.toFixed(1)}</span>

          <Stars value={averageRating} size={19} />

          <span className="reviews-total">
            Based on {total} {total === 1 ? "review" : "reviews"}
          </span>
        </div>

        <div className="reviews-breakdown">
          {ratingCounts.map(({ star, count }) => (
            <div className="rating-row" key={star}>
              <span className="rating-row-label">{star} stars</span>

              <div className="rating-track">
                <div
                  className="rating-fill"
                  style={{
                    width: `${total ? (count / total) * 100 : 0}%`,
                  }}
                />
              </div>

              <span className="rating-count">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* FULL-WIDTH CONTENT */}
      <div className="review-content-grid">
        {/* Customer Reviews */}
        <div className="review-list-column">
          <div className="review-list-heading">
            <h3>What customers say</h3>

            <span>
              {total} {total === 1 ? "review" : "reviews"}
            </span>
          </div>

          {loading ? (
            <div className="reviews-state">
              <div className="review-spinner" />
              <p>Loading customer reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="reviews-empty">
              <div className="reviews-empty-icon">
                <MessageSquareText size={25} />
              </div>

              <h4>Be the first to share your thoughts</h4>

              <p>
                There are no reviews for this product yet. Your feedback can
                help other customers.
              </p>
            </div>
          ) : (
            <div className="reviews-list">
              {reviews.map((review) => {
                const reviewerName = review.user?.name || "Customer";

                const initials = reviewerName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase();

                return (
                  <article className="review-card" key={review.id}>
                    <div className="review-card-top">
                      <div className="review-author">
                        <div className="review-avatar">
                          {initials || <UserRound size={18} />}
                        </div>

                        <div>
                          <h4>{reviewerName}</h4>

                          <span>{formatDate(review.createdAt)}</span>
                        </div>
                      </div>

                      <Stars value={review.rating} size={15} />
                    </div>

                    <p className="review-comment">
                      {review.comment ||
                        "Customer left a rating without a comment."}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Write Review — Full Width */}
        <div className="write-review-card" id="write-review">
          <span className="write-review-eyebrow">
            {myReview && !editing ? "YOUR FEEDBACK" : "SHARE YOUR EXPERIENCE"}
          </span>

          <h3>
            {myReview && !editing
              ? "Your review"
              : editing
                ? "Edit your review"
                : "Write a review"}
          </h3>

          {/* Already Reviewed */}
          {myReview && !editing ? (
            <>
              <p className="review-form-intro">
                You have already reviewed this product. You can update or remove
                your review.
              </p>

              <div className="your-review-preview">
                <Stars value={myReview.rating} size={17} />

                <p>{myReview.comment || "No written comment."}</p>
              </div>

              <div className="your-review-actions">
                <button
                  type="button"
                  className="review-secondary-button"
                  onClick={handleEdit}
                >
                  <Pencil size={15} />
                  Edit review
                </button>

                <button
                  type="button"
                  className="review-delete-button"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <Trash2 size={15} />

                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </>
          ) : !loggedIn ? (
            /* Guest User */
            <>
              <p className="review-form-intro">
                Sign in to share your experience with this product.
              </p>

              <Link to="/login" className="review-submit-button">
                Sign in to review
                <Send size={16} />
              </Link>
            </>
          ) : (
            /* Review Form */
            <>
              <p className="review-form-intro">
                Your feedback helps other customers make better decisions.
              </p>

              <form onSubmit={handleSubmit}>
                <label className="review-field-label">Your rating</label>

                <div className="review-rating-picker">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={star <= rating ? "selected" : ""}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5`}
                    >
                      <Star
                        size={25}
                        fill={star <= rating ? "currentColor" : "none"}
                      />
                    </button>
                  ))}

                  <span>
                    {
                      ["", "Poor", "Fair", "Good", "Very good", "Excellent"][
                        rating
                      ]
                    }
                  </span>
                </div>

                <label
                  className="review-field-label"
                  htmlFor={`review-comment-${productId}`}
                >
                  Your comments <span>(Optional)</span>
                </label>

                <textarea
                  id={`review-comment-${productId}`}
                  className="review-textarea"
                  placeholder="Tell us about your experience with this product..."
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  maxLength={1000}
                  rows={5}
                />

                <div className="review-character-count">
                  {comment.length}/1000
                </div>

                <button
                  type="submit"
                  className="review-submit-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Submitting..."
                    : editing
                      ? "Save changes"
                      : "Submit review"}

                  {!submitting && <Send size={16} />}
                </button>

                {editing && (
                  <button
                    type="button"
                    className="review-cancel-button"
                    onClick={cancelEditing}
                  >
                    Cancel editing
                  </button>
                )}
              </form>
            </>
          )}

          {/* Feedback */}
          {error && <p className="review-feedback error">{error}</p>}

          {message && <p className="review-feedback success">{message}</p>}

          {/* Eligibility Note */}
          <div className="review-note">
            <CheckCircle2 size={15} />

            <span>Reviews are subject to purchase eligibility.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
