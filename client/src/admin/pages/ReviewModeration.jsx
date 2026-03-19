import React, { useState, useEffect } from "react";
import axios from "axios";
import { Check, X, Star, MessageCircle, User, Box, Clock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function ReviewModeration() {
  const { token, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("pending");

  const fetchReviews = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get(
        `http://localhost:5000/api/admin/reviews?status=${filter}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setReviews(data);
    } catch (err) {
      console.error("Error fetching reviews:", err);
      setError(err.response?.data?.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchReviews();
    }
  }, [filter, token]);

  const handleApprove = async (id) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/admin/reviews/${id}/approve`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      fetchReviews();
    } catch (err) {
      console.error("Error approving review:", err);
    }
  };

  const handleReject = async (id) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/admin/reviews/${id}/reject`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      fetchReviews();
    } catch (err) {
      console.error("Error rejecting review:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Review Moderation
          </h1>
          <p className="text-slate-500 text-sm">
            Approve or reject customer product reviews.
          </p>
        </div>

        <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm self-start">
          <button
            onClick={() => setFilter("pending")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              filter === "pending"
                ? "bg-blue-600 text-white"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter("approved")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              filter === "approved"
                ? "bg-green-600 text-white"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter("rejected")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              filter === "rejected"
                ? "bg-red-600 text-white"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Rejected
          </button>
        </div>
      </div>

      {!isAuthenticated ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
            <User size={32} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Not Logged In</h2>
          <p className="text-slate-500">
            Please sign in to access review moderation.
          </p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 rounded-xl p-8 text-center flex flex-col items-center">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-red-500 shadow-sm mb-4">
            <X size={24} />
          </div>
          <h2 className="text-lg font-bold text-red-900">
            Error Loading Reviews
          </h2>
          <p className="text-red-600 text-sm mb-4">{error}</p>
          <button
            onClick={fetchReviews}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 transition shadow-md shadow-red-500/20"
          >
            Try Again
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
            <MessageCircle size={32} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            No {filter} reviews
          </h2>
          <p className="text-slate-500">
            There are no reviews matching this filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
            >
              <div className="p-5 flex-1 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                      <User size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 leading-none">
                        {review.user?.name || "Anonymous User"}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {review.user?.email || "No email"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded text-green-600 text-sm font-bold border border-green-100">
                    <Star size={14} fill="currentColor" />
                    {review.rating}
                  </div>
                </div>

                <div className="flex items-start gap-2 text-slate-600 group">
                  <Box size={16} className="shrink-0 mt-0.5 text-slate-400" />
                  <p className="text-xs font-semibold leading-relaxed group-hover:text-blue-600 transition-colors">
                    {review.product?.name || "Unknown Product"}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 relative h-24 overflow-y-auto">
                  <p className="text-sm text-slate-700 italic">
                    "{review.comment}"
                  </p>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-400 border-t border-slate-50 pt-2">
                  <Clock size={12} />
                  <span>
                    {new Date(review.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              {review.status === "pending" && (
                <div className="flex border-t border-slate-100">
                  <button
                    onClick={() => handleApprove(review._id)}
                    className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold text-green-600 bg-green-50 hover:bg-green-100 transition-colors border-r border-slate-100"
                  >
                    <Check size={18} />
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(review._id)}
                    className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                  >
                    <X size={18} />
                    Reject
                  </button>
                </div>
              )}
              {review.status === "approved" && (
                <button
                  onClick={() => handleReject(review._id)}
                  className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all border-t border-slate-50"
                >
                  Reject approved review
                </button>
              )}
              {review.status === "rejected" && (
                <button
                  onClick={() => handleApprove(review._id)}
                  className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-green-500 hover:bg-green-50 transition-all border-t border-slate-50"
                >
                  Approve rejected review
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
