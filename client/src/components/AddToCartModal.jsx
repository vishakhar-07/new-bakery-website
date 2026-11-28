
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { validateText } from '../utils/validators';

const OTHER = '__other__';

const flavourOptions = [
  'Chocolate',
  'Vanilla',
  'Butterscotch',
  'Black Forest',
  'White Forest',
  'Red Velvet',
  'Pineapple',
  'Strawberry',
  'Mango',
  'Coffee',
  'Oreo',
  'Blueberry',
];

const inputClass =
  'w-full border border-orange-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:border-brand';

function AddToCartModal({ product, onClose }) {
  const { addItem } = useCart();

  const hasSizes = product.sizes && product.sizes.length > 0;

  const [size, setSize] = useState('');
  const [flavourChoice, setFlavourChoice] = useState('');
  const [customFlavour, setCustomFlavour] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [messageOnCake, setMessageOnCake] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  const [addedFlavour, setAddedFlavour] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const showCustomBox = flavourChoice === OTHER;

  const finalFlavour = showCustomBox
    ? customFlavour.trim()
    : flavourChoice;

  const handleAdd = () => {
    setError('');

    if (hasSizes && !size) {
      setError('Please choose a size.');
      return;
    }

    if (!flavourChoice) {
      setError('Please choose a flavour.');
      return;
    }

    if (flavourChoice === OTHER && !customFlavour.trim()) {
      setError('Please write your flavour.');
      return;
    }

    const problem =
      validateText(customFlavour, {
        label: 'Flavour',
        minChars: 2,
        maxChars: 40,
        required: false,
      }) ||
      validateText(messageOnCake, {
        label: 'Message on cake',
        maxChars: 40,
        required: false,
      }) ||
      validateText(details, {
        label: 'Design idea',
        maxChars: 300,
        required: false,
      });

    if (problem) {
      setError(problem);
      return;
    }

    addItem({
      id: `${product._id}|${size}|${finalFlavour}|${messageOnCake.trim()}|${details.trim()}`,
      productId: product._id,
      name: product.name,
      image:
        product.images && product.images[0]
          ? product.images[0]
          : '',
      size,
      flavour: finalFlavour,
      quantity,
      messageOnCake: messageOnCake.trim(),
      customDetails: details.trim(),
    });

    setAddedFlavour(finalFlavour);
    setAdded(true);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="bg-white rounded-3xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl"
      >
        {added ? (
          <div className="text-center p-6 sm:p-8 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="w-14 h-14 mx-auto rounded-full bg-green-100 text-green-700 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-7 h-7"
                aria-hidden="true"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2
              id="modal-title"
              className="font-heading text-2xl font-bold mt-4"
            >
              Added to cart!
            </h2>

            <p className="text-stone-600 text-sm mt-2">
              {product.name}
              {size && `, ${size}`} x {quantity}
            </p>

            {addedFlavour && (
              <p className="text-stone-600 text-sm">
                Flavour: {addedFlavour}
              </p>
            )}

            <div className="flex flex-col gap-3 mt-7">
              <Link
                to="/cart"
                onClick={onClose}
                className="bg-brand text-white py-3 rounded-full font-semibold hover:brightness-90 active:scale-95 transition"
              >
                View Cart
              </Link>

              <button
                type="button"
                onClick={onClose}
                className="border-2 border-choco py-2.5 rounded-full font-semibold hover:bg-orange-50 active:scale-95 transition"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Fixed Header */}
            <div className="shrink-0 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-orange-100 bg-white">
              <h2
                id="modal-title"
                className="font-heading text-xl sm:text-2xl font-bold"
              >
                {product.name}
              </h2>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="shrink-0 w-9 h-9 rounded-full bg-orange-50 text-2xl leading-none text-stone-500 hover:text-choco hover:bg-orange-100 active:scale-95 transition"
              >
                &times;
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {product.images && product.images[0] && (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-40 sm:h-44 object-cover rounded-2xl"
                />
              )}

              <div className="flex flex-col gap-4 mt-5">
                {hasSizes && (
                  <div>
                    <label
                      htmlFor="size"
                      className="block text-sm font-medium mb-2"
                    >
                      Size / weight
                    </label>

                    <select
                      id="size"
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Choose a size</option>

                      {product.sizes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Flavour Dropdown */}
                <div>
                  <label
                    htmlFor="flavour"
                    className="block text-sm font-medium mb-2"
                  >
                    Flavour
                  </label>

                  <select
                    id="flavour"
                    value={flavourChoice}
                    onChange={(e) => {
                      setFlavourChoice(e.target.value);
                      setCustomFlavour('');
                      setError('');
                    }}
                    className={inputClass}
                  >
                    <option value="">Choose a flavour</option>

                    {flavourOptions.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}

                    <option value={OTHER}>
                      Other (write your own)
                    </option>
                  </select>
                </div>

                {/* Custom Flavour Input */}
                {showCustomBox && (
                  <div>
                    <label
                      htmlFor="customFlavour"
                      className="block text-sm font-medium mb-2"
                    >
                      Your flavour
                    </label>

                    <input
                      id="customFlavour"
                      type="text"
                      maxLength={40}
                      value={customFlavour}
                      onChange={(e) => setCustomFlavour(e.target.value)}
                      placeholder="Example: Mango, Red velvet"
                      className={inputClass}
                    />
                  </div>
                )}

                {/* Quantity */}
                <div>
                  <span className="block text-sm font-medium mb-2">
                    Quantity
                  </span>

                  <div className="inline-flex items-center border border-orange-200 rounded-full">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      aria-label="Decrease quantity"
                      className="w-10 h-10 text-xl hover:bg-orange-50 active:scale-95 transition"
                    >
                      &minus;
                    </button>

                    <span className="w-10 text-center font-semibold">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => setQuantity(Math.min(50, quantity + 1))}
                      aria-label="Increase quantity"
                      className="w-10 h-10 text-xl hover:bg-orange-50 active:scale-95 transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Message on Cake */}
                <div>
                  <label
                    htmlFor="msg"
                    className="block text-sm font-medium mb-2"
                  >
                    Message on cake (optional)
                  </label>

                  <input
                    id="msg"
                    type="text"
                    maxLength={40}
                    value={messageOnCake}
                    onChange={(e) => setMessageOnCake(e.target.value)}
                    placeholder="Example: Happy Birthday Riya"
                    className={inputClass}
                  />

                  <p className="text-xs text-stone-500 mt-1 text-right">
                    {messageOnCake.length}/40
                  </p>
                </div>

                {/* Special Request */}
                <div>
                  <label
                    htmlFor="details"
                    className="block text-sm font-medium mb-2"
                  >
                    Design idea / special request (optional)
                  </label>

                  <textarea
                    id="details"
                    rows="3"
                    maxLength={300}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Theme, colours, eggless, less sugar..."
                    className={`${inputClass} resize-none`}
                  />

                  <p className="text-xs text-stone-500 mt-1 text-right">
                    {details.length}/300
                  </p>
                </div>
              </div>
            </div>

            {/* Fixed Footer */}
            <div className="shrink-0 px-5 sm:px-6 py-4 border-t border-orange-100 bg-white">
              {error && (
                <p className="text-red-700 text-sm mb-3" role="alert">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={handleAdd}
                className="w-full bg-brand text-white py-3.5 rounded-full font-semibold hover:brightness-90 active:scale-95 transition"
              >
                Add to Cart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AddToCartModal;
