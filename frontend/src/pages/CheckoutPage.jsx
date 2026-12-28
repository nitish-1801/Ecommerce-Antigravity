import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, CheckCircle2, CreditCard, Lock } from 'lucide-react';
import api, { getErrorMessage } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/format.js';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { showToast } = useToast();

  const [shipping, setShipping] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: 'United States',
  });
  const [paymentMethod, setPaymentMethod] = useState('MockCard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShipping((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        orderItems: items.map((item) => ({
          product: item.product,
          name: item.name,
          qty: item.qty,
          price: item.price,
          image: item.image,
        })),
        shippingAddress: shipping,
        paymentMethod,
      };

      const { data } = await api.post('/orders', payload);
      setPlacedOrder(data);
      clearCart();
      showToast('Order placed successfully!');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not place your order.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-[#14532d]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold text-neutral-900">Order Confirmed</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Thank you for your purchase. Order reference{' '}
          <span className="font-mono font-semibold text-neutral-900">
            #{placedOrder._id.slice(-8).toUpperCase()}
          </span>
          .
        </p>

        <div className="mt-6 rounded-2xl border border-[#e5e4df] bg-white p-5 text-left text-sm">
          <div className="flex justify-between py-1">
            <span className="text-neutral-500">Total Paid / Due</span>
            <span className="font-bold text-neutral-900">
              {formatCurrency(placedOrder.totalPrice)}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-neutral-500">Payment Method</span>
            <span className="font-medium text-neutral-900">
              {placedOrder.paymentMethod === 'MockCard' ? 'Mock Card Gateway' : 'Cash on Delivery'}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-neutral-500">Payment Status</span>
            <span
              className={`font-semibold ${
                placedOrder.isPaid ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {placedOrder.isPaid ? 'Paid' : 'Pending (Pay on delivery)'}
            </span>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/profile"
            className="rounded-full bg-[#14532d] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#114424]"
          >
            View Order History
          </Link>
          <Link
            to="/"
            className="rounded-full border border-[#e5e4df] bg-white px-6 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
          >
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-neutral-900">No items to check out</h1>
        <p className="mt-2 text-sm text-neutral-600">Add items to your cart before checking out.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-[#14532d] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">Checkout</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Totals are recalculated server-side from live database prices when you place your order.
      </p>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {/* Shipping Details */}
          <section className="rounded-2xl border border-[#e5e4df] bg-white p-6">
            <h2 className="text-lg font-bold text-neutral-900">1. Shipping Address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  Street Address *
                </label>
                <input
                  name="address"
                  value={shipping.address}
                  onChange={handleChange}
                  required
                  minLength={4}
                  placeholder="742 Evergreen Terrace"
                  className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  City *
                </label>
                <input
                  name="city"
                  value={shipping.city}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="Seattle"
                  className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  Postal Code *
                </label>
                <input
                  name="postalCode"
                  value={shipping.postalCode}
                  onChange={handleChange}
                  required
                  minLength={3}
                  placeholder="98101"
                  className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  Country *
                </label>
                <input
                  name="country"
                  value={shipping.country}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="United States"
                  className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-[#e5e4df] bg-white p-6">
            <h2 className="text-lg font-bold text-neutral-900">2. Payment Method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  paymentMethod === 'MockCard'
                    ? 'border-[#14532d] bg-emerald-50/50'
                    : 'border-[#e5e4df] hover:border-neutral-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="MockCard"
                  checked={paymentMethod === 'MockCard'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 accent-[#14532d]"
                />
                <div>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                    <CreditCard className="h-4 w-4 text-[#14532d]" />
                    Mock Card Gateway
                  </span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    Simulates instant payment and marks the order as paid.
                  </span>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  paymentMethod === 'CashOnDelivery'
                    ? 'border-[#14532d] bg-emerald-50/50'
                    : 'border-[#e5e4df] hover:border-neutral-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="CashOnDelivery"
                  checked={paymentMethod === 'CashOnDelivery'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 accent-[#14532d]"
                />
                <div>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                    <Banknote className="h-4 w-4 text-[#14532d]" />
                    Cash on Delivery
                  </span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    Pay at your doorstep; order starts with payment pending.
                  </span>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-[#e5e4df] bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-neutral-900">Order Summary</h2>

          <ul className="mt-4 divide-y divide-[#e5e4df]">
            {items.map((item) => (
              <li key={item.product} className="flex items-center gap-3 py-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-12 w-12 shrink-0 rounded-lg bg-neutral-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900">{item.name}</p>
                  <p className="text-xs text-neutral-500">Qty {item.qty}</p>
                </div>
                <span className="text-sm font-semibold text-neutral-900">
                  {formatCurrency(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-[#e5e4df] pt-4 text-sm">
            <div className="flex justify-between text-neutral-600">
              <dt>Shipping</dt>
              <dd className="font-medium text-emerald-700">Free</dd>
            </div>
            <div className="flex justify-between text-base font-bold text-neutral-900">
              <dt>Total</dt>
              <dd>{formatCurrency(subtotal)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#14532d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#114424] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {submitting ? 'Placing order...' : `Place Order (${formatCurrency(subtotal)})`}
          </button>
        </aside>
      </form>
    </div>
  );
}
