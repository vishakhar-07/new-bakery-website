
import { useEffect, useState } from "react";
import api from "../api";

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("pending");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/reviews/admin");
      setReviews(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const updateApproval = async (id, isApproved) => {
    try {
      await api.patch(`/reviews/${id}/approval`, { isApproved });
      await fetchReviews();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update review."
      );
    }
  };

  const filteredReviews = reviews.filter((review) =>
    filter === "all"
      ? true
      : filter === "pending"
      ? !review.isApproved
      : review.isApproved
  );

  if (loading) {
    return <div className="p-6">Loading reviews...</div>;
  }

  return (
    <div className="p-4 md:p-8 bg-[#fffaf5] min-h-screen">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#713f12]">
            Customer Reviews
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and approve customer feedback
          </p>
        </div>

        <button
          onClick={fetchReviews}
          className="px-4 py-2 rounded-lg bg-[#9a3412] text-white hover:bg-[#7c2d12]"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-gray-500 text-sm">Total Reviews</p>
          <h2 className="text-2xl font-bold text-[#713f12]">
            {reviews.length}
          </h2>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-gray-500 text-sm">Pending Reviews</p>
          <h2 className="text-2xl font-bold text-orange-600">
            {reviews.filter((r) => !r.isApproved).length}
          </h2>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-gray-500 text-sm">Approved Reviews</p>
          <h2 className="text-2xl font-bold text-green-600">
            {reviews.filter((r) => r.isApproved).length}
          </h2>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {["pending", "approved", "all"].map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-4 py-2 rounded-lg capitalize ${
              filter === item
                ? "bg-[#9a3412] text-white"
                : "bg-white border text-gray-600"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {error && (
        <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
          {error}
        </p>
      )}

      {filteredReviews.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center text-gray-500">
          No {filter === "all" ? "" : filter} reviews found.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredReviews.map((review) => (
            <div
              key={review._id}
              className="bg-white rounded-xl p-5 shadow-sm border border-orange-100"
            >
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h3 className="font-semibold text-[#713f12]">
                    {review.product?.name || "Product"}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {review.customerName}
                  </p>
                </div>

                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    review.isApproved
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {review.isApproved ? "Approved" : "Pending"}
                </span>
              </div>

              <p className="text-yellow-500 text-lg mt-3">
                {"★".repeat(review.rating)}
                <span className="text-gray-300">
                  {"★".repeat(5 - review.rating)}
                </span>
              </p>

              <p className="text-gray-700 text-sm leading-6 mt-2">
                {review.comment}
              </p>

              <div className="text-xs text-gray-500 mt-4 space-y-1">
                <p>Phone: {review.phone}</p>
                <p>Order: {review.order?.orderNumber || "N/A"}</p>
                <p>
                  Date:{" "}
                  {new Date(review.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>

              <div className="flex gap-3 mt-5">
                {!review.isApproved && (
                  <button
                    onClick={() => updateApproval(review._id, true)}
                    className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                  >
                    Approve
                  </button>
                )}

                {review.isApproved && (
                  <button
                    onClick={() => updateApproval(review._id, false)}
                    className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Reviews;
