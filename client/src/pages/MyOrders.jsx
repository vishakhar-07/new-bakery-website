
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/orders', {
          authType: 'customer',
        });

        setOrders(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Orders load nahi ho paaye. Please login again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatPrice = (amount) => {
    return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
  };

  const getStatusStyle = (status) => {
    const styles = {
      new: 'bg-blue-100 text-blue-700',
      confirmed: 'bg-green-100 text-green-700',
      preparing: 'bg-yellow-100 text-yellow-700',
      delivered: 'bg-emerald-100 text-emerald-700',
      cancelled: 'bg-red-100 text-red-700',
    };

    return styles[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-600">Loading your orders...</p>
      </div>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          My Orders
        </h1>
        <p className="text-gray-500 mt-2">
          Track your orders and view your invoices.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {!error && orders.length === 0 && (
        <div className="text-center bg-white shadow-sm rounded-xl p-10">
          <h2 className="text-xl font-semibold text-gray-800">
            No orders yet
          </h2>
          <p className="text-gray-500 mt-2">
            Your placed orders will appear here.
          </p>
          <Link
            to="/"
            className="inline-block mt-5 bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700"
          >
            Start Shopping
          </Link>
        </div>
      )}

      <div className="space-y-5">
        {orders.map((order) => (
          <div
            key={order._id}
            className="bg-white border border-gray-200 rounded-xl shadow-sm p-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b pb-4">
              <div>
                <p className="text-sm text-gray-500">Order Number</p>
                <h2 className="font-bold text-lg text-gray-800">
                  {order.orderNumber || 'N/A'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Placed on {formatDate(order.createdAt)}
                </p>
              </div>

              <span
                className={`inline-flex w-fit px-3 py-1 rounded-full text-sm font-semibold capitalize ${getStatusStyle(order.status)}`}
              >
                {order.status || 'New'}
              </span>
            </div>

            <div className="py-4 space-y-3">
              {(order.items || []).map((item, index) => (
                <div
                  key={item._id || index}
                  className="flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-gray-800">
                      {item.productName || 'Bakery Product'}
                    </p>
                    <p className="text-gray-500">
                      Quantity: {item.quantity || 1}
                      {item.size ? ` • ${item.size}` : ''}
                    </p>
                  </div>

                  <p className="font-medium text-gray-800 whitespace-nowrap">
                    {formatPrice(item.itemTotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="text-xl font-bold text-pink-700">
                  {formatPrice(order.totalAmount)}
                </p>
              </div>

              <Link
                to={`/my-orders/${order._id}/invoice`}
                className="inline-block text-center bg-pink-600 text-white px-5 py-3 rounded-lg hover:bg-pink-700"
              >
                View Invoice
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default MyOrders;
