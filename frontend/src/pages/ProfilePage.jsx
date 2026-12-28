import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShieldCheck, User } from 'lucide-react';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/orders/myorders');
        if (active) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Could not fetch order history.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Account Summary */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#e5e4df] bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14532d] text-white">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-neutral-900">{user?.name}</h1>
              <StatusBadge variant={isAdmin ? 'success' : 'neutral'}>
                {isAdmin ? 'Admin' : 'Customer'}
              </StatusBadge>
            </div>
            <p className="text-sm text-neutral-500">{user?.email}</p>
          </div>
        </div>

        {isAdmin && (
          <Link
            to="/admin"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            <ShieldCheck className="h-4 w-4" />
            Open Admin Dashboard
          </Link>
        )}
      </div>

      {/* Orders */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Order History</h2>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-5 space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-32 animate-pulse rounded-2xl bg-neutral-200/70" />
            ))}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="mt-5 rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
            <Package className="mx-auto h-8 w-8 text-neutral-400" />
            <h3 className="mt-3 text-base font-bold text-neutral-900">No orders yet</h3>
            <p className="mt-1 text-sm text-neutral-500">
              Once you complete checkout, your orders will appear here.
            </p>
            <Link
              to="/"
              className="mt-5 inline-block rounded-full bg-[#14532d] px-5 py-2 text-sm font-semibold text-white"
            >
              Start Shopping
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="mt-5 space-y-5">
            {orders.map((order) => (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-[#e5e4df] bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e4df] bg-[#f8f7f4] px-5 py-3.5 text-xs">
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    <div>
                      <span className="block text-neutral-500">Order ID</span>
                      <span className="font-mono font-semibold text-neutral-900">
                        #{order._id.slice(-8).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <span className="block text-neutral-500">Placed</span>
                      <span className="font-semibold text-neutral-900">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-neutral-500">Total</span>
                      <span className="font-semibold text-neutral-900">
                        {formatCurrency(order.totalPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge variant={order.isPaid ? 'success' : 'warning'}>
                      {order.isPaid ? 'Paid' : 'Payment Pending'}
                    </StatusBadge>
                    <StatusBadge variant={order.isDelivered ? 'success' : 'neutral'}>
                      {order.isDelivered ? 'Delivered' : 'Processing'}
                    </StatusBadge>
                  </div>
                </div>

                <div className="divide-y divide-[#e5e4df] px-5">
                  {order.orderItems.map((item, idx) => (
                    <div key={`${order._id}-${idx}`} className="flex items-center gap-4 py-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-14 shrink-0 rounded-xl bg-neutral-100 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/product/${item.product}`}
                          className="truncate text-sm font-semibold text-neutral-900 hover:text-[#14532d]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-neutral-500">
                          {item.qty} × {formatCurrency(item.price)}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-neutral-900">
                        {formatCurrency(item.qty * item.price)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#e5e4df] px-5 py-3 text-xs text-neutral-500">
                  Shipping to: {order.shippingAddress?.address}, {order.shippingAddress?.city},{' '}
                  {order.shippingAddress?.postalCode}, {order.shippingAddress?.country}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
