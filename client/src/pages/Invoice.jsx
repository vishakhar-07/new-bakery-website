
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';

function Invoice() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [siteSettings, setSiteSettings] = useState({
    siteName: 'Sweet Oven',
    tagline: 'Freshly Baked Happiness',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        const [orderResponse, settingsResponse] = await Promise.all([
          api.get(`/orders/${id}`, { authType: 'customer' }),
          api.get('/website-settings').catch(() => null),
        ]);

        if (cancelled) return;

        setOrder(orderResponse.data);

        if (settingsResponse?.data) {
          setSiteSettings({
            siteName: settingsResponse.data.siteName || 'Sweet Oven',
            tagline:
              settingsResponse.data.tagline || 'Freshly Baked Happiness',
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              'Invoice load nahi ho paaya.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

  const formatDate = (date) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        Loading invoice...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-red-600 mb-5">
          {error || 'Order not found.'}
        </p>
        <Link to="/my-orders" className="text-pink-600 underline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <section className="invoice-page max-w-4xl mx-auto px-4 py-10">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6 print:hidden">
        <Link
          to="/my-orders"
          className="text-pink-600 hover:underline"
        >
          ← Back to My Orders
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="bg-pink-600 text-white px-5 py-3 rounded-lg hover:bg-pink-700"
        >
          Print / Save as PDF
        </button>
      </div>

      <div className="invoice-content bg-white border border-gray-200 rounded-xl shadow-sm p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row justify-between gap-5 border-b pb-6">
          <div>
            <h1 className="text-3xl font-bold text-pink-700">
              {siteSettings.siteName}
            </h1>
            <p className="text-gray-500 mt-1">
              {siteSettings.tagline}
            </p>
          </div>

          <div className="sm:text-right">
            <h2 className="text-2xl font-bold text-gray-800">
              INVOICE
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Order No: {order.orderNumber || 'N/A'}
            </p>
            <p className="text-sm text-gray-500">
              Date: {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-7">
          <div>
            <h3 className="font-bold text-gray-800 mb-2">
              Bill To
            </h3>
            <p className="text-gray-700">{order.customerName}</p>
            <p className="text-gray-600">{order.phone}</p>
            {order.email && (
              <p className="text-gray-600">{order.email}</p>
            )}
            <p className="text-gray-600 whitespace-pre-line">
              {order.address}
            </p>
          </div>

          <div>
            <h3 className="font-bold text-gray-800 mb-2">
              Delivery Details
            </h3>
            <p className="text-gray-600">
              Date: {formatDate(order.deliveryDate)}
            </p>
            <p className="text-gray-600">
              Time: {order.deliveryTimeSlot || 'As arranged'}
            </p>
            <p className="text-gray-600 capitalize">
              Status: {order.status || 'New'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-pink-50 text-gray-800">
                <th className="text-left p-3">Product</th>
                <th className="text-center p-3">Qty</th>
                <th className="text-right p-3">Unit Price</th>
                <th className="text-right p-3">Total</th>
              </tr>
            </thead>

            <tbody>
              {(order.items || []).map((item, index) => (
                <tr key={item._id || index} className="border-b">
                  <td className="p-3">
                    <p className="font-medium text-gray-800">
                      {item.productName}
                    </p>

                    {item.size && (
                      <p className="text-gray-500 text-xs">
                        Size: {item.size}
                      </p>
                    )}

                    {item.flavour && (
                      <p className="text-gray-500 text-xs">
                        Flavour: {item.flavour}
                      </p>
                    )}

                    {item.messageOnCake && (
                      <p className="text-gray-500 text-xs">
                        Message: {item.messageOnCake}
                      </p>
                    )}

                    {item.customDetails && (
                      <p className="text-gray-500 text-xs">
                        Design: {item.customDetails}
                      </p>
                    )}

                    {Number(item.unitPrice) === 0 && item.isCustomCake && (
                      <p className="text-amber-700 text-xs">
                        Price to be confirmed
                      </p>
                    )}
                  </td>

                  <td className="text-center p-3">
                    {item.quantity}
                  </td>

                  <td className="text-right p-3">
                    {formatPrice(item.unitPrice)}
                  </td>

                  <td className="text-right p-3 font-medium">
                    {formatPrice(item.itemTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end mt-6">
          <div className="w-full sm:w-72 space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Delivery Charge</span>
              <span>{formatPrice(order.deliveryCharge)}</span>
            </div>

            <div className="flex justify-between border-t pt-3 text-lg font-bold text-pink-700">
              <span>Grand Total</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="border-t mt-8 pt-6 text-center">
          <p className="font-semibold text-gray-800">
            Thank you for ordering from {siteSettings.siteName}!
          </p>
          <p className="text-sm text-gray-500 mt-1">
            We appreciate your order.
          </p>
        </div>
      </div>

      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body * {
            visibility: hidden !important;
          }

          .invoice-page,
          .invoice-page * {
            visibility: visible !important;
          }

          .invoice-page {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .invoice-content {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
        }
      `}</style>
    </section>
  );
}

export default Invoice;
