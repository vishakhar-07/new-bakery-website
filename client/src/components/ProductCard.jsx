
import { useState } from "react";
import { Link } from "react-router-dom";
import AddToCartModal from "./AddToCartModal";
import BuyNowModal from "./BuyNowModal";
import { useWishlist } from "../context/WishlistContext";

function ProductCard({ product, priority = false }) {
  const [showModal, setShowModal] = useState(false);
  const [showBuyNowModal, setShowBuyNowModal] = useState(false);

  const { isInWishlist, toggleWishlist } = useWishlist();

  const image =
    product.images && product.images.length > 0
      ? product.images[0]
      : null;

  const unavailable = product.isAvailable === false;
  const wishlisted = isInWishlist(product._id);

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    Number(product.discountPrice) > 0 &&
    Number(product.discountPrice) < Number(product.price);

  const displayPrice = hasDiscount
    ? product.discountPrice
    : product.price;

  return (
    <>
      <div className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">

        {/* Product Image */}
        <div className="relative h-48 sm:h-52 md:h-56 w-full shrink-0 overflow-hidden bg-orange-50">
          <Link to={`/product/${product.slug || product._id}`} className="block h-full">
            {image ? (
             <img
                src={image}
                alt={product.name}
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={priority ? "high" : "auto"}
                width="400"
                height="300"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-500">
                No photo yet
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={
              wishlisted ? "Remove from wishlist" : "Add to wishlist"
            }
            aria-pressed={wishlisted}
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110"
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-5 w-5 ${
                wishlisted
                  ? "fill-red-500 stroke-red-500"
                  : "fill-none stroke-stone-600"
              }`}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
          </button>
        </div>

        {/* Product Details */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">

          <h3 className="min-h-[3.5rem] line-clamp-2 font-heading text-lg font-semibold leading-7">
            <Link
              to={`/product/${product.slug || product._id}`}
              className="transition hover:text-brand"
            >
              {product.name}
            </Link>
          </h3>

          <p className="mt-2 min-h-[4.5rem] line-clamp-3 text-sm leading-6 text-stone-600">
            {product.description}
          </p>

          {/* Price */}
          <div className="mt-4 flex min-h-[2rem] flex-wrap items-center gap-2">
            <span className="text-xl font-bold text-brand">
              ₹{Number(displayPrice || 0).toLocaleString("en-IN")}
            </span>

            {hasDiscount && (
              <>
                <span className="text-sm text-stone-400 line-through">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </span>

                <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                  {Math.round(
                    ((product.price - product.discountPrice) /
                      product.price) *
                      100
                  )}
                  % OFF
                </span>
              </>
            )}
          </div>

          {/* Sizes */}
          <div className="mt-3 min-h-[1.25rem]">
            {product.sizes?.length > 0 && (
              <p className="text-xs text-stone-500">
                Sizes: {product.sizes.join(", ")}
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
            <button
              type="button"
              onClick={() => setShowModal(true)}
              disabled={unavailable}
              className="rounded-full bg-brand px-2 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50 sm:px-3 sm:text-sm"
            >
              Add to Cart
            </button>

            <button
              type="button"
              onClick={() => setShowBuyNowModal(true)}
              disabled={unavailable}
              className="rounded-full bg-stone-800 px-2 py-2.5 text-xs font-semibold text-white transition hover:bg-stone-700 disabled:opacity-50 sm:px-3 sm:text-sm"
            >
              Buy Now
            </button>
          </div>

          {unavailable && (
            <p className="mt-2 text-center text-xs text-red-600">
              Currently unavailable
            </p>
          )}
        </div>
      </div>

      {showModal && (
        <AddToCartModal
          product={product}
          onClose={() => setShowModal(false)}
        />
      )}

      {showBuyNowModal && (
        <BuyNowModal
          product={product}
          onClose={() => setShowBuyNowModal(false)}
        />
      )}
    </>
  );
}

export default ProductCard;
