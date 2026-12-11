
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api";
import { cachedGet, findCachedProduct, getCachedData } from "../utils/storeCache";
import AddToCartModal from "../components/AddToCartModal";
import BuyNowModal from "../components/BuyNowModal";
import Seo from "../components/Seo";
import { SITE_NAME, absoluteUrl } from "../config/site";
import ProductCard from "../components/ProductCard";

const inputClass =
  "w-full bg-[#FFFCF9] border border-orange-100 rounded-xl px-4 py-3.5 text-sm text-stone-700 placeholder:text-stone-400 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100";

function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(() => findCachedProduct(slug));
  const [loading, setLoading] = useState(() => !findCachedProduct(slug));
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showBuyNowModal, setShowBuyNowModal] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Fetch product by ID or slug
  useEffect(() => {
    let cancelled = false;
    const cachedProduct = findCachedProduct(slug);

    const fetchProduct = async () => {
      try {
        if (cachedProduct) {
          setProduct(cachedProduct);
          setLoading(false);
        } else {
          setLoading(true);
        }
        setError("");

        const data = await cachedGet(`/products/${slug}`);
        if (cancelled) return;
        setProduct(data);

        if (data.slug && data.slug !== slug) {
          navigate(`/product/${data.slug}`, {
            replace: true,
          });
        }
      } catch (err) {
        if (cancelled) return;
        console.error("Product details error:", err);
        if (!cachedProduct) {
          setProduct(null);
          setError("Product could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProduct();
    return () => {
      cancelled = true;
    };
  }, [slug, navigate]);

  const productId = product?._id;

  // Fetch product reviews
  const fetchReviews = async () => {
    if (!productId) return;

    try {
      const response = await api.get(
        `/reviews/product/${productId}`
      );

      setReviews(response.data.reviews || []);
      setAverageRating(response.data.averageRating || 0);
      setTotalReviews(response.data.totalReviews || 0);
    } catch (err) {
      console.error("Could not load reviews:", err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  // Fetch related products
  useEffect(() => {
    let cancelled = false;

    const buildRelated = (items) =>
      (Array.isArray(items) ? items : [])
        .filter(
          (item) =>
            item._id !== product._id &&
            item.isAvailable !== false
        )
        .sort((a, b) => {
          const aMatch =
            a.subCategory === product.subCategory ? 1 : 0;
          const bMatch =
            b.subCategory === product.subCategory ? 1 : 0;

          return bMatch - aMatch;
        })
        .slice(0, 4);

    const fetchRelatedProducts = async () => {
      if (!product?._id || !product?.category) return;

      const cached = getCachedData("/products", {
        category: product.category,
      });
      if (Array.isArray(cached)) {
        setRelatedProducts(buildRelated(cached));
      }

      try {
        const data = await cachedGet("/products", {
          params: {
            category: product.category,
          },
        });

        if (!cancelled) {
          setRelatedProducts(buildRelated(data));
        }
      } catch (err) {
        console.error("Related products error:", err);
        if (!cancelled && !Array.isArray(cached)) {
          setRelatedProducts([]);
        }
      }
    };

    fetchRelatedProducts();
    return () => {
      cancelled = true;
    };
  }, [product?._id, product?.category, product?.subCategory]);

  // Submit review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    setReviewError("");
    setReviewMessage("");

    const cleanOrderNumber = orderNumber.trim();
    const cleanPhone = phone.trim();

    if (!cleanOrderNumber || !cleanPhone) {
      setReviewError(
        "Please enter your order number and phone number."
      );
      return;
    }

    if (!/^\+?[1-9]\d{7,14}$/.test(cleanPhone)) {
      setReviewError(
        "Please enter a valid phone number with country code, e.g. +919876543210."
      );
      return;
    }

    if (rating < 1 || rating > 5) {
      setReviewError("Please select a star rating.");
      return;
    }

    if (comment.trim().length < 5) {
      setReviewError(
        "Feedback must contain at least 5 characters."
      );
      return;
    }

    try {
      setReviewLoading(true);

      const response = await api.post("/reviews", {
        orderNumber: cleanOrderNumber,
        phone: cleanPhone,
        productId,
        rating,
        comment: comment.trim(),
      });

      setReviewMessage(
        response.data.message ||
          "Your review has been submitted and is awaiting approval."
      );

      setOrderNumber("");
      setPhone("");
      setRating(0);
      setComment("");
    } catch (err) {
      setReviewError(
        err.response?.data?.message ||
          "Could not submit review. Please try again."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <p className="text-center py-20">
        Loading product...
      </p>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center py-20">
        <Seo title="Product Not Found" noindex />

        <p className="text-red-600">
          {error || "Product not found."}
        </p>

        <Link
          to="/cakes"
          className="text-brand underline mt-4 inline-block"
        >
          Back to products
        </Link>
      </div>
    );
  }

  const hasDiscount =
    product.discountPrice &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount
    ? product.discountPrice
    : product.price;

  const productPath = `/product/${product.slug || product._id}`;

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">

      {/* SEO */}
      <Seo
        title={
          product.metaTitle ||
          `${product.name} - Order Online in Indore`
        }
        description={
          product.metaDescription || product.description
        }
        image={product.images?.[0]}
        path={productPath}
        type="product"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description,
            image: product.images?.length
              ? product.images.map((img) => absoluteUrl(img))
              : undefined,
            sku: product._id,
            category: product.category,
            brand: {
              "@type": "Brand",
              name: SITE_NAME,
            },
            offers: displayPrice
              ? {
                  "@type": "Offer",
                  url: absoluteUrl(productPath),
                  priceCurrency: "INR",
                  price: Number(displayPrice),
                  availability: product.isAvailable
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",
                }
              : undefined,
            aggregateRating:
              totalReviews > 0
                ? {
                    "@type": "AggregateRating",
                    ratingValue: averageRating,
                    reviewCount: totalReviews,
                  }
                : undefined,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: absoluteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: product.category,
                item: absoluteUrl(`/${product.category}`),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: product.name,
                item: absoluteUrl(productPath),
              },
            ],
          },
        ]}
      />

      {/* Product Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">

        <div>
          {product.images?.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-[400px] object-cover rounded-3xl shadow-lg"
            />
          ) : (
            <div className="w-full h-[400px] bg-orange-100 rounded-3xl flex items-center justify-center">
              No image available
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-sm uppercase tracking-[0.2em] text-brand font-semibold">
            {product.category}
          </p>

          <h1 className="font-heading text-3xl sm:text-4xl font-bold mt-3 text-[#593B2D]">
            {product.name}
          </h1>

          <div className="flex items-center gap-2 mt-4">
            <span className="text-yellow-500 text-xl">
              {"★".repeat(Math.round(averageRating))}
              {"☆".repeat(5 - Math.round(averageRating))}
            </span>

            <span className="text-sm text-stone-500">
              {averageRating.toFixed(1)} ({totalReviews} reviews)
            </span>
          </div>

          <div className="flex items-center gap-3 mt-5">
            <span className="text-3xl font-bold text-brand">
              ₹{Number(displayPrice || 0).toLocaleString("en-IN")}
            </span>

            {hasDiscount && (
              <span className="text-stone-400 line-through">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <p className="text-stone-600 leading-7 mt-5">
            {product.description}
          </p>

          {product.sizes?.length > 0 && (
            <div className="mt-5">
              <h3 className="font-semibold text-[#593B2D]">
                Available Sizes
              </h3>

              <p className="text-stone-600 mt-2">
                {product.sizes.join(", ")}
              </p>
            </div>
          )}

          {product.flavours?.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold text-[#593B2D]">
                Available Flavours
              </h3>

              <p className="text-stone-600 mt-2">
                {product.flavours.join(", ")}
              </p>
            </div>
          )}

          {/* Add to Cart and Buy Now Buttons */}
          <div className="grid grid-cols-2 gap-3 mt-8">
            <button
              type="button"
              disabled={product.isAvailable === false}
              onClick={() => setShowModal(true)}
              className="bg-brand text-white px-5 py-3.5 rounded-full font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              Add to Cart
            </button>

            <button
              type="button"
              disabled={product.isAvailable === false}
              onClick={() => setShowBuyNowModal(true)}
              className="bg-[#593B2D] text-white px-5 py-3.5 rounded-full font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              Buy Now →
            </button>
          </div>

          {product.isAvailable === false && (
            <p className="text-red-500 text-sm mt-2">
              Currently unavailable
            </p>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-orange-100 pt-12">
          <div className="text-center">
            <p className="text-brand uppercase tracking-[0.2em] text-xs font-semibold">
              You May Also Like
            </p>

            <h2 className="font-heading text-3xl font-bold mt-3 text-[#593B2D]">
              Related Products
            </h2>

            <p className="text-stone-500 mt-2">
              Discover more delicious treats from Sweet Oven.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <div className="mt-20 border-t border-orange-100 pt-12">

        <div className="text-center max-w-xl mx-auto">
          <p className="text-brand uppercase tracking-[0.2em] text-xs font-semibold">
            Customer Love
          </p>

          <h2 className="font-heading text-3xl font-bold mt-3 text-[#593B2D]">
            Customer Reviews
          </h2>

          <p className="text-stone-500 mt-2">
            Real experiences shared by our happy customers.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center bg-[#FFF9F3] border border-orange-100 rounded-2xl p-6">
          <p className="text-4xl font-bold text-[#593B2D]">
            {averageRating.toFixed(1)}
          </p>

          <div className="text-yellow-500 text-2xl mt-1">
            {"★".repeat(Math.round(averageRating))}
            {"☆".repeat(5 - Math.round(averageRating))}
          </div>

          <p className="text-sm text-stone-500 mt-2">
            Based on {totalReviews} approved reviews
          </p>
        </div>

        {reviews.length === 0 ? (
          <p className="mt-8 text-center text-stone-500">
            No approved reviews yet. Be the first to share your experience!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="bg-white border border-orange-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-[#593B2D]">
                    {review.customerName}
                  </h3>

                  <span className="text-yellow-500">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                </div>

                <p className="text-stone-600 mt-4 leading-7">
                  {review.comment}
                </p>

                <p className="text-xs text-stone-400 mt-4">
                  {new Date(review.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Form */}
      <div className="mt-20 rounded-[2rem] bg-[#FBEEE2] p-5 sm:p-10 lg:p-14">
        <div className="max-w-2xl mx-auto">

          <div className="text-center mb-8">
            <span className="text-3xl">♡</span>

            <p className="text-brand text-xs font-semibold uppercase tracking-[0.2em] mt-3">
              Your Experience Matters
            </p>

            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#593B2D] mt-3">
              Share Your Sweet Experience
            </h2>

            <p className="text-stone-600 text-sm mt-3 leading-6">
              Tried our {product.name}? We'd love to hear what you think!
            </p>
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 sm:p-9 space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-semibold text-[#593B2D] mb-2">
                  Order Number
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  value={orderNumber}
                  onChange={(e) =>
                    setOrderNumber(
                      e.target.value.replace(/[^0-9#]/g, "")
                    )
                  }
                  placeholder="e.g. 1001"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#593B2D] mb-2">
                  Phone Number
                </label>

                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(
                      /[^0-9+]/g,
                      ""
                    );
                    setPhone(value);
                  }}
                  placeholder="e.g. +919876543210"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <p className="text-xs text-stone-400 -mt-3">
              Enter the same phone number used during checkout, including country code (+91).
            </p>

            <div className="text-center py-3">
              <label className="block text-sm font-semibold text-[#593B2D] mb-3">
                How was your experience?
              </label>

              <div className="flex justify-center gap-2 sm:gap-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                    aria-pressed={rating === star}
                    className={`text-4xl sm:text-5xl transition duration-200 hover:scale-125 ${
                      star <= rating
                        ? "text-[#E6A52E]"
                        : "text-stone-200 hover:text-yellow-300"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <p className="text-xs text-stone-500 mt-3">
                {rating === 0
                  ? "Select your rating"
                  : ["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating]}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#593B2D] mb-2">
                Your Feedback
              </label>

              <textarea
                rows="5"
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about the taste, quality and your overall experience..."
                className={`${inputClass} resize-none`}
                required
              />

              <p className="text-xs text-stone-400 text-right mt-2">
                {comment.length}/1000 characters
              </p>
            </div>

            {reviewError && (
              <p
                className="bg-red-50 text-red-700 border border-red-100 rounded-xl p-3 text-sm"
                role="alert"
              >
                {reviewError}
              </p>
            )}

            {reviewMessage && (
              <p
                className="bg-green-50 text-green-700 border border-green-100 rounded-xl p-3 text-sm"
                role="status"
              >
                {reviewMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={reviewLoading}
              className="w-full bg-brand text-white py-4 rounded-full font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {reviewLoading
                ? "Submitting Your Review..."
                : "Submit My Review →"}
            </button>

            <p className="text-center text-xs text-stone-400">
              Reviews are published after admin approval.
            </p>
          </form>
        </div>
      </div>

      {/* Add to Cart Modal */}
      {showModal && (
        <AddToCartModal
          product={product}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* Separate Buy Now Modal */}
      {showBuyNowModal && (
        <BuyNowModal
          product={product}
          onClose={() => setShowBuyNowModal(false)}
        />
      )}

    </section>
  );
}

export default ProductDetails;
