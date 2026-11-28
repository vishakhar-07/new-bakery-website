
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { validateText } from '../utils/validators';

const sizes = ['0.5 kg', '1 kg', '1.5 kg', '2 kg', '3 kg', '4 kg or more'];

const flavours = [
  'Chocolate',
  'Vanilla',
  'Black Forest',
  'White Forest',
  'Red Velvet',
  'Butterscotch',
  'Strawberry',
  'Pineapple',
  'Blueberry',
  'Oreo',
  'Coffee',
  'Mango',
];

const inputClass =
  'w-full border border-orange-200 rounded-xl px-4 py-3 text-sm bg-white text-stone-900 focus:outline-none focus:border-brand';

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// Image ko resize aur compress karna
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const maxSize = 1200;

        const scale = Math.min(
          maxSize / image.width,
          maxSize / image.height,
          1
        );

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Image processing failed.'));
          return;
        }

        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };

      image.onerror = () => reject(new Error('Unable to read image.'));
      image.src = reader.result;
    };

    reader.onerror = () => reject(new Error('Unable to upload image.'));
    reader.readAsDataURL(file);
  });
}

function CustomCakeModal({ onClose }) {
  const { addItem } = useCart();

  const [title, setTitle] = useState('');
  const [size, setSize] = useState('');
  const [flavour, setFlavour] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [messageOnCake, setMessageOnCake] = useState('');
  const [details, setDetails] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [referenceImage, setReferenceImage] = useState('');
  const [imageName, setImageName] = useState('');
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  const [uploading, setUploading] = useState(false);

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

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError('');

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a JPG, PNG or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    try {
      setUploading(true);

      const compressed = await compressImage(file);

      setReferenceImage(compressed);
      setImageName(file.name);
    } catch {
      setError('Image upload failed. Please try another image.');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = () => {
    setReferenceImage('');
    setImageName('');

    const input = document.getElementById('c-image');
    if (input) input.value = '';
  };

  const handleAdd = () => {
    setError('');

    const problem =
      validateText(title, {
        label: 'Cake name',
        minChars: 3,
        maxChars: 50,
      }) ||
      (!size ? 'Please choose a size.' : '') ||
      (!flavour ? 'Please choose a flavour.' : '') ||
      validateText(messageOnCake, {
        label: 'Message on cake',
        maxChars: 40,
        required: false,
      }) ||
      validateText(details, {
        label: 'Design idea',
        minChars: 10,
        maxChars: 200,
      }) ||
      (!deliveryDate ? 'Please select a delivery date.' : '') ||
      (deliveryDate && deliveryDate < getTodayDate()
        ? 'Delivery date cannot be in the past.'
        : '');

    if (problem) {
      setError(problem);
      return;
    }

    if (uploading) {
      setError('Please wait until the image processing is complete.');
      return;
    }

    addItem({
      id: `custom-${Date.now()}`,
      productId: null,
      isCustomCake: true,
      name: `Custom Cake - ${title.trim()}`,
      image: referenceImage || '/images/custom.jpg',
      referenceImage,
      imageName,
      size,
      flavour,
      quantity,
      messageOnCake: messageOnCake.trim(),
      customDetails: details.trim(),
      requestedDeliveryDate: deliveryDate,
    });

    setAdded(true);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-title"
        className="bg-white text-stone-900 rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {added ? (
          <div className="text-center py-10 px-6">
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
              id="custom-title"
              className="font-heading text-2xl font-bold mt-4"
            >
              Added to cart!
            </h2>

            <p className="text-stone-600 text-sm mt-2">
              Custom Cake - {title.trim()}, {size} x {quantity}
            </p>

            <p className="text-stone-600 text-sm mt-1">
              Delivery Date: {deliveryDate}
            </p>

            <div className="flex flex-col gap-3 mt-7">
              <Link
                to="/cart"
                onClick={onClose}
                className="bg-brand text-white py-3 rounded-full font-semibold"
              >
                View Cart
              </Link>

              <button
                type="button"
                onClick={onClose}
                className="border-2 border-choco py-2.5 rounded-full font-semibold"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Fixed Heading */}
            <div className="flex items-start justify-between gap-4 p-6 pb-4 shrink-0 border-b border-orange-100">
              <div>
                <h2
                  id="custom-title"
                  className="font-heading text-2xl font-bold"
                >
                  Custom Cake
                </h2>

                <p className="text-sm text-stone-600 mt-1">
                  Tell us your idea and we will bake it for you.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="text-2xl leading-none text-stone-500 hover:text-choco"
              >
                &times;
              </button>
            </div>

            {/* Scrollable Form Fields */}
            <div className="flex flex-col gap-4 px-6 py-5 overflow-y-auto flex-1 min-h-0 modal-scroll">
              <div>
                <label
                  htmlFor="c-title"
                  className="block text-sm font-medium mb-2"
                >
                  Cake Name
                </label>

                <input
                  id="c-title"
                  type="text"
                  maxLength={50}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Example: Anniversary Photo Cake"
                  className={inputClass}
                />

                <p className="text-xs text-stone-500 mt-1 text-right">
                  {title.length}/50
                </p>
              </div>

              <div>
                <label
                  htmlFor="c-size"
                  className="block text-sm font-medium mb-2"
                >
                  Size / Weight
                </label>

                <select
                  id="c-size"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Choose a size</option>

                  {sizes.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="c-flavour"
                  className="block text-sm font-medium mb-2"
                >
                  Choose Flavour
                </label>

                <select
                  id="c-flavour"
                  value={flavour}
                  onChange={(e) => setFlavour(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select a flavour</option>

                  {flavours.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-sm font-medium mb-2">
                  Quantity
                </span>

                <div className="inline-flex items-center border border-orange-200 rounded-full">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 text-xl"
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
                    className="w-10 h-10 text-xl"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="c-msg"
                  className="block text-sm font-medium mb-2"
                >
                  Message on Cake (Optional)
                </label>

                <input
                  id="c-msg"
                  type="text"
                  maxLength={40}
                  value={messageOnCake}
                  onChange={(e) => setMessageOnCake(e.target.value)}
                  placeholder="Example: Happy Anniversary"
                  className={inputClass}
                />

                <p className="text-xs text-stone-500 mt-1 text-right">
                  {messageOnCake.length}/40
                </p>
              </div>

              <div>
                <label
                  htmlFor="c-details"
                  className="block text-sm font-medium mb-2"
                >
                  Design Idea
                </label>

                <textarea
                  id="c-details"
                  rows="4"
                  maxLength={200}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Theme, colours, toppings, eggless, less sugar..."
                  className={inputClass}
                />

                <p className="text-xs text-stone-500 mt-1 text-right">
                  {details.length}/200
                </p>
              </div>

              {/* Reference Image */}
              <div>
                <label
                  htmlFor="c-image"
                  className="block text-sm font-medium mb-2"
                >
                  Reference Cake Image (Optional)
                </label>

                <input
                  id="c-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="w-full text-sm text-stone-600 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-orange-100 file:text-stone-800 file:font-medium"
                />

                <p className="text-xs text-stone-500 mt-1">
                  JPG, PNG or WEBP. Maximum 5 MB.
                </p>

                {uploading && (
                  <p className="text-sm text-brand mt-2">
                    Processing image...
                  </p>
                )}

                {referenceImage && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={referenceImage}
                      alt="Cake reference preview"
                      className="w-20 h-20 object-cover rounded-xl border"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-stone-600 truncate">
                        {imageName}
                      </p>

                      <button
                        type="button"
                        onClick={removeImage}
                        className="text-sm text-red-600 font-medium mt-1"
                      >
                        Remove Image
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Delivery Date */}
              <div>
                <label
                  htmlFor="c-date"
                  className="block text-sm font-medium mb-2"
                >
                  Preferred Delivery Date
                </label>

                <input
                  id="c-date"
                  type="date"
                  min={getTodayDate()}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Fixed Error and Add to Cart Button */}
            <div className="px-6 pt-3 pb-6 shrink-0 bg-white border-t border-orange-100">
              {error && (
                <p className="text-red-700 text-sm mb-3" role="alert">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={handleAdd}
                disabled={uploading}
                className="w-full bg-brand text-white py-4 rounded-full font-semibold disabled:opacity-50 hover:opacity-90 transition"
              >
                {uploading ? 'Please Wait...' : 'Add to Cart'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CustomCakeModal;
