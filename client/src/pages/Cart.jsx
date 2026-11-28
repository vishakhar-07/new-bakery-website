
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Cart() {
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
  } = useCart();

  if (items.length === 0) {
    return (
      <section className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-heading text-4xl font-bold">
          Your cart is empty
        </h1>

        <p className="text-stone-600 mt-4">
          You have not added any cake yet.
        </p>

        <Link
          to="/cakes"
          className="inline-block mt-8 bg-brand text-white px-8 py-3 rounded-full font-semibold"
        >
          Browse Cakes
        </Link>
      </section>
    );
  }

  const handleClear = () => {
    if (window.confirm('Remove all items from your cart?')) {
      clearCart();
    }
  };

  const formatDate = (date) => {
    if (!date) return '';

    const [year, month, day] = date.split('-');

    if (year && month && day) {
      return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
      ).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }

    return new Date(date).toLocaleDateString('en-IN');
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-4xl font-bold">
            Your Cart
          </h1>

          <p className="text-stone-600 mt-2">
            Review your delicious picks before placing your order.
          </p>
        </div>

        <span className="text-sm bg-orange-100 text-orange-800 px-4 py-2 rounded-full font-medium">
          {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      <div className="grid gap-8 mt-10 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl shadow-sm p-4 flex flex-col sm:flex-row gap-4"
            >
              {/* Product Image */}
              {item.referenceImage || item.image ? (
                <img
                  src={item.referenceImage || item.image}
                  alt={item.name}
                  className="w-full h-48 sm:w-28 sm:h-28 object-cover rounded-xl shrink-0"
                />
              ) : (
                <div className="w-full h-48 sm:w-28 sm:h-28 rounded-xl bg-orange-100 shrink-0 flex items-center justify-center text-xs text-stone-500">
                  No photo
                </div>
              )}

              <div className="flex-1 min-w-0">
                {/* Product Name */}
                <h3 className="font-heading text-lg font-semibold break-words">
                  {item.name}
                </h3>

                {/* Custom Cake Badge */}
                {item.isCustomCake && (
                  <span className="inline-block mt-2 text-xs bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
                    Custom Cake
                  </span>
                )}

                {/* Product Details */}
                <div className="text-sm text-stone-600 mt-3 space-y-1.5">
                  {item.size && (
                    <p>
                      <span className="font-medium text-stone-800">
                        Size:
                      </span>{' '}
                      {item.size}
                    </p>
                  )}

                  {item.flavour && (
                    <p>
                      <span className="font-medium text-stone-800">
                        Flavour:
                      </span>{' '}
                      {item.flavour}
                    </p>
                  )}

                  {item.messageOnCake && (
                    <p className="break-words">
                      <span className="font-medium text-stone-800">
                        Message on cake:
                      </span>{' '}
                      &ldquo;{item.messageOnCake}&rdquo;
                    </p>
                  )}

                  {item.customDetails && (
                    <p className="break-words">
                      <span className="font-medium text-stone-800">
                        Design idea:
                      </span>{' '}
                      {item.customDetails}
                    </p>
                  )}

                  {item.requestedDeliveryDate && (
                    <p>
                      <span className="font-medium text-stone-800">
                        Preferred delivery:
                      </span>{' '}
                      {formatDate(item.requestedDeliveryDate)}
                    </p>
                  )}

                  {item.referenceImage && (
                    <p className="text-green-700 text-xs font-medium pt-1">
                      ✓ Reference image attached
                    </p>
                  )}

                  {item.imageName && item.referenceImage && (
                    <p className="text-xs text-stone-500 break-all">
                      {item.imageName}
                    </p>
                  )}
                </div>

                {/* Quantity and Remove */}
                <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                  <div className="inline-flex items-center border border-orange-200 rounded-full">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 text-lg disabled:opacity-40"
                    >
                      &minus;
                    </button>

                    <span className="w-8 text-center font-semibold">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      disabled={item.quantity >= 50}
                      aria-label="Increase quantity"
                      className="w-9 h-9 text-lg disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-sm font-semibold text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="bg-white rounded-2xl shadow-sm p-6 h-fit">
          <h2 className="font-heading text-2xl font-semibold">
            Order Summary
          </h2>

          <div className="flex justify-between text-sm mt-5">
            <span className="text-stone-600">
              Cakes and items
            </span>

            <span className="font-semibold">
              {totalItems}
            </span>
          </div>

          <div className="flex justify-between text-sm mt-3">
            <span className="text-stone-600">
              Different products
            </span>

            <span className="font-semibold">
              {items.length}
            </span>
          </div>

          <div className="border-t border-orange-100 mt-5 pt-4">
            <p className="text-xs text-stone-500 leading-relaxed">
              No online payment. We will call you to confirm your order
              and delivery time.
            </p>
          </div>

          <Link
            to="/checkout"
            className="block text-center mt-6 bg-brand text-white py-4 rounded-full font-semibold hover:opacity-90 transition"
          >
            Place Order
          </Link>

          <Link
            to="/cakes"
            className="block text-center mt-3 border-2 border-choco py-3 rounded-full font-semibold hover:bg-orange-50 transition"
          >
            Add More Items
          </Link>

          <button
            type="button"
            onClick={handleClear}
            className="block w-full text-center mt-4 text-sm text-stone-500 hover:text-red-700"
          >
            Clear Cart
          </button>
        </aside>
      </div>
    </section>
  );
}

export default Cart;
