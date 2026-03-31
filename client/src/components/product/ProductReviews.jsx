import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";
import { Check, Clock, MessageSquare, ShieldCheck, User } from "lucide-react";

/* ══ STAR RATING DISPLAY ══ */
function Stars({ value = 0, size = 14 }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (value >= i)
      stars.push(<FaStar key={i} size={size} className="text-amber-400" />);
    else if (value >= i - 0.5)
      stars.push(
        <FaStarHalfAlt key={i} size={size} className="text-amber-400" />,
      );
    else
      stars.push(<FaRegStar key={i} size={size} className="text-slate-300" />);
  }
  return <span className="flex items-center gap-0.5">{stars}</span>;
}

export default function ProductReviews({ productId }) {
  const { user, token, isAuthenticated } = useAuth();
  const { notify } = useNotification();

  const [reviews, setReviews] = useState([]);
  const [myReview, setMyReview] = useState(null);
  const [loading, setLoading] = useState(true);

  // Submit Form State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/reviews/product/${productId}`,
      );
      setReviews(data);
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyReview = async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/reviews/me/${productId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setMyReview(data);
    } catch (err) {
      console.error("Error fetching my review:", err);
    }
  };

  useEffect(() => {
    fetchReviews();
    fetchMyReview();
  }, [productId, isAuthenticated, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return notify("Please add a comment", "error");

    try {
      setSubmitting(true);
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/reviews/${productId}`,
        { rating, comment },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      notify(
        "Review submitted! It will appear after admin approval.",
        "success",
      );
      setMyReview(data.review);
    } catch (err) {
      notify(err.response?.data?.message || "Failed to submit review", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          Ratings & Reviews
          <span className="bg-slate-100 text-slate-500 text-xs px-2 py-0.5 rounded-full font-medium">
            {reviews.length}
          </span>
        </h2>
      </div>

      {/* SUBMIT REVIEW FORM */}
      {isAuthenticated ? (
        myReview ? (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-start gap-4">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="font-bold text-blue-900 text-sm">
                {myReview.status === "pending"
                  ? "Review Pending Approval"
                  : "You've shared your thoughts!"}
              </p>
              <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                {myReview.status === "pending"
                  ? "Thank you! Your review has been submitted and is currently being moderated. It will be visible to others once approved by our team."
                  : "Your review is live and helping other shoppers make better choices."}
              </p>
              <div className="mt-3 bg-white/50 p-3 rounded-xl border border-blue-100/50">
                <div className="flex items-center gap-2 mb-1">
                  <Stars value={myReview.rating} size={12} />
                  <span className="text-[10px] text-blue-400">
                    • {new Date(myReview.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-slate-800 italic">
                  "{myReview.comment}"
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-100 rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Write a Review
              </h3>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(s)}
                    className="p-1 transition-transform active:scale-90"
                  >
                    <FaStar
                      size={20}
                      className={
                        (hoverRating || rating) >= s
                          ? "text-amber-400"
                          : "text-slate-200"
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              placeholder="What did you like or dislike? How was the quality?"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-slate-50 border-none focus:ring-2 ring-blue-500 rounded-xl p-4 text-sm resize-none placeholder:text-slate-400"
              required
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-slate-900 text-white py-3 rounded-xl text-sm font-bold hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
            >
              {submitting ? (
                "Submitting..."
              ) : (
                <>
                  Post Review
                  <Check
                    size={16}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </>
              )}
            </button>
          </form>
        )
      ) : (
        <div className="bg-slate-50 rounded-2xl p-6 text-center">
          <p className="text-sm text-slate-500 mb-4 font-medium">
            Please login to share your experience with this product.
          </p>
          <a
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition"
          >
            Sign in to Review
          </a>
        </div>
      )}

      {/* REVIEWS LIST */}
      <div className="space-y-4">
        {loading ? (
          [1, 2].map((i) => (
            <div
              key={i}
              className="h-32 bg-slate-100 animate-pulse rounded-2xl"
            />
          ))
        ) : reviews.length === 0 ? (
          <div className="py-10 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-3">
              <MessageSquare size={24} />
            </div>
            <p className="text-sm text-slate-400 font-medium">
              No customer reviews yet. Be the first to rate!
            </p>
          </div>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev._id}
              className="bg-white border border-slate-50 rounded-2xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                    <User size={14} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {rev.user?.name || "Verified Customer"}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Stars value={rev.rating} size={10} />
                      <span className="text-[10px] text-slate-400">
                        • {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                "{rev.comment}"
              </p>
              <div className="mt-3 flex items-center gap-1.5 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded w-fit uppercase tracking-wider">
                <Check size={10} /> Certified Buyer
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
