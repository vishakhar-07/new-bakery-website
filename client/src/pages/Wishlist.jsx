
import { useState } from "react";
import { Link } from "react-router-dom";
import AddToCartModal from "../components/AddToCartModal";
import { useWishlist } from "../context/WishlistContext";

function Wishlist() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const [selectedProduct, setSelectedProduct] = useState(null);

  if (wishlist.length === 0) {
    return (
      <section className="max-w-xl mx-auto px-6 py-24 text-center">
        <div className="text-6xl text-red-400 mb-5">♡</div>

        <h1 className="font-heading text-4xl font-bold">
          Your Wishlist is Empty
        </h1>

        <p className="text-stone-600 mt-4">
          Save your favourite cakes, pastries and chocolates here.
        </p>

        <Link
          to="/cakes"
          className="inline-block mt-8 bg-brand text-white px-8 py-3 rounded-full font-semibold"
        >
          Explore Products
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="font-heading text-4xl font-bold">
            My Wishlist <span className="text-red-500">♡</span>
          </h1>

          <p className="text-stone-600 mt-2">
            {wishlist.length} saved{" "}
            {wishlist.length === 1 ? "item" : "items"}
          </p>
        </div>

        <Link
          to="/cakes"
          className="border-2 border-choco px-6 py-2.5 rounded-full font-semibold hover:bg-orange-50 transition"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-10">
        {wishlist.map((product) => {
          const image = product.images?.[0];
          const unavailable = product.isAvailable === false;

          const hasDiscount =
            product.discountPrice !== null &&
            product.discountPrice !== undefined &&
            Number(product.discountPrice) > 0 &&
            Number(product.discountPrice) < Number(product.price);

          const displayPrice = hasDiscount
            ? product.discountPrice
            : product.price;

          return (
            <div
              key={product._id}
              className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition"
            >
              <div className="relative">
                {image ? (
                  <img
                    src={image}
                    alt={product.name}
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div className="h-56 bg-orange-100 flex items-center justify-center text-sm text-stone-500">
                    No photo yet
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => removeFromWishlist(product._id)}
                  aria-label="Remove from wishlist"
                  className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-red-500 text-2xl hover:scale-110 transition"
                >
                  ♥
                </button>
              </div>

              <div className="p-5">
                <h2 className="font-heading text-xl font-semibold">
                  {product.name}
                </h2>

                <p className="text-stone-600 text-sm mt-2 line-clamp-2">
                  {product.description}
                </p>

                <div className="flex items-center gap-3 mt-4">
                  <span className="text-xl font-bold text-brand">
                    ₹{Number(displayPrice || 0).toLocaleString("en-IN")}
                  </span>

                  {hasDiscount && (
                    <span className="text-sm text-stone-400 line-through">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  disabled={unavailable}
                  className="w-full mt-5 bg-brand text-white py-3 rounded-full text-sm font-semibold disabled:opacity-50"
                >
                  {unavailable ? "Currently unavailable" : "Add to Cart"}
                </button>

                <button
                  type="button"
                  onClick={() => removeFromWishlist(product._id)}
                  className="w-full mt-3 text-sm font-semibold text-red-600 hover:underline"
                >
                  Remove from Wishlist
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {selectedProduct && (
        <AddToCartModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </section>
  );
}

export default Wishlist;
