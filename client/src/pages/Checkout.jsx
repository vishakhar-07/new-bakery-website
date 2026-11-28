
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import api from '../api';
import { useCart } from '../context/CartContext';
import PhoneInput from '../components/PhoneInput';
import {
  validateName,
  validatePhone,
  validateText,
} from '../utils/validators';

const timeSlots = [
  'Morning (9 AM - 12 PM)',
  'Afternoon (12 PM - 4 PM)',
  'Evening (4 PM - 8 PM)',
];

const inputClass =
  'w-full border border-orange-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:border-brand';

function getToday() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return `${d.getFullYear()}-${month}-${day}`;
}

function formatDate(date) {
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
}

function Field({ label, name, children }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

function Checkout() {
  const { items, clearCart, totalItems } = useCart();

  const customCakeDates = items
    .filter((item) => item.isCustomCake && item.requestedDeliveryDate)
    .map((item) => item.requestedDeliveryDate);

  const earliestCustomDate = customCakeDates.length
    ? customCakeDates.reduce((earliest, date) =>
        date > earliest ? date : earliest
      )
    : '';

  const [form, setForm] = useState({
    customerName: '',
    countryCode: '+91',
    phone: '',
    email: '',
    address: '',
    deliveryDate: '',
    deliveryTimeSlot: '',
  });

  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(null);
  const [captchaToken, setCaptchaToken] = useState(null);

  const captchaRef = useRef(null);

  const today = getToday();

  const minimumDeliveryDate =
    earliestCustomDate && earliestCustomDate > today
      ? earliestCustomDate
      : today;

  const handleChange = (e) => {
    let { name, value } = e.target;

    if (name === 'phone') {
      value = value.replace(/\D/g, '');
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // CAPTCHA validation
    if (!captchaToken) {
      setError('Please verify that you are not a robot.');
      return;
    }

    const problem =
      validateName(form.customerName) ||
      validatePhone(form.countryCode, form.phone) ||
      validateText(form.address, {
        label: 'Address',
        minChars: 10,
        maxChars: 200,
      }) ||
      (!form.deliveryDate ? 'Please choose a delivery date.' : '') ||
      (form.deliveryDate < today
        ? 'Delivery date cannot be in the past.'
        : '') ||
      (earliestCustomDate &&
      form.deliveryDate < earliestCustomDate
        ? `Custom cake delivery must be on or after ${formatDate(earliestCustomDate)}.`
        : '');

    if (problem) {
      setError(problem);
      return;
    }

    const payload = {
      customerName: form.customerName.trim(),
      phone: form.countryCode + form.phone,
      email: form.email.trim(),
      address: form.address.trim(),
      deliveryDate: form.deliveryDate,
      deliveryTimeSlot: form.deliveryTimeSlot,
      recaptchaToken: captchaToken,

      items: items.map((item) => ({
        product: item.productId || undefined,
        productName: item.name,
        size: item.size || '',
        flavour: item.flavour || '',
        quantity: item.quantity,
        messageOnCake: item.messageOnCake || '',
        customDetails: item.customDetails || '',

        // Custom cake details
        isCustomCake: Boolean(item.isCustomCake),
        referenceImage: item.referenceImage || '',
        requestedDeliveryDate: item.requestedDeliveryDate || undefined,
      })),
    };

    try {
      setSending(true);

      const res = await api.post('/orders', payload);

      setPlaced({
        orderNumber: res.data.orderNumber,
        phone: payload.phone,
      });

      setCaptchaToken(null);
      captchaRef.current?.reset();

      clearCart();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  // Order successful screen
  if (placed) {
    return (
      <section className="max-w-xl mx-auto px-6 py-24 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-green-100 text-green-700 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-8 h-8"
            aria-hidden="true"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="font-heading text-4xl font-bold mt-6">
          Thank you!
        </h1>

        <p className="text-stone-600 mt-4">
          Your order <strong>#{placed.orderNumber}</strong> has been received.
          We will call you on <strong>{placed.phone}</strong> to confirm it.
        </p>

        <Link
          to="/"
          className="inline-block mt-8 bg-brand text-white px-8 py-3 rounded-full font-semibold"
        >
          Back to Home
        </Link>
      </section>
    );
  }

  // Empty cart screen
  if (items.length === 0) {
    return (
      <section className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-heading text-4xl font-bold">
          Your cart is empty
        </h1>

        <p className="text-stone-600 mt-4">
          Add a cake to your cart before placing an order.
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

  return (
    <section className="bg-[#FBEEE2]">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h1 className="font-heading text-4xl font-bold">
          Checkout
        </h1>

        <p className="text-stone-600 mt-2">
          No online payment. We will call you to confirm your order.
        </p>

        <div className="grid gap-8 mt-10 lg:grid-cols-3">

          {/* Checkout Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 bg-white rounded-3xl p-6 lg:p-10 shadow-md flex flex-col gap-5"
          >
            <h2 className="font-heading text-2xl font-semibold">
              Your Details
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Your name" name="customerName">
                <input
                  id="customerName"
                  name="customerName"
                  type="text"
                  required
                  maxLength={50}
                  value={form.customerName}
                  onChange={handleChange}
                  className={inputClass}
                />
              </Field>

              <Field label="Phone number" name="phone">
                <PhoneInput
                  countryCode={form.countryCode}
                  phone={form.phone}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <Field label="Email (optional)" name="email">
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>

            <Field label="Delivery address" name="address">
              <textarea
                id="address"
                name="address"
                rows="3"
                required
                maxLength={200}
                value={form.address}
                onChange={handleChange}
                className={inputClass}
              />

              <p className="text-xs text-stone-500 mt-1 text-right">
                {form.address.length}/200
              </p>
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Delivery date" name="deliveryDate">
                <input
                  id="deliveryDate"
                  name="deliveryDate"
                  type="date"
                  min={minimumDeliveryDate}
                  required
                  value={form.deliveryDate}
                  onChange={handleChange}
                  className={inputClass}
                />

                {earliestCustomDate && (
                  <p className="text-xs text-orange-700 mt-2">
                    Your custom cake requires delivery on or after{' '}
                    {formatDate(earliestCustomDate)}.
                  </p>
                )}
              </Field>

              <Field label="Time slot (optional)" name="deliveryTimeSlot">
                <select
                  id="deliveryTimeSlot"
                  name="deliveryTimeSlot"
                  value={form.deliveryTimeSlot}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Any time</option>

                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Google reCAPTCHA */}
            <div className="overflow-x-auto">
              <ReCAPTCHA
                ref={captchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                onChange={(token) => {
                  setCaptchaToken(token);
                  if (token) setError('');
                }}
                onExpired={() => setCaptchaToken(null)}
                onErrored={() => {
                  setCaptchaToken(null);
                  setError(
                    'CAPTCHA verification failed. Please try again.'
                  );
                }}
              />
            </div>

            {error && (
              <p className="text-red-700 text-sm" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={sending || !captchaToken}
              className="bg-brand text-white py-4 rounded-full font-semibold disabled:opacity-60 disabled:cursor-not-allowed hover:opacity-90 transition"
            >
              {sending ? 'Placing order...' : 'Place Order'}
            </button>
          </form>

          {/* Order Summary */}
          <aside className="bg-white rounded-2xl shadow-sm p-6 h-fit">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-2xl font-semibold">
                Your Order
              </h2>

              <Link
                to="/cart"
                className="text-sm font-semibold text-brand"
              >
                Edit cart
              </Link>
            </div>

            <ul className="mt-5 flex flex-col gap-5">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3 text-sm"
                >
                  {item.referenceImage || item.image ? (
                    <img
                      src={item.referenceImage || item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-orange-100 shrink-0" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold break-words">
                      {item.name} x {item.quantity}
                    </p>

                    {item.isCustomCake && (
                      <span className="inline-block text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full mt-1">
                        Custom Cake
                      </span>
                    )}

                    <p className="text-stone-600 mt-1">
                      {[item.size, item.flavour]
                        .filter(Boolean)
                        .join(', ')}
                    </p>

                    {item.messageOnCake && (
                      <p className="text-stone-600 mt-1 break-words">
                        Message: {item.messageOnCake}
                      </p>
                    )}

                    {item.customDetails && (
                      <p className="text-stone-600 mt-1 break-words">
                        Design: {item.customDetails}
                      </p>
                    )}

                    {item.requestedDeliveryDate && (
                      <p className="text-stone-600 mt-1">
                        Preferred date: {formatDate(item.requestedDeliveryDate)}
                      </p>
                    )}

                    {item.referenceImage && (
                      <p className="text-green-700 text-xs mt-1">
                        ✓ Reference image attached
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-orange-100 mt-5 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-stone-600">
                  Total items
                </span>

                <strong>{totalItems}</strong>
              </div>

              <p className="text-xs text-stone-500 mt-4 leading-relaxed">
                No online payment required. Our team will contact you
                to confirm your order.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
